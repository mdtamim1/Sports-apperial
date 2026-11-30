'use client';

import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { BRAND } from '@/lib/constants/site';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SizeGuideModal({ isOpen, onClose }: SizeGuideModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Official Athletic Size Guide" maxWidth="md">
      <div className="space-y-6 text-xs text-ink">
        <div className="flex flex-col items-center justify-center rounded-2xl bg-[#0f0f11] px-6 py-6 text-center text-white shadow-xl">
          <h3 className="font-serif text-2xl font-black tracking-tight text-white sm:text-3xl">
            {BRAND.shortName}
          </h3>
          <div className="mt-2.5 inline-block rounded-full border border-white/60 px-5 py-1 text-xs font-bold tracking-wide text-white">
            {BRAND.fullName} — Performance Fit Chart
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border-2 border-black bg-white shadow-sm">
          <table className="w-full border-collapse text-center">
            <thead>
              <tr className="bg-black text-white">
                <th className="border-r border-white/20 py-3.5 text-xs font-black uppercase tracking-widest sm:text-sm">
                  SIZE
                </th>
                <th className="border-r border-white/20 py-3.5 text-xs font-black uppercase tracking-widest sm:text-sm">
                  CHEST
                </th>
                <th className="py-3.5 text-xs font-black uppercase tracking-widest sm:text-sm">
                  LENGTH
                </th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-black text-sm font-bold text-ink sm:text-base">
              <tr className="transition-colors hover:bg-zinc-50">
                <td className="border-r-2 border-black py-4 font-black">M</td>
                <td className="border-r-2 border-black py-4">40 in</td>
                <td className="py-4">27 in</td>
              </tr>
              <tr className="transition-colors hover:bg-zinc-50">
                <td className="border-r-2 border-black py-4 font-black">L</td>
                <td className="border-r-2 border-black py-4">42 in</td>
                <td className="py-4">28 in</td>
              </tr>
              <tr className="transition-colors hover:bg-zinc-50">
                <td className="border-r-2 border-black py-4 font-black">XL</td>
                <td className="border-r-2 border-black py-4">44 in</td>
                <td className="py-4">29 in</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-center text-[11px] text-muted">
          All measurements in inches. Measure a similar athletic garment flat on a table (armpit to
          armpit for chest, collar seam to hem for length).
        </p>

        <div className="flex justify-end pt-1">
          <Button variant="primary" size="sm" onClick={onClose}>
            Got it
          </Button>
        </div>
      </div>
    </Modal>
  );
}
