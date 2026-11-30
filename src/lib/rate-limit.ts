import { redis } from './redis';

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

interface RateLimitConfig {
  limit: number;
  windowMs: number;
}

const ROUTE_LIMITS: Record<string, RateLimitConfig> = {
  order_: { limit: 5, windowMs: 10 * 60 * 1000 },
  admin_login_: { limit: 5, windowMs: 15 * 60 * 1000 },
  track_: { limit: 10, windowMs: 5 * 60 * 1000 },
  account_: { limit: 10, windowMs: 5 * 60 * 1000 },
  contact_: { limit: 5, windowMs: 10 * 60 * 1000 },
  newsletter_: { limit: 5, windowMs: 10 * 60 * 1000 },
};

const DEFAULT_CONFIG: RateLimitConfig = {
  limit: 60,
  windowMs: 60 * 1000,
};

const memoryStore = new Map<string, number[]>();

const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastCleanup = Date.now();

function cleanupStaleEntries(now: number) {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;

  for (const [key, timestamps] of memoryStore.entries()) {
    let maxWindow = DEFAULT_CONFIG.windowMs;
    for (const [prefix, conf] of Object.entries(ROUTE_LIMITS)) {
      if (key.startsWith(prefix)) {
        maxWindow = conf.windowMs;
        break;
      }
    }
    const valid = timestamps.filter((t) => now - t < maxWindow);
    if (valid.length === 0) {
      memoryStore.delete(key);
    } else {
      memoryStore.set(key, valid);
    }
  }
}

const REDIS_RATE_PREFIX = 'gs:ratelimit:';

export async function rateLimit(
  identifier: string,
  customLimit?: number,
  customWindowMs?: number
): Promise<RateLimitResult> {
  const now = Date.now();

  let config: RateLimitConfig = DEFAULT_CONFIG;
  for (const [prefix, conf] of Object.entries(ROUTE_LIMITS)) {
    if (identifier.startsWith(prefix)) {
      config = conf;
      break;
    }
  }

  const limit = customLimit ?? config.limit;
  const windowMs = customWindowMs ?? config.windowMs;

  if (redis) {
    try {
      const redisKey = `${REDIS_RATE_PREFIX}${identifier}`;
      const windowStart = now - windowMs;

      const pipe = redis.pipeline();
      pipe.zremrangebyscore(redisKey, 0, windowStart);
      pipe.zcard(redisKey);
      pipe.zadd(redisKey, {
        score: now,
        member: `${now}-${Math.random().toString(36).slice(2, 7)}`,
      });
      pipe.expire(redisKey, Math.max(60, Math.ceil(windowMs / 1000) * 2));

      const results = await pipe.exec();
      const currentCount = (results[1] as number) || 0;

      if (currentCount >= limit) {
        return {
          success: false,
          limit,
          remaining: 0,
          reset: now + windowMs,
        };
      }

      return {
        success: true,
        limit,
        remaining: Math.max(0, limit - currentCount - 1),
        reset: now + windowMs,
      };
    } catch (e) {
      console.warn(`[Redis RateLimit] Fallback to memory for "${identifier}":`, e);
    }
  }

  cleanupStaleEntries(now);

  const timestamps = memoryStore.get(identifier) || [];
  const windowStart = now - windowMs;
  const activeTimestamps = timestamps.filter((ts) => ts > windowStart);

  if (activeTimestamps.length >= limit) {
    const oldestTimestamp = activeTimestamps[0] || now;
    const resetTime = oldestTimestamp + windowMs;
    return {
      success: false,
      limit,
      remaining: 0,
      reset: resetTime,
    };
  }

  activeTimestamps.push(now);
  memoryStore.set(identifier, activeTimestamps);

  return {
    success: true,
    limit,
    remaining: limit - activeTimestamps.length,
    reset: now + windowMs,
  };
}

export function getClientIp(headers: Headers): string {
  const cfConnectingIp = headers.get('cf-connecting-ip');
  if (cfConnectingIp) {
    return cfConnectingIp.trim();
  }
  const forwardedFor = headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  const realIp = headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }
  return '127.0.0.1';
}
