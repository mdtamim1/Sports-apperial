'use client';

import React from 'react';
import { BRAND } from '@/lib/constants/site';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-6 py-24 text-center font-sans text-[#171718]">
        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#1d0830]">
          {BRAND.fullName}
        </p>
        <h1 className="mt-4 text-3xl font-extrabold uppercase tracking-tight sm:text-5xl">
          Unexpected Error
        </h1>
        <p className="mt-3 max-w-md text-sm text-[#6B6B73]">
          {error?.message || 'A critical application error occurred.'}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-8 border border-[#171718] bg-[#171718] px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#FAF9F6]"
        >
          Reload Page
        </button>
      </body>
    </html>
  );
}
