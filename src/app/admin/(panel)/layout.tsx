import React from 'react';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { verifyAdminAccess, parsePermissions } from '@/lib/permissions';
import { AdminSidebar } from './AdminSidebar';
import { AdminIdleTimeout } from '@/components/admin/AdminIdleTimeout';

export const dynamic = 'force-dynamic';

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const auth = await verifyAdminAccess();

  if (!auth.authorized) {
    redirect(`/admin/login?reason=${auth.reason}`);
  }

  const user = auth.user;
  const permissions = parsePermissions(user.permissions);

  let pendingAppealsCount = 0;
  try {
    pendingAppealsCount = await db.orderAppeal.count({
      where: user.role === 'OWNER' ? { status: 'PENDING' } : { staffId: user.id, status: 'PENDING' },
    });
  } catch {
    pendingAppealsCount = 0;
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <AdminIdleTimeout />
      <AdminSidebar
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          displayColor: user.displayColor || '#6366f1',
        }}
        permissions={permissions}
        pendingAppealsCount={pendingAppealsCount}
      />
      <main className="min-h-screen pt-14 lg:pl-64 lg:pt-0">
        <div className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
