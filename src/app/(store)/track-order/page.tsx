'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils/money';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { BRAND } from '@/lib/constants/site';

interface TrackedOrderItem {
  id: string;
  name: string;
  size: string | null;
  color: string | null;
  price: number;
  qty: number;
  image: string | null;
}

interface TrackedOrderHistory {
  status: string;
  note: string | null;
  createdAt: string;
}

interface TrackedOrder {
  orderNo: string;
  status: string;
  createdAt: string;
  shippingName: string;
  shippingDistrict: string;
  shippingArea: string;
  shippingAddress: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  items: TrackedOrderItem[];
  statusHistory: TrackedOrderHistory[];
}

const TIMELINE_STEPS = [
  { key: 'PENDING', label: 'Order Placed', icon: Clock },
  { key: 'CONFIRMED', label: 'Confirmed', icon: ShieldCheck },
  { key: 'PROCESSING', label: 'Packed', icon: Package },
  { key: 'SHIPPED', label: 'Out for Delivery', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: CheckCircle2 },
];

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const initialOrderNo = searchParams?.get('orderNo') || '';
  const initialPhone = searchParams?.get('phone') || '';

  const [orderNo, setOrderNo] = useState(initialOrderNo);
  const [phone, setPhone] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const performLookup = useCallback(async (targetOrderNo: string, targetPhone: string) => {
    if (!targetOrderNo.trim() || !targetPhone.trim()) {
      setError('Please enter both your order number and mobile number.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNo: targetOrderNo.trim(),
          phone: targetPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setOrder(null);
        setError(data.error || 'Could not find a matching order.');
      } else {
        setOrder(data.order);
      }
    } catch {
      setOrder(null);
      setError('Network error while checking order status. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialOrderNo && initialPhone) {
      performLookup(initialOrderNo, initialPhone);
    }
  }, [initialOrderNo, initialPhone, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderNo, phone);
  };

  const activeStepIndex = order
    ? TIMELINE_STEPS.findIndex((s) => s.key === order.status)
    : -1;
  const isCancelled = order?.status === 'CANCELLED' || order?.status === 'RETURNED';

  return (
    <div className="bg-cream text-ink">
      <section className="border-b border-line px-5 py-12 sm:px-8 lg:px-14">
        <div className="mx-auto max-w-[1000px] text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-brand">
            {BRAND.shortName} &middot; Live Shipment Status
          </p>
          <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight sm:text-5xl">
            Track Your Order
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-muted sm:text-sm">
            Enter your {BRAND.shortName} order number (e.g. {BRAND.orderPrefix}-10001) and the
            phone number used at checkout to verify real-time dispatch progress.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 py-10 sm:px-8 lg:px-14">
        <form
          onSubmit={handleSubmit}
          className="border border-line bg-surface p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
                Order Number
              </label>
              <Input
                value={orderNo}
                onChange={(e) => setOrderNo(e.target.value)}
                placeholder={`e.g. ${BRAND.orderPrefix}-24001`}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
                Phone Number
              </label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 01700000024"
                required
              />
            </div>
          </div>

          {error ? (
            <div className="mt-4 border border-brand/30 bg-brand/5 px-4 py-3 text-xs font-medium text-brand">
              {error}
            </div>
          ) : null}

          <div className="mt-5 flex justify-end">
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              <Search className="mr-2 h-3.5 w-3.5" />
              {loading ? 'Searching...' : 'Track Order'}
            </Button>
          </div>
        </form>

        {order ? (
          <div className="mt-8 space-y-6">
            <div className="border border-line bg-surface p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-muted">
                    Order Reference
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight">{order.orderNo}</h2>
                  <p className="mt-1 text-xs text-muted">
                    Placed on {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 border border-ink bg-cream px-4 py-2 text-xs font-bold uppercase tracking-widest">
                  {isCancelled ? (
                    <XCircle className="h-4 w-4 text-brand" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  )}
                  <span>{order.status}</span>
                </div>
              </div>

              {!isCancelled ? (
                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const reached = activeStepIndex >= idx;
                    return (
                      <div key={step.key} className="flex flex-col items-center text-center">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                            reached
                              ? 'border-ink bg-ink text-cream'
                              : 'border-line bg-cream text-muted'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span
                          className={`mt-2 text-[11px] font-bold uppercase tracking-wider ${
                            reached ? 'text-ink' : 'text-muted'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-line pt-6 md:grid-cols-2">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                    <MapPin className="h-3.5 w-3.5" /> Delivery Destination
                  </h3>
                  <p className="mt-2 text-sm font-bold">{order.shippingName}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {order.shippingAddress}, {order.shippingArea}, {order.shippingDistrict}
                  </p>
                  <p className="mt-2 text-xs font-medium">
                    Payment: {order.paymentMethod} ({order.paymentStatus})
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                    Payment Summary
                  </h3>
                  <div className="mt-2 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted">Subtotal</span>
                      <span>{formatPrice(order.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Delivery Charge</span>
                      <span>{formatPrice(order.deliveryCharge)}</span>
                    </div>
                    <div className="flex justify-between border-t border-line pt-2 text-sm font-bold">
                      <span>Total Payable</span>
                      <span>{formatPrice(order.total)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-line bg-surface p-6 sm:p-8">
              <h3 className="border-b border-line pb-3 text-xs font-bold uppercase tracking-wider text-muted">
                Items in Parcel
              </h3>
              <div className="divide-y divide-line">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-16 w-14 flex-shrink-0 overflow-hidden border border-line bg-cream">
                        <Image
                          src={item.image || '/images/logo.png'}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase">{item.name}</p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {item.size ? `Size: ${item.size}` : null}
                          {item.size && item.color ? ' · ' : null}
                          {item.color ? `Color: ${item.color}` : null}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">Qty: {item.qty}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold">{formatPrice(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center">
              <Link
                href="/contact"
                className="text-xs font-semibold uppercase tracking-wider text-muted underline underline-offset-4 hover:text-ink"
              >
                Need help with this shipment? Contact {BRAND.shortName} Support
              </Link>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1000px] px-5 py-16 text-center text-xs uppercase tracking-widest text-muted">
          Loading tracking portal...
        </div>
      }
    >
      <TrackOrderInner />
    </Suspense>
  );
}
