import { unstable_cache } from 'next/cache';
import { db } from '@/lib/db';
import { invalidateCacheKey } from '@/lib/cache';
import { BRAND } from '@/lib/constants/site';

export const getSiteSettings = unstable_cache(
  async () => {
    let settings = await db.siteSetting.findFirst();

    if (!settings) {
      settings = await db.siteSetting.create({
        data: {
          announcementText: null,
          freeDeliveryMin: 3000,
          contactPhone: BRAND.defaultPhone,
          contactEmail: BRAND.defaultEmail,
          whatsapp: BRAND.defaultWhatsapp,
          address: BRAND.defaultAddress,
          heroTagline: BRAND.tagline,
          heroBackgroundWord: 'GS APPAREL',
          heroModelImage: '/images/hero-model.png',
          trendingMarqueeText: 'BEST OF GS APPAREL • PERFORMANCE SPORTSWEAR',
          manifestoLine1: 'Engineered for Champions.',
          manifestoLine2: 'Performance Gear, Built Exceptional.',
          deliveryCharges: JSON.stringify({
            insideDhaka: 70,
            outsideDhaka: 130,
          }),
        },
      });
    }

    return settings;
  },
  ['site_settings'],
  {
    tags: ['site_settings'],
    revalidate: 30,
  }
);

export async function updateSiteSettings(data: {
  featuredProductId?: string | null;
  announcementText?: string;
  freeDeliveryMin?: number;
  contactPhone?: string;
  contactEmail?: string;
  whatsapp?: string;
  address?: string;
  heroTagline?: string;
  heroBackgroundWord?: string;
  heroModelImage?: string;
  deliveryCharges?: string;
  socialLinks?: string;
  galleryStripJson?: string;
  trendingBannerJson?: string;
  trendingMarqueeText?: string;
  manifestoLine1?: string;
  manifestoLine2?: string;
  faqJson?: string;
  announcementsJson?: string;
}) {
  const current = await getSiteSettings();

  const updated = await db.siteSetting.update({
    where: { id: current.id },
    data,
  });

  await Promise.all([invalidateCacheKey('site_settings'), invalidateCacheKey('featured_product')]);

  return updated;
}
