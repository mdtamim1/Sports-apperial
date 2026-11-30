import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { getSiteSettings } from '@/lib/services/settings.service';
import { OrderSuccessClient } from '@/components/checkout/OrderSuccessClient';
import { OrderSuccessTracker } from '@/components/checkout/OrderSuccessTracker';
import { BRAND } from '@/lib/constants/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: `Order Confirmed | ${BRAND.shortName}`,
  robots: { index: false, follow: false },
};

interface OrderSuccessPageProps {
  params: { orderNo: string };
}

export default async function OrderSuccessPage({ params }: OrderSuccessPageProps) {
  const orderNo = decodeURIComponent(params.orderNo);

  const [order, settings] = await Promise.all([
    db.order.findUnique({
      where: { orderNo },
      include: { items: true },
    }),
    getSiteSettings(),
  ]);

  if (!order) {
    notFound();
  }

  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
  const contentIds = order.items.map((item) => item.productId || item.id);
  const contents = order.items.map((item) => ({
    id: item.productId || item.id,
    quantity: item.qty,
    item_price: item.priceSnapshot,
  }));

  return (
    <div className="bg-cream text-ink">
      <OrderSuccessTracker
        orderNo={order.orderNo}
        total={order.total}
        itemCount={itemCount}
        contentIds={contentIds}
        contents={contents}
      />
      <OrderSuccessClient
        order={{
          orderNo: order.orderNo,
          total: order.total,
          subtotal: order.subtotal,
          deliveryCharge: order.deliveryCharge,
          shippingName: order.shippingName,
          shippingPhone: order.shippingPhone,
          shippingDistrict: order.shippingDistrict,
          shippingThana: order.shippingThana ?? undefined,
          shippingArea: order.shippingArea,
          shippingAddress: order.shippingAddress,
          note: order.note,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          createdAt: order.createdAt.toISOString(),
          items: order.items.map((item) => ({
            id: item.id,
            nameSnapshot: item.nameSnapshot,
            sizeSnapshot: item.sizeSnapshot,
            colorSnapshot: item.colorSnapshot,
            priceSnapshot: item.priceSnapshot,
            qty: item.qty,
            imageSnapshot: item.imageSnapshot,
          })),
        }}
        siteSettings={{
          whatsapp: settings.whatsapp,
          contactPhone: settings.contactPhone,
        }}
      />
    </div>
  );
}
