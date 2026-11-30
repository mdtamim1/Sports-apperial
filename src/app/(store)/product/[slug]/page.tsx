import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { db } from '@/lib/db';
import { getProductBySlug } from '@/lib/services/product.service';
import { ProductDetails } from '@/components/product/ProductDetails';
import { ProductCard } from '@/components/product/ProductCard';
import { TrustBar } from '@/components/landing/TrustBar';
import { BRAND, SITE_URL } from '@/lib/constants/site';
import { ProductWithRelations } from '@/types';

export const revalidate = 60;

interface ProductPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product || product.status !== 'ACTIVE') {
    return {
      title: 'Product Not Found',
    };
  }

  const primaryImg = product.images[0]?.url || '/images/gs-apparel-og.jpg';
  const absoluteImg = primaryImg.startsWith('http') ? primaryImg : `${SITE_URL}${primaryImg}`;
  const cleanDescription = product.description
    ? product.description.replace(/\s+/g, ' ').trim().slice(0, 160)
    : `Shop ${product.name} at ${BRAND.fullName} (${BRAND.shortName}). Express nationwide delivery in Bangladesh.`;

  return {
    title: product.name,
    description: cleanDescription,
    alternates: {
      canonical: `${SITE_URL}/product/${product.slug}`,
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/product/${product.slug}`,
      title: `${product.name} | ${BRAND.shortName}`,
      description: cleanDescription,
      images: [
        {
          url: absoluteImg,
          width: 900,
          height: 1125,
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await getProductBySlug(params.slug);
  if (!product || product.status !== 'ACTIVE') {
    notFound();
  }

  const relatedProducts: ProductWithRelations[] = await db.product.findMany({
    where: {
      status: 'ACTIVE',
      id: { not: product.id },
    },
    include: {
      images: { orderBy: { position: 'asc' } },
      variants: true,
    },
    orderBy: [{ isTrending: 'desc' }, { trendingOrder: 'asc' }],
    take: 4,
  });

  const primaryImage = product.images[0]?.url || '/images/logo.png';
  const totalStock = product.variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || `${product.name} by ${BRAND.fullName}`,
    sku: product.sku || product.slug,
    image: product.images.map((img) =>
      img.url.startsWith('http') ? img.url : `${SITE_URL}${img.url}`
    ),
    brand: {
      '@type': 'Brand',
      name: BRAND.shortName,
    },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: 'BDT',
      price: product.price,
      availability:
        totalStock > 0 || product.variants.length === 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };

  return (
    <div className="bg-cream text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <div className="border-b border-line bg-surface/60 px-5 py-3.5 sm:px-8 lg:px-14">
        <nav
          aria-label="Breadcrumb"
          className="mx-auto flex max-w-[1440px] items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted"
        >
          <Link href="/" className="transition-colors hover:text-ink">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/trending" className="transition-colors hover:text-ink">
            Collection
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="truncate font-semibold text-ink">{product.name}</span>
        </nav>
      </div>

      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-12 lg:px-14">
        <ProductDetails product={product} />
      </section>

      {relatedProducts.length > 0 ? (
        <section className="border-t border-line bg-surface/50 px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
          <div className="mx-auto max-w-[1440px]">
            <div className="mb-8 flex items-end justify-between border-b border-line pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand">
                  Complete the Kit
                </p>
                <h2 className="mt-1 text-xl font-extrabold uppercase tracking-tight sm:text-2xl">
                  You May Also Like
                </h2>
              </div>
              <Link
                href="/trending"
                className="text-xs font-semibold uppercase tracking-widest text-ink underline underline-offset-4 hover:text-brand"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="sr-only">{primaryImage}</div>
      <TrustBar />
    </div>
  );
}
