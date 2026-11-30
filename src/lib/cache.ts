import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import { redis } from './redis';
import { autoNotifySearchEngines } from '@/lib/services/indexing.service';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const memoryStore = new Map<string, CacheEntry<unknown>>();
const KEY_PREFIX = 'gs:cache:';
const MAX_MEMORY_ENTRIES = 100;
const MAX_L1_TTL_MS = 3000;

export async function getOrSetCache<T>(
  key: string,
  ttlSeconds: number,
  fetchFn: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const redisKey = `${KEY_PREFIX}${key}`;

  const memoryCached = memoryStore.get(key) as CacheEntry<T> | undefined;
  if (memoryCached && memoryCached.expiresAt > now) {
    return memoryCached.value;
  }

  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';

  if (!isBuild && redis) {
    try {
      const redisCached = await redis.get<T>(redisKey);
      if (redisCached !== null && redisCached !== undefined) {
        const l1TtlMs = Math.min(ttlSeconds * 1000, MAX_L1_TTL_MS);
        memoryStore.set(key, {
          value: redisCached,
          expiresAt: now + l1TtlMs,
        });
        return redisCached;
      }
    } catch (e) {
      console.warn(`[Redis Cache] Read error for key "${redisKey}":`, e);
    }
  }

  const freshValue = await fetchFn();

  if (memoryStore.size >= MAX_MEMORY_ENTRIES) {
    const oldestKey = memoryStore.keys().next().value;
    if (oldestKey) memoryStore.delete(oldestKey);
  }
  const l1TtlMs = Math.min(ttlSeconds * 1000, MAX_L1_TTL_MS);
  memoryStore.set(key, {
    value: freshValue,
    expiresAt: now + l1TtlMs,
  });

  if (!isBuild && redis) {
    try {
      await redis.set(redisKey, freshValue, { ex: ttlSeconds });
    } catch (e) {
      console.warn(`[Redis Cache] Write error for key "${redisKey}":`, e);
    }
  }

  return freshValue;
}

export async function invalidateCacheKey(key: string): Promise<void> {
  memoryStore.delete(key);

  if (redis) {
    const redisKey = `${KEY_PREFIX}${key}`;
    try {
      await redis.del(redisKey);
    } catch (e) {
      console.warn(`[Redis Cache] Delete error for key "${redisKey}":`, e);
    }
  }
}

export async function invalidateCachePrefix(prefix: string): Promise<void> {
  for (const key of Array.from(memoryStore.keys())) {
    if (key.startsWith(prefix)) {
      memoryStore.delete(key);
    }
  }

  if (redis) {
    const pattern = `${KEY_PREFIX}${prefix}*`;
    try {
      const keys = await redis.keys(pattern);
      if (keys && keys.length > 0) {
        await redis.del(...keys);
      }
    } catch (e) {
      console.warn(`[Redis Cache] Prefix delete error:`, e);
    }
  }
}

export async function invalidateAllProductCaches(slug?: string): Promise<void> {
  await Promise.all([
    invalidateCachePrefix('trending_products_'),
    invalidateCacheKey('featured_product'),
    invalidateCacheKey('trending_catalog'),
    slug ? invalidateCacheKey(`product_${slug}`) : invalidateCachePrefix('product_'),
  ]);
}

async function triggerCrossDomainRevalidation(slug?: string): Promise<void> {
  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
    const secret = process.env.REVALIDATE_SECRET || process.env.CRON_SECRET;

    if (!siteUrl || !secret || siteUrl.includes('localhost')) return;

    const baseUrl = siteUrl.replace(/\/$/, '');
    const revalidateUrl = `${baseUrl}/api/revalidate`;

    const response = await fetch(revalidateUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-secret': secret,
      },
      body: JSON.stringify({ slug: slug || null }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.warn(
        `[Cache] Cross-domain revalidation failed: ${response.status} ${response.statusText}`
      );
    }
  } catch (err) {
    console.warn('[Cache] Cross-domain revalidation error (non-fatal):', err);
  }
}

export function revalidateStorefront(slug?: string): void {
  try {
    try {
      revalidateTag('site_settings');
      revalidateTag('products');
      revalidateTag('featured_product');
      revalidateTag('trending_products');
      if (slug) {
        revalidateTag(`product_${slug}`);
      }
    } catch (tagErr) {
      console.warn('[Cache] revalidateTag warning:', tagErr);
    }

    revalidatePath('/', 'page');
    revalidatePath('/', 'layout');
    revalidatePath('/trending', 'page');
    revalidatePath('/contact', 'page');
    if (slug) {
      revalidatePath(`/product/${slug}`, 'page');
    }

    triggerCrossDomainRevalidation(slug).catch(() => {});

    const pathsToNotify = ['/', '/trending', '/sitemap.xml'];
    if (slug) {
      pathsToNotify.unshift(`/product/${slug}`);
    }
    autoNotifySearchEngines(pathsToNotify);
  } catch (err) {
    console.warn('[Cache] revalidateStorefront error:', err);
  }
}

export function makeTaggedCache<T>(
  fn: (...args: unknown[]) => Promise<T>,
  keyParts: string[],
  tags: string[],
  revalidateSeconds = 30
) {
  return unstable_cache(fn, keyParts, {
    tags,
    revalidate: revalidateSeconds,
  });
}
