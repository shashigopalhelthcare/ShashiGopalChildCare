import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminUser } from '@/lib/supabase/auth';
import { generateSignedUpload, isMediaProviderConfigured } from '@/lib/media/service';
import { sanitizePlainText } from '@/lib/validators/cms';

const signRequestSchema = z.object({
  initiative: z.string().trim().min(1).max(60).default('general'),
  entityType: z
    .enum([
      'doctor_profile',
      'program',
      'campaign',
      'gallery',
      'achievement',
      'article',
      'general',
    ])
    .default('gallery'),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  fileSize: z.number().int().positive().max(5 * 1024 * 1024),
  consentConfirmed: z.literal(true),
  noPatientPhiConfirmed: z.literal(true),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isMediaProviderConfigured()) {
    return NextResponse.json(
      { error: 'Cloudinary credentials are not configured on the server.' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = signRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed. Ensure image is <= 5 MB and consent/no-PHI boxes are checked.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const cleanInitiative = sanitizePlainText(parsed.data.initiative).replace(
    /[^a-z0-9_-]/gi,
    ''
  );
  const folder = `shashi-gopal/${parsed.data.entityType}/${cleanInitiative || 'general'}`;
  const signed = generateSignedUpload(folder);

  return NextResponse.json(signed, { status: 200 });
}
