'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { formatPrice } from '@/lib/utils/money';
import { Button } from '@/components/ui/Button';
import { BRAND } from '@/lib/constants/site';

export default function CartPage() {
  const { items, updateQuantity, removeItem, getSubtotal, clearDirectBuyItem } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[1200px] px-5 py-16 text-center text-sm text-muted">
        Loading your kit bag...
      </div>
    );
  }

  const subtotal = getSubtotal();

  return (
    <div className="bg-cream text-ink">
      <section className="border-b border-line px-5 py-10 sm:px-8 lg:px-14">
        <div className="mx-auto max-w-[1200px]">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-brand">
            {BRAND.shortName} &middot; Bag
          </p>
          <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            Shopping Bag ({items.reduce((acc, i) => acc + i.quantity, 0)})
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 lg:px-14">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center border border-line bg-surface px-6 py-16 text-center">
            <ShoppingBag className="h-10 w-10 text-muted" />
            <h2 className="mt-4 text-lg font-bold uppercase tracking-tight">Your bag is empty</h2>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted">
              Add high-performance tracksuits, jerseys, hoodies, or joggers from our catalog to
              begin checkout.
            </p>
            <Link href="/trending" className="mt-6">
              <Button variant="primary">Explore Collection</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {items.map((item) => {
                const key = `${item.productId}-${item.variantId || ''}-${item.size || ''}-${item.color || ''}`;
                return (
                  <div
                    key={key}
                    className="flex flex-col gap-4 border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative h-24 w-20 flex-shrink-0 overflow-hidden border border-line bg-cream">
                        <Image
                          src={item.image || '/images/logo.png'}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold uppercase tracking-tight text-ink">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs text-muted">
                          {item.size ? `Size: ${item.size}` : null}
                          {item.size && item.color ? ' · ' : null}
                          {item.color ? `Color: ${item.color}` : null}
                        </p>
                        <p className="mt-2 text-sm font-bold text-ink">{formatPrice(item.price)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="flex items-center border border-line bg-cream">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1, item.variantId)
                          }
                          aria-label="Decrease quantity"
                          className="flex h-9 w-9 items-center justify-center text-ink transition-colors hover:bg-surface"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1, item.variantId)
                          }
                          aria-label="Increase quantity"
                          className="flex h-9 w-9 items-center justify-center text-ink transition-colors hover:bg-surface"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="min-w-[85px] text-right text-sm font-bold">
                        {formatPrice(item.price * item.quantity)}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.variantId)}
                        aria-label="Remove item"
                        className="p-2 text-muted transition-colors hover:text-brand"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <div className="border border-line bg-surface p-6">
                <h2 className="border-b border-line pb-3 text-sm font-bold uppercase tracking-wider">
                  Order Summary
                </h2>
                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="font-semibold text-ink">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>Delivery Fee</span>
                    <span>Calculated at checkout</span>
                  </div>
                </div>
                <div className="mt-5 border-t border-line pt-4">
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span>Estimated Total</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <Link
                    href="/checkout"
                    onClick={() => clearDirectBuyItem()}
                    className="mt-5 flex w-full items-center justify-center gap-2 border border-ink bg-ink py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-cream transition-colors hover:border-brand hover:bg-brand"
                  >
                    Proceed to Checkout <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/trending"
                    className="mt-3 block text-center text-[11px] font-semibold uppercase tracking-wider text-muted underline underline-offset-4 hover:text-ink"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
