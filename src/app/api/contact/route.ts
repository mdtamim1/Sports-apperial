import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { contactFormSchema } from '@/lib/validators';
import { createInquiry } from '@/lib/services/inquiry.service';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { verifyTurnstileToken } from '@/lib/turnstile';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rateCheck = await rateLimit(`contact_${ip}`, 5, 60_000);
    if (!rateCheck.success) {
      return NextResponse.json(
        { success: false, error: 'Too many inquiries submitted. Please wait a minute.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = contactFormSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Invalid inquiry submission.';
      return NextResponse.json({ success: false, error: firstError }, { status: 400 });
    }

    const { turnstileToken, ...inquiryData } = parsed.data;
    const isHuman = await verifyTurnstileToken(turnstileToken, ip);
    if (!isHuman) {
      return NextResponse.json(
        { success: false, error: 'Security verification failed. Please try again.' },
        { status: 400 }
      );
    }

    const inquiry = await createInquiry({
      ...inquiryData,
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        success: true,
        id: inquiry.id,
        message: 'Inquiry received successfully.',
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Contact API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send your message. Please try again later.' },
      { status: 500 }
    );
  }
}
