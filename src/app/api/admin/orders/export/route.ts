import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { verifyAdminAccess } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAdminAccess('orders');
    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          error:
            auth.reason === 'forbidden' ? 'Forbidden: Orders permission required' : 'Unauthorized',
        },
        { status: auth.reason === 'forbidden' ? 403 : 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get('status') || 'ALL';

    const whereClause: Record<string, unknown> = {
      OR: [{ syncedAt: { not: null } }, { isManualOrder: true }],
    };

    if (statusFilter !== 'ALL') {
      whereClause.status = statusFilter;
    }

    if (auth.session.role !== 'OWNER') {
      whereClause.assignedToId = auth.session.id;
    }

    const orders = await db.order.findMany({
      where: whereClause,
      include: { items: true },
      orderBy: { createdAt: 'desc' },
      take: 1000,
    });

    const escapeCsv = (val: unknown): string => {
      const str = String(val ?? '').replace(/"/g, '""');
      return `"${str}"`;
    };

    const headers = [
      'Order No',
      'Date',
      'Status',
      'Customer Name',
      'Phone',
      'District',
      'Thana',
      'Area',
      'Address',
      'Items',
      'Subtotal',
      'Delivery Charge',
      'Discount',
      'Total',
      'Payment Method',
      'Payment Status',
      'Courier',
      'Tracking No',
    ];

    const rows = orders.map((o) => {
      const itemsSummary = o.items
        .map(
          (i) =>
            `${i.nameSnapshot}${i.sizeSnapshot ? ` (${i.sizeSnapshot})` : ''}${i.colorSnapshot ? ` [${i.colorSnapshot}]` : ''} x${i.qty}`
        )
        .join('; ');

      return [
        escapeCsv(o.orderNo),
        escapeCsv(o.createdAt.toISOString()),
        escapeCsv(o.status),
        escapeCsv(o.shippingName),
        escapeCsv(o.shippingPhone),
        escapeCsv(o.shippingDistrict),
        escapeCsv(o.shippingThana || ''),
        escapeCsv(o.shippingArea || ''),
        escapeCsv(o.shippingAddress || ''),
        escapeCsv(itemsSummary),
        escapeCsv(o.subtotal),
        escapeCsv(o.deliveryCharge),
        escapeCsv((o.discount || 0) + (o.manualDiscount || 0)),
        escapeCsv(o.total),
        escapeCsv(o.paymentMethod),
        escapeCsv(o.paymentStatus),
        escapeCsv(o.courierName || ''),
        escapeCsv(o.courierTrackingNo || ''),
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const dateStamp = new Date().toISOString().split('T')[0];

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="gs_apparel_orders_${dateStamp}.csv"`,
      },
    });
  } catch (error) {
    console.error('Export orders error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to export orders' },
      { status: 500 }
    );
  }
}
