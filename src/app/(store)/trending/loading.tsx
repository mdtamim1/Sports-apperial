import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';

export default function TrendingLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
      <div className="border-b border-line pb-8">
        <Skeleton className="h-3 w-36" />
        <Skeleton className="mt-4 h-10 w-72" />
      </div>

      <div className="mt-8 flex items-center justify-between border-b border-line pb-5">
        <div className="flex gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-12" />
          ))}
        </div>
        <Skeleton className="h-9 w-40" />
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3 border border-line bg-surface p-3">
            <Skeleton className="aspect-[3/4] w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
