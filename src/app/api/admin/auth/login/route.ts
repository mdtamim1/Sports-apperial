import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '@/lib/db';
import { ADMIN_COOKIE_NAME, signAdminToken } from '@/lib/auth';
import { parsePermissions } from '@/lib/permissions';
import { createAuditLog } from '@/lib/services/audit.service';
import { rateLimit, getClientIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rateCheck = await rateLimit(`admin_login_${ip}`, 15, 60_000);
    if (!rateCheck.success) {
      return NextResponse.json(
        { success: false, error: 'Too many login attempts. Please wait a minute.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid credentials format' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const password = parsed.data.password;

    const user = await db.adminUser.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { success: false, error: 'Your staff account has been deactivated. Contact Owner.' },
        { status: 403 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const sessionToken = crypto.randomBytes(32).toString('hex');
    const now = new Date();

    await db.staffSession.updateMany({
      where: { staffId: user.id, isActive: true },
      data: { isActive: false, logoutAt: now },
    });

    await db.staffSession.create({
      data: {
        staffId: user.id,
        token: sessionToken,
        isActive: true,
        ipAddress: ip,
        userAgent: request.headers.get('user-agent') || null,
        loginAt: now,
        lastSeenAt: now,
      },
    });

    await db.adminUser.update({
      where: { id: user.id },
      data: {
        sessionToken,
        lastLoginAt: now,
      },
    });

    await createAuditLog({
      adminId: user.id,
      action: 'LOGIN',
      entity: 'AdminUser',
      entityId: user.id,
      meta: { ip },
    });

    const jwtToken = await signAdminToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role === 'OWNER' ? 'OWNER' : 'STAFF',
      sessionToken,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        displayColor: user.displayColor,
        permissions: parsePermissions(user.permissions),
      },
    });

    response.cookies.set(ADMIN_COOKIE_NAME, jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json({ success: false, error: 'Authentication failed' }, { status: 500 });
  }
}
