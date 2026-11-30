import React from 'react';
import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/services/settings.service';
import { getFeaturedProduct, getTrendingProducts } from '@/lib/services/product.service';
import { Hero } from '@/components/landing/Hero';
import { StyleManifestoMarquee } from '@/components/landing/StyleManifestoMarquee';
import { GalleryStrip, type GalleryPreviewItem } from '@/components/landing/GalleryStrip';
import { TrendingGrid } from '@/components/landing/TrendingGrid';
import { FeaturedProduct } from '@/components/landing/FeaturedProduct';
import { ProductQualityFAQ } from '@/components/landing/ProductQualityFAQ';
import { TrustBar } from '@/components/landing/TrustBar';
import { BRAND, SITE_URL } from '@/lib/constants/site';

export const revalidate = 60;

export const metadata: Metadata = {
  title: `${BRAND.fullName} — Premium Performance Sportswear`,
  description: `Shop pro-grade athletic tracksuits, aero-flex jackets, hoodies, tapered joggers & dry-fit jerseys at ${BRAND.fullName} (${BRAND.shortName}). Express delivery across Bangladesh.`,
  alternates: {
    canonical: SITE_URL,
  },
};

function parseGalleryItems(rawJson: string | null | undefined): GalleryPreviewItem[] | undefined {
  if (!rawJson) return undefined;
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed) || parsed.length === 0) return undefined;

    const normalized: GalleryPreviewItem[] = [];
    for (let i = 0; i < parsed.length; i++) {
      const entry = parsed[i];
      if (typeof entry === 'string' && entry.trim()) {
        normalized.push({
          id: `gallery-${i + 1}`,
          title: `Studio Look ${String(i + 1).padStart(2, '0')}`,
          image: entry.trim(),
          alt: `${BRAND.shortName} Look ${i + 1}`,
        });
      } else if (entry && typeof entry === 'object' && typeof entry.image === 'string' && entry.image.trim()) {
        normalized.push({
          id: String(entry.id || `gallery-${i + 1}`),
          title: String(entry.title || `Studio Look ${String(i + 1).padStart(2, '0')}`),
          image: entry.image.trim(),
          alt: entry.alt ? String(entry.alt) : `${BRAND.shortName} ${entry.title || 'Look'}`,
        });
      }
    }
    return normalized.length > 0 ? normalized : undefined;
  } catch {
    return undefined;
  }
}

export default async function HomePage() {
  const [settings, featuredProduct, trendingProducts] = await Promise.all([
    getSiteSettings(),
    getFeaturedProduct(),
    getTrendingProducts(8),
  ]);

  const galleryItems = parseGalleryItems(settings.galleryStripJson);

  return (
    <div className="flex flex-col">
      <Hero
        tagline={settings.heroTagline}
        backgroundWord={settings.heroBackgroundWord}
        heroModelImage={settings.heroModelImage}
      />

      <StyleManifestoMarquee
        line1={settings.manifestoLine1}
        line2={settings.manifestoLine2}
      />

      <GalleryStrip items={galleryItems} />

      <FeaturedProduct initialProduct={featuredProduct} />

      <TrendingGrid
        products={trendingProducts}
        bannerSettings={settings.trendingBannerJson}
        marqueeText={settings.trendingMarqueeText}
      />

      <ProductQualityFAQ faqsJson={settings.faqJson} />

      <TrustBar />
    </div>
  );
}
