import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { BRAND } from '@/lib/constants/site';

const ADMIN_COOKIE_NAME = 'gs_admin_session';

const getJwtSecret = () => {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      return null;
    }
    return new TextEncoder().encode('gs-apparel-dev-secret-key-do-not-use-in-prod-32c');
  }
  return new TextEncoder().encode(secret);
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = (request.headers.get('host') || '').toLowerCase();
  const isAdminSubdomain = host.startsWith('admin.');

  // 1. Subdomain Routing:
  if (isAdminSubdomain) {
    if (pathname === '/') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    if (pathname === '/login') {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  } else if (
    process.env.NODE_ENV === 'production' &&
    (host === BRAND.domain || host === `www.${BRAND.domain}`) &&
    pathname.startsWith('/admin')
  ) {
    const adminUrl = new URL(pathname, `https://admin.${BRAND.domain}`);
    adminUrl.search = request.nextUrl.search;
    return NextResponse.redirect(adminUrl);
  }

  // 2. Guard Admin API routes (except login and cron midnight reset)
  if (
    pathname.startsWith('/api/admin') &&
    !pathname.startsWith('/api/admin/auth/login') &&
    !pathname.startsWith('/api/admin/orders/midnight-reset')
  ) {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
      const origin = request.headers.get('origin');
      if (origin && process.env.NODE_ENV === 'production') {
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '');
        const isAllowedOrigin =
          origin === `https://admin.${BRAND.domain}` ||
          origin === `https://${BRAND.domain}` ||
          origin === `https://www.${BRAND.domain}` ||
          origin.endsWith(`.${BRAND.domain}`) ||
          (Boolean(siteUrl) && origin === siteUrl) ||
          origin === request.nextUrl.origin;
        if (!isAllowedOrigin) {
          return NextResponse.json(
            { success: false, error: 'Forbidden: Cross-site request rejected' },
            { status: 403 }
          );
        }
      }
    }

    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const jwtSecret = getJwtSecret();
    if (!jwtSecret) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    try {
      const { payload } = await jwtVerify(token, jwtSecret);
      if (!payload.id || !payload.role) {
        return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
      }
      return NextResponse.next();
    } catch {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
  }

  // 3. Guard Admin UI pages
  if (pathname.startsWith('/admin')) {
    const isLoginPage = pathname === '/admin/login';
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;

    let isAuthenticated = false;
    const jwtSecret = getJwtSecret();
    if (token && jwtSecret) {
      try {
        await jwtVerify(token, jwtSecret);
        isAuthenticated = true;
      } catch {
        isAuthenticated = false;
      }
    }

    if (isLoginPage) {
      if (request.nextUrl.searchParams.has('reason') || !isAuthenticated) {
        const response = NextResponse.next();
        if (token) {
          response.cookies.delete(ADMIN_COOKIE_NAME);
          response.cookies.set({
            name: ADMIN_COOKIE_NAME,
            value: '',
            path: '/',
            maxAge: 0,
          });
        }
        return response;
      }

      if (isAuthenticated) {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
      return NextResponse.next();
    }

    if (!isAuthenticated) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('from', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|images|uploads|favicon.ico|icon|apple-icon|.*\\.(?:ico|png|svg|txt)$|robots.txt|sitemap.xml).*)',
  ],
};
