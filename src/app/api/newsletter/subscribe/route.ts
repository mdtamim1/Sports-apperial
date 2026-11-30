import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { newsletterSubscribeSchema } from '@/lib/validators';
import {
  findSubscriberByEmail,
  createOrReactivateSubscriber,
} from '@/lib/services/newsletter.service';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { BRAND } from '@/lib/constants/site';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rateCheck = await rateLimit(`newsletter_${ip}`, 5, 60_000);
    if (!rateCheck.success) {
      return NextResponse.json(
        { success: false, error: 'Too many subscription attempts. Please wait a minute.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = newsletterSubscribeSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Please enter a valid email address.';
      return NextResponse.json({ success: false, error: firstError }, { status: 400 });
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    const existing = await findSubscriberByEmail(cleanEmail);

    if (existing && existing.active) {
      return NextResponse.json({
        success: true,
        alreadySubscribed: true,
        message: `You are already on the ${BRAND.shortName} VIP list.`,
      });
    }

    await createOrReactivateSubscriber(cleanEmail);

    return NextResponse.json(
      {
        success: true,
        alreadySubscribed: false,
        message: `Welcome to ${BRAND.shortName}! Watch your inbox for drops & athlete offers.`,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Newsletter subscribe error:', error);
    return NextResponse.json(
      { success: false, error: 'Could not subscribe right now. Please try again.' },
      { status: 500 }
    );
  }
}
