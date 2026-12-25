import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { getAdminUser } from '@/lib/supabase/auth';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { verifySignedUploadResponse } from '@/lib/media/service';
import { sanitizePlainText } from '@/lib/validators/cms';
import { logAdminAction } from '@/lib/audit';

const verifySchema = z.object({
  publicId: z.string().trim().min(1).max(300),
  version: z.union([z.number(), z.string()]),
  signature: z.string().trim().min(10).max(128),
  secureUrl: z.string().trim().url().startsWith('https://'),
  format: z.string().trim().max(20).default(''),
  width: z.number().int().min(0).default(0),
  height: z.number().int().min(0).default(0),
  bytes: z.number().int().min(0).default(0),
  hasAlpha: z.boolean().default(false),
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
  albumId: z.string().uuid().nullable().optional().default(null),
  programId: z.string().uuid().nullable().optional().default(null),
  mediaRole: z.enum(['cover', 'gallery']).optional().default('gallery'),
  campaignHeadingEn: z.string().max(200).optional().default(''),
  campaignHeadingHi: z.string().max(200).optional().default(''),
  altEn: z.string().trim().min(2).max(240),
  altHi: z.string().max(240).optional().default(''),
  captionEn: z.string().max(400).optional().default(''),
  captionHi: z.string().max(400).optional().default(''),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  status: z.enum(['draft', 'published']).default('draft'),
  consentConfirmed: z.literal(true),
  noPatientPhiConfirmed: z.literal(true),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Supabase is not configured.' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const isValidSig = verifySignedUploadResponse({
    publicId: d.publicId,
    version: d.version,
    signature: d.signature,
  });

  if (!isValidSig) {
    return NextResponse.json(
      { error: 'Cloudinary upload signature verification failed.' },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const cleanInitiative = sanitizePlainText(d.initiative);
  let cleanHeadingEn = sanitizePlainText(d.campaignHeadingEn);
  let cleanHeadingHi = sanitizePlainText(d.campaignHeadingHi);
  const cleanAltEn = sanitizePlainText(d.altEn);
  const cleanAltHi = sanitizePlainText(d.altHi);
  const cleanCaptionEn = sanitizePlainText(d.captionEn);
  const cleanCaptionHi = sanitizePlainText(d.captionHi);

  let linkedProgramSlug: string | null = null;
  if (d.programId) {
    const { data: prog } = await supabase
      .from('foundation_programs')
      .select('id, initiative_slug, title_en, title_hi')
      .eq('id', d.programId)
      .maybeSingle();

    if (prog) {
      linkedProgramSlug = prog.initiative_slug as string;
      if (!cleanHeadingEn) cleanHeadingEn = (prog.title_en as string) || '';
      if (!cleanHeadingHi) cleanHeadingHi = (prog.title_hi as string) || '';
    }
  }

  // Prevent duplicate records on retry if public_id was already saved
  const { data: existing } = await supabase
    .from('media_assets')
    .select('*')
    .eq('public_id', d.publicId)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ asset: existing }, { status: 200 });
  }

  const insertPayload: Record<string, unknown> = {
    provider: 'cloudinary',
    public_id: d.publicId,
    secure_url: d.secureUrl,
    format: sanitizePlainText(d.format),
    width: d.width,
    height: d.height,
    bytes: d.bytes,
    has_alpha: d.hasAlpha,
    initiative: cleanInitiative,
    entity_type: d.entityType,
    campaign_heading_en: cleanHeadingEn,
    campaign_heading_hi: cleanHeadingHi,
    alt_en: cleanAltEn,
    alt_hi: cleanAltHi,
    caption_en: cleanCaptionEn,
    caption_hi: cleanCaptionHi,
    sort_order: d.sortOrder,
    consent_confirmed: d.consentConfirmed,
    no_patient_phi_confirmed: d.noPatientPhiConfirmed,
    metadata_stripped: true,
    status: d.status,
    uploaded_by: admin.id,
  };

  if (d.albumId) {
    insertPayload.album_id = d.albumId;
  }

  let { data: asset, error: insertError } = await supabase
    .from('media_assets')
    .insert(insertPayload)
    .select('*')
    .single();

  // Graceful fallback if 008_media_album_id.sql has not yet been applied
  if (insertError && d.albumId && insertError.message.includes('album_id')) {
    delete insertPayload.album_id;
    const retry = await supabase
      .from('media_assets')
      .insert(insertPayload)
      .select('*')
      .single();
    asset = retry.data;
    insertError = retry.error;
  }

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  // Link to program_media when uploaded under a Foundation program
  if (d.programId && linkedProgramSlug) {
    if (d.mediaRole === 'cover') {
      await supabase
        .from('program_media')
        .update({ media_role: 'gallery' })
        .eq('program_id', d.programId)
        .eq('media_role', 'cover');
    }

    await supabase.from('program_media').insert({
      program_id: d.programId,
      media_asset_id: asset.id as string,
      media_role: d.mediaRole,
      sort_order: d.sortOrder,
    });
  }

  // Sync gallery uploads into gallery_items for backwards compatibility
  if (
    (d.entityType === 'gallery' || d.entityType === 'program' || d.entityType === 'campaign') &&
    cleanInitiative !== 'doctor_professional'
  ) {
    await supabase.from('gallery_items').insert({
      initiative: cleanInitiative,
      campaign_heading_en: cleanHeadingEn,
      campaign_heading_hi: cleanHeadingHi,
      image_url: d.secureUrl,
      alt_en: cleanAltEn,
      alt_hi: cleanAltHi,
      caption_en: cleanCaptionEn,
      caption_hi: cleanCaptionHi,
      sort_order: d.sortOrder,
      status: d.status,
    });
  }

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'upload',
    entityType: 'media_assets',
    entityId: asset.id as string,
    summary: `Verified & saved Cloudinary asset (${d.publicId}) for ${cleanInitiative}`,
  });

  revalidateTag('gallery');
  revalidateTag('programs');
  revalidatePath('/gallery');
  revalidatePath('/hi/gallery');
  revalidatePath('/admin/gallery');
  if (linkedProgramSlug) {
    revalidatePath(`/foundation/${linkedProgramSlug}`);
    revalidatePath(`/hi/foundation/${linkedProgramSlug}`);
  }

  return NextResponse.json({ asset }, { status: 201 });
}
