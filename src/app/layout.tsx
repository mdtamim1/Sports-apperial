import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display, Noto_Sans_Bengali } from 'next/font/google';
import Script from 'next/script';
import { BRAND, SITE_URL } from '@/lib/constants/site';
import { ToastProvider } from '@/components/ui/Toast';
import { MetaPixel } from '@/components/analytics/MetaPixel';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const bengali = Noto_Sans_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-bengali',
  display: 'swap',
});

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const fbDomainVerification = process.env.NEXT_PUBLIC_FB_DOMAIN_VERIFICATION?.trim();
const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.fullName} — Premium Performance Sportswear`,
    template: `%s | ${BRAND.shortName}`,
  },
  description: `Discover pro-grade athletic tracksuits, aero-flex jackets, tech-fleece hoodies, joggers, and compression training gear at ${BRAND.fullName} (${BRAND.shortName}). Fast nationwide delivery across Bangladesh with Cash on Delivery.`,
  keywords: [
    BRAND.fullName,
    BRAND.shortName,
    'sports apparel Bangladesh',
    'premium sportswear Dhaka',
    'athletic track jacket',
    'gym hoodie',
    'tapered training joggers',
    'dry-fit jersey',
  ],
  authors: [{ name: BRAND.fullName, url: SITE_URL }],
  creator: BRAND.fullName,
  publisher: BRAND.fullName,
  alternates: {
    canonical: SITE_URL,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon-48.png', type: 'image/png', sizes: '48x48' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: ['/favicon.ico'],
  },
  openGraph: {
    type: 'website',
    locale: 'en_BD',
    url: SITE_URL,
    siteName: BRAND.fullName,
    title: `${BRAND.fullName} — ${BRAND.tagline}`,
    description: `Engineered performance sportswear for athletes and everyday champions across Bangladesh. Shop ${BRAND.shortName} online with nationwide Cash on Delivery.`,
    images: [
      {
        url: '/images/gs-apparel-og.jpg',
        width: 1200,
        height: 630,
        alt: `${BRAND.fullName} — ${BRAND.tagline}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND.fullName} — ${BRAND.tagline}`,
    description: `Pro-grade tracksuits, hoodies, joggers & performance jerseys by ${BRAND.fullName}.`,
    images: ['/images/gs-apparel-og.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
  ...(fbDomainVerification
    ? {
        other: {
          'facebook-domain-verification': fbDomainVerification,
        },
      }
    : {}),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FAF9F6',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND.fullName,
    alternateName: BRAND.shortName,
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.png`,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: BRAND.defaultPhone,
      email: BRAND.defaultEmail,
      contactType: 'customer service',
      areaServed: 'BD',
      availableLanguage: ['English', 'Bengali'],
    },
  };

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND.fullName,
    alternateName: BRAND.shortName,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/trending?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${bengali.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-cream font-sans text-ink antialiased selection:bg-ink selection:text-cream">
        {gtmId ? (
          <>
            <Script
              id="gtm-script"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                  })(window,document,'script','dataLayer','${gtmId}');
                `,
              }}
            />
            <noscript>
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
                height="0"
                width="0"
                style={{ display: 'none', visibility: 'hidden' }}
                title="Google Tag Manager"
              />
            </noscript>
          </>
        ) : null}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />

        <ToastProvider>
          {children}
          <MetaPixel />
        </ToastProvider>
      </body>
    </html>
  );
}
