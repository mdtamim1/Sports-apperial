import { unstable_cache } from 'next/cache';
import { db } from '@/lib/db';
import { getOrSetCache } from '@/lib/cache';
import { ProductWithRelations } from '@/types';

export const getFeaturedProduct = unstable_cache(
  async (): Promise<ProductWithRelations | null> => {
    const setting = await db.siteSetting.findFirst();

    if (setting?.featuredProductId) {
      const product = await db.product.findUnique({
        where: { id: setting.featuredProductId, status: 'ACTIVE' },
        include: {
          images: { orderBy: { position: 'asc' } },
          variants: true,
        },
      });

      if (product) return product as ProductWithRelations;
    }

    const fallback = await db.product.findFirst({
      where: { status: 'ACTIVE' },
      orderBy: { trendingOrder: 'asc' },
      include: {
        images: { orderBy: { position: 'asc' } },
        variants: true,
      },
    });

    return fallback as ProductWithRelations | null;
  },
  ['featured_product'],
  {
    tags: ['featured_product', 'products'],
    revalidate: 30,
  }
);

export function getTrendingProducts(limit = 8): Promise<ProductWithRelations[]> {
  return unstable_cache(
    async () => {
      const products = await db.product.findMany({
        where: {
          status: 'ACTIVE',
          isTrending: true,
        },
        orderBy: {
          trendingOrder: 'asc',
        },
        take: limit,
        include: {
          images: { orderBy: { position: 'asc' } },
          variants: true,
        },
      });

      return products as ProductWithRelations[];
    },
    [`trending_products_${limit}`],
    {
      tags: ['trending_products', 'products'],
      revalidate: 30,
    }
  )();
}

export function getProductBySlug(slug: string): Promise<ProductWithRelations | null> {
  return unstable_cache(
    async () => {
      const product = await db.product.findUnique({
        where: { slug, status: 'ACTIVE' },
        include: {
          images: { orderBy: { position: 'asc' } },
          variants: true,
        },
      });

      return product as ProductWithRelations | null;
    },
    [`product_${slug}`],
    {
      tags: [`product_${slug}`, 'products'],
      revalidate: 30,
    }
  )();
}

export async function listProducts(page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const [products, total] = await Promise.all([
    db.product.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        images: { orderBy: { position: 'asc' } },
        variants: true,
      },
    }),
    db.product.count(),
  ]);

  return {
    products: products as ProductWithRelations[],
    total,
    totalPages: Math.ceil(total / limit),
    page,
  };
}

export { getOrSetCache };
