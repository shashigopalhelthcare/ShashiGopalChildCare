import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';

const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(254),
});

const GENERIC_SUCCESS_MESSAGE =
  'If an eligible account exists with this email address, password reset instructions will be sent to its inbox.';

function resolveTrustedOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // Fall through to request origin if env var is malformed
    }
  }
  return request.nextUrl.origin;
}

export async function POST(request: NextRequest) {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'local';

  const ipRate = checkRateLimit(`forgot-pw-ip:${ip}`, 5, 60_000);
  if (!ipRate.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please wait ${ipRate.retryAfterSec}s before trying again.`,
        retryAfterSec: ipRate.retryAfterSec,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please enter a valid email address.' },
      { status: 400 }
    );
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const emailRate = checkRateLimit(`forgot-pw-email:${normalizedEmail}`, 3, 300_000);
  if (!emailRate.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please wait ${emailRate.retryAfterSec}s before trying again.`,
        retryAfterSec: emailRate.retryAfterSec,
      },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: true, message: GENERIC_SUCCESS_MESSAGE },
      { status: 200 }
    );
  }

  try {
    const supabase = await createSupabaseServerClient();
    const origin = resolveTrustedOrigin(request);
    const redirectTo = `${origin}/admin/auth/callback?next=/admin/reset-password`;

    // Always return generic success regardless of whether the email exists
    // or Supabase returns an error, preventing account enumeration.
    await supabase.auth.resetPasswordForEmail(normalizedEmail, { redirectTo });
  } catch {
    // Intentionally suppressed to avoid leaking internal auth/SMTP state.
  }

  return NextResponse.json(
    { ok: true, message: GENERIC_SUCCESS_MESSAGE },
    { status: 200 }
  );
}
