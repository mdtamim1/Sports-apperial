import { db } from '@/lib/db';
import { getAdminSession } from '@/lib/auth';
import {
  type AdminPermissionKey,
  parsePermissions,
  hasPermission,
  getFirstAllowedPath,
} from './permissions-client';

export type { AdminPermissionKey };
export { parsePermissions, hasPermission, getFirstAllowedPath };

export async function verifyAdminAccess(requiredPermission?: AdminPermissionKey) {
  const session = await getAdminSession();
  if (!session) {
    return { authorized: false as const, reason: 'unauthorized', user: null, session: null };
  }

  const user = await db.adminUser.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      displayColor: true,
      permissions: true,
      sessionToken: true,
    },
  });

  if (!user || !user.isActive) {
    return { authorized: false as const, reason: 'deactivated', user: null, session };
  }

  if (session.sessionToken && user.sessionToken !== session.sessionToken) {
    return { authorized: false as const, reason: 'session_expired', user: null, session };
  }

  if (requiredPermission && !hasPermission(user, requiredPermission)) {
    return {
      authorized: false as const,
      reason: 'forbidden',
      user,
      session,
      fallbackUrl: getFirstAllowedPath(user),
    };
  }

  return { authorized: true as const, user, session };
}
