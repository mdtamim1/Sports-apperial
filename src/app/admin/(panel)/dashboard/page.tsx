import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ShoppingBag,
  TrendingUp,
  Package,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  ShieldAlert,
  MessageSquare,
} from 'lucide-react';
import { db } from '@/lib/db';
import { verifyAdminAccess } from '@/lib/permissions';
import { formatPrice } from '@/lib/utils/money';
import { BRAND } from '@/lib/constants/site';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const auth = await verifyAdminAccess('dashboard');
  if (!auth.authorized) {
    if (auth.reason === 'forbidden' && auth.fallbackUrl) {
      redirect(auth.fallbackUrl);
    }
    redirect(`/admin/login?reason=${auth.reason}`);
  }

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    activeProducts,
    pendingAppeals,
    newQueries,
    todayOrders,
    recentOrders,
    allValidOrders,
  ] = await Promise.all([
    db.order.count(),
    db.order.count({ where: { status: 'PENDING' } }),
    db.order.count({ where: { status: 'COMPLETED' } }),
    db.product.count({ where: { status: 'ACTIVE' } }),
    db.orderAppeal.count({ where: { status: 'PENDING' } }),
    db.customerInquiry.count({ where: { status: 'NEW' } }),
    db.order.count({ where: { createdAt: { gte: startOfToday } } }),
    db.order.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
    db.order.findMany({
      where: { status: { notIn: ['CANCELLED', 'RETURNED'] } },
      select: { total: true },
    }),
  ]);

  const grossRevenue = allValidOrders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.06] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-amber-400">
            {BRAND.fullName}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Operations Overview
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-amber-400"
          >
            Manage Orders <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white/[0.08]"
          >
            + Add Product
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#111113] p-5">
          <div className="flex items-center justify-between text-white/45">
            <span className="text-[11px] font-bold uppercase tracking-wider">Gross Revenue</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-white">{formatPrice(grossRevenue)}</p>
          <p className="mt-1 text-xs text-white/40">{allValidOrders.length} valid orders</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#111113] p-5">
          <div className="flex items-center justify-between text-white/45">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Orders</span>
            <ShoppingBag className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-white">{totalOrders}</p>
          <p className="mt-1 text-xs text-white/40">
            {todayOrders} received today &middot; {completedOrders} delivered
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#111113] p-5">
          <div className="flex items-center justify-between text-white/45">
            <span className="text-[11px] font-bold uppercase tracking-wider">Unsynced Queue</span>
            <Clock className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-white">{pendingOrders}</p>
          <p className="mt-1 text-xs text-white/40">Awaiting order sync dispatch</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#111113] p-5">
          <div className="flex items-center justify-between text-white/45">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Catalog</span>
            <Package className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-white">{activeProducts}</p>
          <p className="mt-1 text-xs text-white/40">Live sportswear SKUs on site</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          href="/admin/orders"
          className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#111113] p-5 transition-colors hover:border-white/20"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Sync Pending Orders</p>
              <p className="text-xs text-white/45">{pendingOrders} orders ready to process</p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-white/35" />
        </Link>

        <Link
          href="/admin/appeals"
          className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#111113] p-5 transition-colors hover:border-white/20"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Pending Appeals</p>
              <p className="text-xs text-white/45">{pendingAppeals} waiting verification</p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-white/35" />
        </Link>

        <Link
          href="/admin/queries"
          className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#111113] p-5 transition-colors hover:border-white/20"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Unread Inquiries</p>
              <p className="text-xs text-white/45">{newQueries} new customer messages</p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-white/35" />
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111113]">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Recent Orders</h2>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-amber-400 hover:underline"
          >
            Open Orders Workspace
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-white/40">
                <th className="px-6 py-3.5">Order No</th>
                <th className="px-6 py-3.5">Customer</th>
                <th className="px-6 py-3.5">Items</th>
                <th className="px-6 py-3.5">Total</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-white/40">
                    No orders recorded yet.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-3.5 font-bold text-white">
                      <Link href={`/admin/orders/${order.id}`} className="hover:text-amber-400">
                        {order.orderNo}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-white">{order.shippingName}</p>
                      <p className="text-[11px] text-white/45">{order.shippingPhone}</p>
                    </td>
                    <td className="px-6 py-3.5 text-white/70">
                      {order.items.reduce((sum, i) => sum + i.qty, 0)} pcs
                    </td>
                    <td className="px-6 py-3.5 font-bold text-white">{formatPrice(order.total)}</td>
                    <td className="px-6 py-3.5">
                      <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/80">
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-white/45">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
