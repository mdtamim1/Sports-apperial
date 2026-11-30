/**
 * Canonical Brand & Site Configuration for Gazi Sports 24 Apparel (GS Apparel).
 */
export const BRAND = {
  fullName: 'Gazi Sports 24 Apparel',
  shortName: 'GS Apparel',
  tagline: 'Engineered for Champions. Built to Move.',
  defaultPhone: '01700-000024',
  defaultEmail: 'support@gazisports24.com',
  defaultWhatsapp: '01700-000024',
  defaultAddress: 'Dhaka, Bangladesh',
  domain: 'gazisports24.com',
  orderPrefix: 'GS',
} as const;

export function getSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (process.env.NODE_ENV === 'production') {
    if (envUrl && !envUrl.includes('localhost')) {
      return envUrl.replace(/\/+$/, '');
    }
    return `https://www.${BRAND.domain}`;
  }

  return envUrl ? envUrl.replace(/\/+$/, '') : 'http://localhost:3000';
}

export const SITE_URL = getSiteUrl();
