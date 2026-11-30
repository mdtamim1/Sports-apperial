import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAdminAccess } from '@/lib/permissions';
import { getSiteSettings, updateSiteSettings } from '@/lib/services/settings.service';
import { invalidateAllProductCaches, invalidateCacheKey, revalidateStorefront } from '@/lib/cache';
import { createAuditLog } from '@/lib/services/audit.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const auth = await verifyAdminAccess('settings');
    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          error:
            auth.reason === 'forbidden'
              ? 'Forbidden: Settings permission required'
              : 'Unauthorized',
        },
        { status: auth.reason === 'forbidden' ? 403 : 401 }
      );
    }

    const settings = await getSiteSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error('Get admin settings error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve site settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = await verifyAdminAccess('settings');
    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          error:
            auth.reason === 'forbidden'
              ? 'Forbidden: Settings permission required'
              : 'Unauthorized',
        },
        { status: auth.reason === 'forbidden' ? 403 : 401 }
      );
    }

    const body = await request.json();
    const updated = await updateSiteSettings(body);

    await invalidateCacheKey('site_settings');
    await invalidateAllProductCaches();
    revalidateStorefront();

    await createAuditLog({
      adminId: auth.session.id,
      action: 'UPDATE_SITE_SETTINGS',
      entity: 'SiteSetting',
      entityId: updated.id,
      meta: { updatedKeys: Object.keys(body || {}) },
    });

    return NextResponse.json({
      success: true,
      settings: updated,
      message: 'Storefront settings updated and published.',
    });
  } catch (error) {
    console.error('Update admin settings error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update site settings' },
      { status: 500 }
    );
  }
}
