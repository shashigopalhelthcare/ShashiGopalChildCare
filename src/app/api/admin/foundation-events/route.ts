import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { getAdminUser } from '@/lib/supabase/auth';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { FOUNDATION_INITIATIVES, type FoundationSlug } from '@/lib/foundation-data';
import { classifyEventByDate } from '@/lib/event-classification';
import { sanitizePlainText } from '@/lib/validators/cms';
import { logAdminAction } from '@/lib/audit';

const PERMANENT_SLUGS = new Set<string>(FOUNDATION_INITIATIVES.map((i) => i.slug));

const eventPhotoSchema = z.object({
  mediaAssetId: z.string().uuid().optional(),
  src: z.string().url(),
  altEn: z.string().max(240).optional().default(''),
  altHi: z.string().max(240).optional().default(''),
});

const eventSchema = z.object({
  id: z.string().uuid().optional(),
  initiativeSlug: z.string().refine((s) => PERMANENT_SLUGS.has(s), {
    message: 'Invalid permanent foundation initiative.',
  }),
  titleEn: z.string().trim().min(2).max(200),
  titleHi: z.string().trim().max(200).optional().default(''),
  shortDescEn: z.string().trim().max(400).optional().default(''),
  shortDescHi: z.string().trim().max(400).optional().default(''),
  fullDescEn: z.string().trim().max(4000).optional().default(''),
  fullDescHi: z.string().trim().max(4000).optional().default(''),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date is required'),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal('')),
  timeEn: z.string().trim().max(120).optional().default(''),
  timeHi: z.string().trim().max(120).optional().default(''),
  locationEn: z.string().trim().max(200).optional().default(''),
  locationHi: z.string().trim().max(200).optional().default(''),
  publishStatus: z.enum(['draft', 'published']).default('published'),
  photos: z.array(eventPhotoSchema).max(40).optional().default([]),
});

function makeInternalSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const rand = Math.random().toString(36).slice(2, 7);
  return `${base || 'event'}-${rand}`;
}

function revalidateEventPaths(slug: string) {
  revalidateTag('programs');
  revalidateTag('gallery');
  revalidatePath(`/admin/foundation/${slug}`);
  revalidatePath('/admin/foundation');
  revalidatePath('/foundation');
  revalidatePath('/hi/foundation');
  revalidatePath(`/foundation/${slug}`);
  revalidatePath(`/hi/foundation/${slug}`);
  revalidatePath('/gallery');
  revalidatePath('/hi/gallery');
}

