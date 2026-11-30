export type AdminPermissionKey = 'dashboard' | 'orders' | 'products' | 'analytics' | 'settings';

export function parsePermissions(raw: string | null | undefined): Record<string, boolean> {
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function hasPermission(
  user: { role: string; permissions?: string | null | Record<string, boolean> },
  permissionKey: AdminPermissionKey
): boolean {
  if (user.role === 'OWNER') return true;
  const perms =
    typeof user.permissions === 'string'
      ? parsePermissions(user.permissions)
      : user.permissions || {};
  return !!perms[permissionKey];
}

export function getFirstAllowedPath(user: {
  role: string;
  permissions?: string | null | Record<string, boolean>;
}): string {
  if (user.role === 'OWNER') return '/admin/dashboard';
  const perms =
    typeof user.permissions === 'string'
      ? parsePermissions(user.permissions)
      : user.permissions || {};

  if (perms.dashboard) return '/admin/dashboard';
  if (perms.orders) return '/admin/orders';
  if (perms.products) return '/admin/products';
  if (perms.analytics) return '/admin/analytics';
  if (perms.settings) return '/admin/site-settings';
  return '/admin/orders';
}
