import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { inquirySchema } from '@/lib/validators/cms';

export async function POST(request: NextRequest) {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'local';
  const rate = checkRateLimit(`inquiry:${ip}`, 5, 60_000);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please retry in ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (parsed.data.honeypot) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Backend database is not configured yet.' },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('inquiries').insert({
    initiative: parsed.data.initiative,
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email ?? '',
    message: parsed.data.message,
    status: 'new',
  });

  if (error) {
    return NextResponse.json(
      { error: 'Unable to save inquiry right now.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
