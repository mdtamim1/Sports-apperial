'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  BarChart3,
  Settings,
  Users,
  ShieldAlert,
  MessageSquare,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { BRAND } from '@/lib/constants/site';
import type { AdminPermissionKey } from '@/lib/permissions-client';

interface AdminSidebarProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    displayColor: string;
  };
  permissions: Record<AdminPermissionKey, boolean>;
  pendingAppealsCount?: number;
}

export function AdminSidebar({
  user,
  permissions,
  pendingAppealsCount = 0,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isOwner = user.role === 'OWNER';

  const navItems = [
    {
      label: 'Dashboard',
      href: '/admin/dashboard',
      icon: LayoutDashboard,
      visible: isOwner || permissions.dashboard,
    },
    {
      label: 'Orders',
      href: '/admin/orders',
      icon: ShoppingBag,
      visible: isOwner || permissions.orders,
    },
    {
      label: 'Order Appeals',
      href: '/admin/appeals',
      icon: ShieldAlert,
      visible: isOwner || permissions.orders,
      badge: pendingAppealsCount > 0 ? pendingAppealsCount : undefined,
    },
    {
      label: 'Products',
      href: '/admin/products',
      icon: Package,
      visible: isOwner || permissions.products,
    },
    {
      label: 'Customer Queries',
      href: '/admin/queries',
      icon: MessageSquare,
      visible: isOwner || permissions.orders || permissions.dashboard,
    },
    {
      label: 'Analytics',
      href: '/admin/analytics',
      icon: BarChart3,
      visible: isOwner || permissions.analytics,
    },
    {
      label: 'Staff Management',
      href: '/admin/staff',
      icon: Users,
      visible: isOwner,
    },
    {
      label: 'Site Settings',
      href: '/admin/site-settings',
      icon: Settings,
      visible: isOwner || permissions.settings,
    },
  ].filter((item) => item.visible);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-white/[0.06] bg-[#0D0D10]">
      <div>
        <div className="flex h-16 items-center gap-3 border-b border-white/[0.06] px-5">
          <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#18181B] p-1">
            <Image
              src="/images/logo.png"
              alt={BRAND.shortName}
              width={28}
              height={28}
              className="object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold uppercase tracking-wider text-white">
              {BRAND.shortName}
            </p>
            <p className="truncate text-[10px] font-medium uppercase tracking-widest text-amber-400">
              {isOwner ? 'Owner Panel' : 'Staff Console'}
            </p>
          </div>
        </div>

        <nav className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== '/admin/dashboard' && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-white text-black shadow-sm'
                    : 'text-white/60 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-black text-white' : 'bg-amber-500 text-black'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/[0.06] p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-[11px] font-medium text-white/65 transition-colors hover:border-white/20 hover:text-white"
        >
          <span>View Storefront</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-2.5">
          <div
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
            style={{ backgroundColor: user.displayColor || '#6366f1' }}
          >
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">{user.name}</p>
            <p className="truncate text-[10px] text-white/40">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>{loggingOut ? 'Signing Out...' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed left-0 right-0 top-0 z-40 flex h-14 items-center justify-between border-b border-white/[0.06] bg-[#0D0D10] px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <Image src="/images/logo.png" alt={BRAND.shortName} width={24} height={24} />
          <span className="text-xs font-extrabold uppercase tracking-wider text-white">
            {BRAND.shortName} Admin
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle admin sidebar"
          className="rounded-lg border border-white/10 p-1.5 text-white/70"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-30 lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-64">{SidebarContent}</div>
        </div>
      ) : null}

      <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-64 lg:block">
        {SidebarContent}
      </aside>
    </>
  );
}
