import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createOrderSchema } from '@/lib/validators';
import { createOrder } from '@/lib/services/order.service';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { sendServerCapiEvent } from '@/lib/analytics';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rateCheck = await rateLimit(`order_create_${ip}`, 10, 60_000);
    if (!rateCheck.success) {
      return NextResponse.json(
        { success: false, error: 'Too many order attempts. Please wait a moment.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Invalid checkout information.';
      return NextResponse.json({ success: false, error: firstError }, { status: 400 });
    }

    const { order, isDuplicate } = await createOrder(parsed.data);

    if (!isDuplicate) {
      void sendServerCapiEvent('Purchase', {
        orderId: order.orderNo,
        value: order.total,
        currency: 'BDT',
        phone: order.shippingPhone,
        clientIp: ip,
        userAgent: request.headers.get('user-agent') || undefined,
      }).catch((err) => {
        console.error('[Order API] CAPI dispatch warning:', err);
      });
    }

    return NextResponse.json(
      {
        success: true,
        orderNo: order.orderNo,
        isDuplicate,
        order: {
          id: order.id,
          orderNo: order.orderNo,
          total: order.total,
          status: order.status,
        },
      },
      { status: isDuplicate ? 200 : 201 }
    );
  } catch (error: unknown) {
    console.error('Order creation API error:', error);
    const message =
      error instanceof Error ? error.message : 'Unable to process order right now.';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
