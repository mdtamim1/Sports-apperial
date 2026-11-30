'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { BRAND } from '@/lib/constants/site';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 py-24 text-center text-ink">
      <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-brand">
        {BRAND.shortName} &middot; Notice
      </p>
      <h1 className="mt-4 text-3xl font-extrabold uppercase tracking-tight sm:text-5xl">
        Something Went Wrong
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        We encountered an unexpected interruption while loading this page. You can retry or return
        to the storefront.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="border border-ink bg-ink px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-cream transition-colors hover:border-brand hover:bg-brand"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="border border-line bg-surface px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-ink transition-colors hover:border-ink"
        >
          Go Home
        </Link>
      </div>
    </main>
  );
}
