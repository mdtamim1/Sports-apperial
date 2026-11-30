'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, PackageCheck, ArrowRight } from 'lucide-react';
import { formatPrice } from '@/lib/utils/money';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { BRAND } from '@/lib/constants/site';

interface AccountOrderSummary {
  id: string;
  orderNo: string;
  status: string;
  total: number;
  createdAt: string;
  shippingName: string;
  itemCount: number;
  items: Array<{
    name: string;
    size: string | null;
    qty: number;
    image: string | null;
  }>;
}

export default function AccountOrdersPage() {
  const [phone, setPhone] = useState('');
  const [searchedPhone, setSearchedPhone] = useState('');
  const [orders, setOrders] = useState<AccountOrderSummary[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.trim();
    if (!cleaned) {
      setError('Please enter your mobile number.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/account/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleaned }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Could not retrieve orders.');
        setOrders([]);
      } else {
        setOrders(data.orders || []);
        setSearchedPhone(cleaned);
        setHasSearched(true);
      }
    } catch {
      setError('Network error while checking order history.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-cream text-ink">
      <section className="border-b border-line px-5 py-12 sm:px-8 lg:px-14">
        <div className="mx-auto max-w-[1000px] text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-brand">
            {BRAND.shortName} &middot; Customer Portal
          </p>
          <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight sm:text-5xl">
            My Orders
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-muted sm:text-sm">
            Look up every {BRAND.fullName} order placed using your Bangladeshi mobile number—no
            password required.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 py-10 sm:px-8 lg:px-14">
        <form
          onSubmit={handleLookup}
          className="flex flex-col gap-3 border border-line bg-surface p-6 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
              Mobile Number Used at Checkout
            </label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01700000024"
              required
            />
          </div>
          <Button type="submit" disabled={loading} className="sm:w-auto">
            <Search className="mr-2 h-3.5 w-3.5" />
            {loading ? 'Looking Up...' : 'View Orders'}
          </Button>
        </form>

        {error ? (
          <div className="mt-4 border border-brand/30 bg-brand/5 px-4 py-3 text-xs font-medium text-brand">
            {error}
          </div>
        ) : null}

        {hasSearched ? (
          <div className="mt-8">
            {orders.length === 0 ? (
              <div className="flex flex-col items-center border border-line bg-surface px-6 py-14 text-center">
                <PackageCheck className="h-9 w-9 text-muted" />
                <h2 className="mt-4 text-base font-bold uppercase">No Orders Found</h2>
                <p className="mt-2 max-w-sm text-xs text-muted">
                  We found no orders matching {searchedPhone}. Double-check the number or browse our
                  latest sportswear collection.
                </p>
                <Link href="/trending" className="mt-6">
                  <Button variant="primary">Shop Collection</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">
                  Showing {orders.length} order{orders.length === 1 ? '' : 's'}
                </p>
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="border border-line bg-surface p-5 transition-colors hover:border-ink/40"
                  >
                    <div className="flex flex-col justify-between gap-3 border-b border-line pb-4 sm:flex-row sm:items-center">
                      <div>
                        <span className="text-sm font-extrabold uppercase tracking-tight">
                          {ord.orderNo}
                        </span>
                        <span className="ml-3 text-[11px] text-muted">
                          {new Date(ord.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="border border-line bg-cream px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest">
                          {ord.status}
                        </span>
                        <span className="text-sm font-bold">{formatPrice(ord.total)}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="flex flex-wrap gap-3">
                        {ord.items.slice(0, 3).map((item, i) => (
                          <div key={i} className="flex items-center gap-2.5">
                            <div className="relative h-12 w-10 overflow-hidden border border-line bg-cream">
                              <Image
                                src={item.image || '/images/logo.png'}
                                alt={item.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            </div>
                            <div className="text-xs">
                              <p className="font-semibold line-clamp-1">{item.name}</p>
                              <p className="text-[11px] text-muted">
                                {item.size ? `Size ${item.size} · ` : ''}Qty {item.qty}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <Link
                        href={`/track-order?orderNo=${encodeURIComponent(ord.orderNo)}&phone=${encodeURIComponent(searchedPhone)}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink underline underline-offset-4 hover:text-brand"
                      >
                        Track Shipment <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
}
