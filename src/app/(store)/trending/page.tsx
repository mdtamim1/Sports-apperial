import React from 'react';
import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { TrendingCatalog } from '@/components/product/TrendingCatalog';
import { TrustBar } from '@/components/landing/TrustBar';
import { BRAND, SITE_URL } from '@/lib/constants/site';
import { ProductWithRelations } from '@/types';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Trending Sportswear Collection',
  description: `Browse our complete ${BRAND.fullName} (${BRAND.shortName}) athletic collection — track jackets, performance hoodies, tapered joggers & compression tees.`,
  alternates: {
    canonical: `${SITE_URL}/trending`,
  },
};

export default async function TrendingPage() {
  const products: ProductWithRelations[] = await db.product.findMany({
    where: { status: 'ACTIVE' },
    include: {
      images: { orderBy: { position: 'asc' } },
      variants: true,
    },
    orderBy: [{ trendingOrder: 'asc' }, { createdAt: 'desc' }],
  });

  return (
    <div className="bg-cream text-ink">
      <section className="border-b border-line bg-cream px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-brand">
            {BRAND.shortName} &middot; Official Catalog
          </p>
          <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h1 className="text-3xl font-extrabold uppercase tracking-tight sm:text-5xl">
              Trending Collection
            </h1>
            <p className="max-w-md text-xs leading-relaxed text-muted sm:text-sm">
              Engineered 4-way stretch fabrics, precision athletic tailoring, and moisture-wicking
              durability crafted for training and everyday wear.
            </p>
          </div>
        </div>
      </section>

      <section className="px-5 py-10 sm:px-8 sm:py-14 lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <TrendingCatalog initialProducts={products} />
        </div>
      </section>

      <TrustBar />
    </div>
  );
}
