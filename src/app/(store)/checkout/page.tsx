import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { BRAND } from '@/lib/constants/site';

export const metadata: Metadata = {
  title: 'Express Checkout',
  description: `Complete your Cash on Delivery order safely with ${BRAND.fullName} (${BRAND.shortName}).`,
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="bg-cream text-ink">
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1200px] px-5 py-16 text-center text-xs uppercase tracking-widest text-muted">
            Loading checkout...
          </div>
        }
      >
        <CheckoutForm />
      </Suspense>
    </div>
  );
}
