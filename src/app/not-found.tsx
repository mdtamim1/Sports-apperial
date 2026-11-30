import React from 'react';
import Link from 'next/link';
import { BRAND } from '@/lib/constants/site';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 py-24 text-center text-ink">
      <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-brand">
        {BRAND.shortName} &middot; Error 404
      </p>
      <h1 className="mt-4 text-4xl font-extrabold uppercase tracking-tight sm:text-6xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        The gear or page you are looking for may have moved or sold out. Explore our latest
        performance sportswear drops below.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="border border-ink bg-ink px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-cream transition-colors hover:bg-brand hover:border-brand"
        >
          Back to Home
        </Link>
        <Link
          href="/trending"
          className="border border-ink bg-transparent px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-cream"
        >
          Shop Collection
        </Link>
      </div>
    </main>
  );
}