export async function POST(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.endDate && d.endDate < d.startDate) {
    return NextResponse.json(
      { error: 'End date cannot be earlier than start date.' },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const classification = classifyEventByDate(d.startDate, d.endDate || null);
  const autoProgramStatus = classification === 'past' ? 'completed' : 'upcoming';

  const cleanPhotos = d.photos.map((p) => ({
    mediaAssetId: p.mediaAssetId,
    src: p.src,
    altEn: sanitizePlainText(p.altEn || d.titleEn),
    altHi: sanitizePlainText(p.altHi || d.titleHi || ''),
  }));

  const coverUrl = cleanPhotos[0]?.src ?? '';

  // Look up permanent initiative UUID if 009 migration is applied
  const { data: initRow } = await supabase
    .from('foundation_initiatives')
    .select('id')
    .eq('slug', d.initiativeSlug)
    .maybeSingle();

  const payload: Record<string, unknown> = {
    initiative_slug: d.initiativeSlug as FoundationSlug,
    mission_2040_linked: d.initiativeSlug === 'mission-navdhara-2040',
    title_en: sanitizePlainText(d.titleEn),
    title_hi: sanitizePlainText(d.titleHi),
    short_desc_en: sanitizePlainText(d.shortDescEn),
    short_desc_hi: sanitizePlainText(d.shortDescHi),
    full_desc_en: sanitizePlainText(d.fullDescEn),
    full_desc_hi: sanitizePlainText(d.fullDescHi),
    program_date: d.startDate,
    end_date: d.endDate || null,
    time_label_en: sanitizePlainText(d.timeEn),
    time_label_hi: sanitizePlainText(d.timeHi),
    location_en: sanitizePlainText(d.locationEn),
    location_hi: sanitizePlainText(d.locationHi),
    cover_image_url: coverUrl,
    gallery_urls: cleanPhotos.map(({ src, altEn, altHi }) => ({ src, altEn, altHi })),
    program_status: autoProgramStatus,
    publish_status: d.publishStatus,
    updated_at: new Date().toISOString(),
  };

  if (initRow?.id) {
    payload.initiative_id = initRow.id;
  }

  let savedId = d.id;

  if (d.id) {
    let { error } = await supabase
      .from('foundation_programs')
      .update(payload)
      .eq('id', d.id)
      .eq('initiative_slug', d.initiativeSlug);

    if (error && error.message.includes('initiative_id')) {
      delete payload.initiative_id;
      const retry = await supabase
        .from('foundation_programs')
        .update(payload)
        .eq('id', d.id)
        .eq('initiative_slug', d.initiativeSlug);
      error = retry.error;
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } else {
    payload.slug = makeInternalSlug(d.titleEn);
    let { data: inserted, error } = await supabase
      .from('foundation_programs')
      .insert(payload)
      .select('id')
      .single();

    if (
      error &&
      (error.message.includes('initiative_id') || error.message.includes('slug'))
    ) {
      delete payload.initiative_id;
      delete payload.slug;
      const retry = await supabase
        .from('foundation_programs')
        .insert(payload)
        .select('id')
        .single();
      inserted = retry.data;
      error = retry.error;
    }

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message ?? 'Failed to create event.' },
        { status: 500 }
      );
    }
    savedId = inserted.id as string;
  }

  // Sync program_media links for uploaded media_assets
  if (savedId) {
    await supabase.from('program_media').delete().eq('program_id', savedId);
    const linkedAssets = cleanPhotos.filter((p) => Boolean(p.mediaAssetId));
    for (let i = 0; i < linkedAssets.length; i++) {
      const p = linkedAssets[i];
      await supabase.from('program_media').insert({
        program_id: savedId,
        media_asset_id: p.mediaAssetId!,
        media_role: i === 0 ? 'cover' : 'gallery',
        sort_order: i * 10,
      });
    }
  }

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: d.id ? 'update' : 'create',
    entityType: 'foundation_programs',
    entityId: savedId,
    summary: `${d.id ? 'Updated' : 'Created'} ${d.initiativeSlug} event: ${d.titleEn}`,
  });

  revalidateEventPaths(d.initiativeSlug);

  return NextResponse.json({ ok: true, id: savedId }, { status: d.id ? 200 : 201 });
}

const patchSchema = z.object({
  id: z.string().uuid(),
  initiativeSlug: z.string().refine((s) => PERMANENT_SLUGS.has(s)),
  publishStatus: z.enum(['draft', 'published']),
});

export async function PATCH(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const { id, initiativeSlug, publishStatus } = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('foundation_programs')
    .update({ publish_status: publishStatus, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('initiative_slug', initiativeSlug);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: publishStatus === 'published' ? 'publish' : 'update',
    entityType: 'foundation_programs',
    entityId: id,
    summary: `${publishStatus === 'published' ? 'Published' : 'Unpublished'} event ${id}`,
  });

  revalidateEventPaths(initiativeSlug);
  return NextResponse.json({ ok: true }, { status: 200 });
}

export async function DELETE(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const id = sanitizePlainText(searchParams.get('id') ?? '');
  const initiativeSlug = sanitizePlainText(searchParams.get('slug') ?? '');

  if (!id || !PERMANENT_SLUGS.has(initiativeSlug)) {
    return NextResponse.json({ error: 'Invalid delete request' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  await supabase.from('program_media').delete().eq('program_id', id);

  const { error } = await supabase
    .from('foundation_programs')
    .delete()
    .eq('id', id)
    .eq('initiative_slug', initiativeSlug);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'delete',
    entityType: 'foundation_programs',
    entityId: id,
    summary: `Deleted ${initiativeSlug} event ${id}`,
  });

  revalidateEventPaths(initiativeSlug);
  return NextResponse.json({ ok: true }, { status: 200 });
}
