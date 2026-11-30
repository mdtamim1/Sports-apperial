'use client';

import { BRAND } from '@/lib/constants/site';

interface InvoiceOrderItem {
  nameSnapshot: string;
  sizeSnapshot?: string | null;
  colorSnapshot?: string | null;
  priceSnapshot: number;
  qty: number;
}

export interface PrintableOrder {
  orderNo: string;
  createdAt: string;
  shippingName: string;
  shippingPhone: string;
  shippingDistrict: string;
  shippingThana?: string | null;
  shippingArea?: string | null;
  shippingAddress: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  deliveryCharge: number;
  discount?: number;
  manualDiscount?: number;
  paidAmount?: number;
  total: number;
  note?: string | null;
  courierName?: string | null;
  courierTrackingNo?: string | null;
  items: InvoiceOrderItem[];
}

function escapeHtml(text: string | null | undefined): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function printOrders(orders: PrintableOrder[], printedBy?: string) {
  if (!orders || orders.length === 0) return;

  const printWindow = window.open('', '_blank', 'width=900,height=720');
  if (!printWindow) {
    alert('Please allow pop-ups in your browser to print order invoices.');
    return;
  }

  const invoicesHtml = orders
    .map((order, idx) => {
      const totalDiscount = (order.discount || 0) + (order.manualDiscount || 0);
      const paid = order.paidAmount || 0;
      const dueAmount =
        order.paymentStatus === 'PAID' ? 0 : Math.max(0, order.total - paid);

      const itemsRows = order.items
        .map(
          (item) => `
          <tr>
            <td>
              <strong>${escapeHtml(item.nameSnapshot)}</strong>
              <div class="meta">${[item.sizeSnapshot ? `Size: ${escapeHtml(item.sizeSnapshot)}` : '', item.colorSnapshot ? `Color: ${escapeHtml(item.colorSnapshot)}` : ''].filter(Boolean).join(' · ')}</div>
            </td>
            <td class="num">${item.qty}</td>
            <td class="num">৳${Number(item.priceSnapshot).toLocaleString()}</td>
            <td class="num">৳${Number(item.priceSnapshot * item.qty).toLocaleString()}</td>
          </tr>
        `
        )
        .join('');

      const addressLine = [
        order.shippingAddress,
        order.shippingArea,
        order.shippingThana,
        order.shippingDistrict,
      ]
        .filter(Boolean)
        .map((s) => escapeHtml(s))
        .join(', ');

      return `
        <div class="invoice ${idx > 0 ? 'page-break' : ''}">
          <div class="header">
            <div>
              <div class="brand">${escapeHtml(BRAND.fullName.toUpperCase())}</div>
              <div class="sub">${escapeHtml(BRAND.defaultAddress)} &middot; ${escapeHtml(BRAND.defaultPhone)}</div>
            </div>
            <div class="right">
              <div class="inv-title">DISPATCH INVOICE</div>
              <div class="inv-no">${escapeHtml(order.orderNo)}</div>
              <div class="meta">${new Date(order.createdAt).toLocaleString()}</div>
            </div>
          </div>

          <div class="grid">
            <div class="box">
              <div class="box-label">RECIPIENT DETAILS</div>
              <div class="strong">${escapeHtml(order.shippingName)}</div>
              <div>Phone: ${escapeHtml(order.shippingPhone)}</div>
              <div>Address: ${addressLine}</div>
              ${order.note ? `<div class="note">Note: ${escapeHtml(order.note)}</div>` : ''}
            </div>
            <div class="box">
              <div class="box-label">PAYMENT & DISPATCH</div>
              <div>Method: <strong>${escapeHtml(order.paymentMethod)}</strong> (${escapeHtml(order.paymentStatus)})</div>
              <div>Courier: <strong>${escapeHtml(order.courierName || 'Standard Dispatch')}</strong></div>
              ${order.courierTrackingNo ? `<div>Tracking: <strong>${escapeHtml(order.courierTrackingNo)}</strong></div>` : ''}
              <div class="cod-due">COD Collectible: ৳${dueAmount.toLocaleString()}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th class="num">Qty</th>
                <th class="num">Unit Price</th>
                <th class="num">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          <div class="totals">
            <div><span>Items Subtotal</span><span>৳${Number(order.subtotal).toLocaleString()}</span></div>
            <div><span>Delivery Charge</span><span>৳${Number(order.deliveryCharge).toLocaleString()}</span></div>
            ${totalDiscount > 0 ? `<div><span>Discount</span><span>-৳${totalDiscount.toLocaleString()}</span></div>` : ''}
            ${paid > 0 ? `<div><span>Advance Paid</span><span>-৳${paid.toLocaleString()}</span></div>` : ''}
            <div class="grand"><span>Total Payable</span><span>৳${dueAmount.toLocaleString()}</span></div>
          </div>

          <div class="footer">
            Thank you for choosing ${escapeHtml(BRAND.fullName)} (${escapeHtml(BRAND.shortName)}) &middot; ${escapeHtml(BRAND.defaultEmail)}${printedBy ? ` &middot; Prepared by: ${escapeHtml(printedBy)}` : ''}
          </div>
        </div>
      `;
    })
    .join('');

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(BRAND.shortName)} Invoices</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; color: #171718; margin: 0; padding: 24px; background: #fff; }
          .invoice { max-width: 780px; margin: 0 auto 32px; border: 1px solid #d4d4d8; padding: 24px; }
          .page-break { page-break-before: always; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #171718; padding-bottom: 14px; margin-bottom: 18px; }
          .brand { font-size: 18px; font-weight: 800; letter-spacing: 0.08em; }
          .sub { font-size: 11px; color: #52525b; margin-top: 4px; }
          .right { text-align: right; }
          .inv-title { font-size: 10px; font-weight: 700; letter-spacing: 0.16em; color: #1d0830; }
          .inv-no { font-size: 18px; font-weight: 800; margin: 2px 0; }
          .meta { font-size: 11px; color: #52525b; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 18px; }
          .box { border: 1px solid #e4e4e7; padding: 12px; font-size: 12px; line-height: 1.5; }
          .box-label { font-size: 10px; font-weight: 700; letter-spacing: 0.12em; color: #52525b; margin-bottom: 6px; }
          .strong { font-weight: 700; font-size: 13px; }
          .note { margin-top: 6px; font-style: italic; color: #3f3f46; }
          .cod-due { margin-top: 8px; font-weight: 800; font-size: 13px; color: #1d0830; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 16px; }
          th, td { border-bottom: 1px solid #e4e4e7; padding: 8px 6px; text-align: left; }
          th { font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: #52525b; background: #fafafa; }
          .num { text-align: right; white-space: nowrap; }
          .totals { width: 280px; margin-left: auto; font-size: 12px; }
          .totals > div { display: flex; justify-content: space-between; padding: 4px 0; }
          .totals .grand { border-top: 2px solid #171718; margin-top: 6px; padding-top: 8px; font-size: 15px; font-weight: 800; }
          .footer { margin-top: 22px; padding-top: 10px; border-top: 1px dashed #d4d4d8; text-align: center; font-size: 11px; color: #71717a; }
          @media print { body { padding: 0; } .invoice { border: none; } }
        </style>
      </head>
      <body>
        ${invoicesHtml}
        <script>window.onload = function() { window.print(); };</script>
      </body>
    </html>
  `);
  printWindow.document.close();
}
