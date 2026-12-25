import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { getAdminUser } from '@/lib/supabase/auth';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { deleteRemoteMediaAsset } from '@/lib/media/service';
import { sanitizePlainText } from '@/lib/validators/cms';
import { logAdminAction } from '@/lib/audit';

function revalidateMediaDependents() {
  revalidateTag('gallery');
  revalidateTag('programs');
  revalidatePath('/gallery');
  revalidatePath('/hi/gallery');
  revalidatePath('/admin/gallery');
  revalidatePath('/foundation');
  revalidatePath('/hi/foundation');
}

export async function GET(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ assets: [], programs: [] }, { status: 200 });
  }

  const { searchParams } = new URL(request.url);
  const q = sanitizePlainText(searchParams.get('q') ?? '').toLowerCase();
  const initiative = sanitizePlainText(searchParams.get('initiative') ?? 'all');
  const archived = searchParams.get('archived') === 'true';

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from('media_assets')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  query = archived ? query.not('archived_at', 'is', null) : query.is('archived_at', null);

  if (initiative && initiative !== 'all') {
    query = query.eq('initiative', initiative);
  }

  const [{ data: assets }, { data: programLinks }, { data: programs }] = await Promise.all([
    query,
    supabase
      .from('program_media')
      .select('id, program_id, media_asset_id, media_role, sort_order'),
    supabase
      .from('foundation_programs')
      .select('id, initiative_slug, title_en, title_hi, program_date, location_en, publish_status')
      .is('archived_at', null)
      .order('program_date', { ascending: false }),
  ]);

  const programMap = new Map(
    (programs ?? []).map((p) => [p.id as string, p])
  );

  const linksByAsset = new Map<
    string,
    {
      id: string;
      program_id: string;
      media_role: 'cover' | 'gallery';
      sort_order: number;
      program_title_en?: string;
      program_title_hi?: string;
      initiative_slug?: string;
    }[]
  >();

  for (const row of programLinks ?? []) {
    const assetId = row.media_asset_id as string;
    const prog = programMap.get(row.program_id as string);
    const list = linksByAsset.get(assetId) ?? [];
    list.push({
      id: row.id as string,
      program_id: row.program_id as string,
      media_role: (row.media_role as 'cover' | 'gallery') || 'gallery',
      sort_order: Number(row.sort_order ?? 0),
      program_title_en: prog?.title_en as string | undefined,
      program_title_hi: prog?.title_hi as string | undefined,
      initiative_slug: prog?.initiative_slug as string | undefined,
    });
    linksByAsset.set(assetId, list);
  }

  const enriched = (assets ?? [])
    .map((a) => {
      const links = linksByAsset.get(a.id as string) ?? [];
      return {
        ...a,
        reference_count: links.length,
        program_links: links,
      };
    })
    .filter((a) => {
      if (!q) return true;
      return (
        String(a.alt_en ?? '').toLowerCase().includes(q) ||
        String(a.alt_hi ?? '').toLowerCase().includes(q) ||
        String(a.caption_en ?? '').toLowerCase().includes(q) ||
        String(a.campaign_heading_en ?? '').toLowerCase().includes(q) ||
        String(a.public_id ?? '').toLowerCase().includes(q) ||
        a.program_links.some((l: { program_title_en?: string }) =>
          String(l.program_title_en ?? '').toLowerCase().includes(q)
        )
      );
    });

  return NextResponse.json({ assets: enriched, programs: programs ?? [] }, { status: 200 });
}

const patchSchema = z.object({
  id: z.string().uuid().optional(),
  ids: z.array(z.string().uuid()).min(1).max(100).optional(),
  initiative: z.string().max(60).optional(),
  alt_en: z.string().max(240).optional(),
  alt_hi: z.string().max(240).optional(),
  caption_en: z.string().max(400).optional(),
  caption_hi: z.string().max(400).optional(),
  campaign_heading_en: z.string().max(200).optional(),
  campaign_heading_hi: z.string().max(200).optional(),
  sort_order: z.number().int().min(0).max(9999).optional(),
  status: z.enum(['draft', 'published']).optional(),
  archive: z.boolean().optional(),
  program_id: z.string().uuid().nullable().optional(),
  media_role: z.enum(['cover', 'gallery']).optional(),
  remove_from_program_id: z.string().uuid().optional(),
});

export async function PATCH(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 503 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success || (!parsed.data.id && !parsed.data.ids)) {
    return NextResponse.json({ error: 'Invalid update payload' }, { status: 400 });
  }

  const d = parsed.data;
  const targetIds = d.ids ?? (d.id ? [d.id] : []);
  const supabase = await createSupabaseServerClient();

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (d.initiative !== undefined) updates.initiative = sanitizePlainText(d.initiative);
  if (d.alt_en !== undefined) updates.alt_en = sanitizePlainText(d.alt_en);
  if (d.alt_hi !== undefined) updates.alt_hi = sanitizePlainText(d.alt_hi);
  if (d.caption_en !== undefined) updates.caption_en = sanitizePlainText(d.caption_en);
  if (d.caption_hi !== undefined) updates.caption_hi = sanitizePlainText(d.caption_hi);
  if (d.campaign_heading_en !== undefined) {
    updates.campaign_heading_en = sanitizePlainText(d.campaign_heading_en);
  }
  if (d.campaign_heading_hi !== undefined) {
    updates.campaign_heading_hi = sanitizePlainText(d.campaign_heading_hi);
  }
  if (d.sort_order !== undefined) updates.sort_order = d.sort_order;
  if (d.status !== undefined) updates.status = d.status;
  if (d.archive !== undefined) {
    updates.archived_at = d.archive ? new Date().toISOString() : null;
    if (d.archive) updates.status = 'draft';
  }

  // If assigning to a program and heading isn't explicitly set, sync program title
  let assignedProgramSlug: string | null = null;
  if (d.program_id) {
    const { data: prog } = await supabase
      .from('foundation_programs')
      .select('id, initiative_slug, title_en, title_hi')
      .eq('id', d.program_id)
      .maybeSingle();

    if (prog) {
      assignedProgramSlug = prog.initiative_slug as string;
      if (d.campaign_heading_en === undefined) {
        updates.campaign_heading_en = (prog.title_en as string) || '';
      }
      if (d.campaign_heading_hi === undefined) {
        updates.campaign_heading_hi = (prog.title_hi as string) || '';
      }
    }
  }

  const { data: updatedRows, error } = await supabase
    .from('media_assets')
    .update(updates)
    .in('id', targetIds)
    .select('*');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Handle removing from a specific program album without deleting the media asset
  if (d.remove_from_program_id) {
    await supabase
      .from('program_media')
      .delete()
      .eq('program_id', d.remove_from_program_id)
      .in('media_asset_id', targetIds);
  }

  // Handle assigning/re-assigning to a program album
  if (d.program_id === null) {
    await supabase
      .from('program_media')
      .delete()
      .in('media_asset_id', targetIds);
  } else if (d.program_id && assignedProgramSlug) {
    const role = d.media_role ?? 'gallery';
    if (role === 'cover' && targetIds.length === 1) {
      await supabase
        .from('program_media')
        .update({ media_role: 'gallery' })
        .eq('program_id', d.program_id)
        .eq('media_role', 'cover');
    }

    for (const assetId of targetIds) {
      // Remove previous link for this asset-program pair cleanly, then insert
      await supabase
        .from('program_media')
        .delete()
        .eq('program_id', d.program_id)
        .eq('media_asset_id', assetId);

      await supabase.from('program_media').insert({
        program_id: d.program_id,
        media_asset_id: assetId,
        media_role: targetIds.length === 1 ? role : 'gallery',
        sort_order: d.sort_order ?? 0,
      });
    }
  } else if (d.media_role === 'cover' && targetIds.length === 1) {
    // Promote an existing program link to cover
    const { data: existingLinks } = await supabase
      .from('program_media')
      .select('program_id')
      .eq('media_asset_id', targetIds[0]);

    for (const link of existingLinks ?? []) {
      await supabase
        .from('program_media')
        .update({ media_role: 'gallery' })
        .eq('program_id', link.program_id as string)
        .eq('media_role', 'cover');

      await supabase
        .from('program_media')
        .update({ media_role: 'cover' })
        .eq('program_id', link.program_id as string)
        .eq('media_asset_id', targetIds[0]);
    }
  }

  // Sync matching gallery_items rows by image_url
  for (const row of updatedRows ?? []) {
    if (!row?.secure_url) continue;
    const gallerySync: Record<string, unknown> = {};
    if (updates.initiative !== undefined) gallerySync.initiative = updates.initiative;
    if (updates.alt_en !== undefined) gallerySync.alt_en = updates.alt_en;
    if (updates.alt_hi !== undefined) gallerySync.alt_hi = updates.alt_hi;
    if (updates.caption_en !== undefined) gallerySync.caption_en = updates.caption_en;
    if (updates.caption_hi !== undefined) gallerySync.caption_hi = updates.caption_hi;
    if (updates.campaign_heading_en !== undefined) {
      gallerySync.campaign_heading_en = updates.campaign_heading_en;
    }
    if (updates.campaign_heading_hi !== undefined) {
      gallerySync.campaign_heading_hi = updates.campaign_heading_hi;
    }
    if (updates.sort_order !== undefined) gallerySync.sort_order = updates.sort_order;
    if (updates.status !== undefined) gallerySync.status = updates.status;

    if (Object.keys(gallerySync).length > 0) {
      await supabase
        .from('gallery_items')
        .update(gallerySync)
        .eq('image_url', row.secure_url as string);
    }
  }

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'update',
    entityType: 'media_assets',
    entityId: targetIds[0],
    summary:
      targetIds.length > 1
        ? `Bulk updated ${targetIds.length} media assets`
        : `Updated media asset ${targetIds[0]}`,
  });

  revalidateMediaDependents();
  if (assignedProgramSlug) {
    revalidatePath(`/foundation/${assignedProgramSlug}`);
    revalidatePath(`/hi/foundation/${assignedProgramSlug}`);
  }

  return NextResponse.json(
    { asset: updatedRows?.[0] ?? null, assets: updatedRows ?? [] },
    { status: 200 }
  );
}

export async function DELETE(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const id = sanitizePlainText(searchParams.get('id') ?? '');
  const rawIds = sanitizePlainText(searchParams.get('ids') ?? '');
  const force = searchParams.get('force') === 'true';

  const targetIds = rawIds
    ? rawIds
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : id
      ? [id]
      : [];

  if (targetIds.length === 0) {
    return NextResponse.json({ error: 'Missing asset id' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { data: assets } = await supabase
    .from('media_assets')
    .select('id, provider, public_id, secure_url')
    .in('id', targetIds);

  if (!assets || assets.length === 0) {
    return NextResponse.json({ error: 'Asset not found' }, { status: 404 });
  }

  const urls = assets.map((a) => a.secure_url as string).filter(Boolean);

  const [{ count: progRefCount }, { count: coverRefCount }] = await Promise.all([
    supabase
      .from('program_media')
      .select('id', { count: 'exact', head: true })
      .in('media_asset_id', targetIds),
    urls.length > 0
      ? supabase
          .from('foundation_programs')
          .select('id', { count: 'exact', head: true })
          .in('cover_image', urls)
      : Promise.resolve({ count: 0 }),
  ]);

  const totalRefs = (progRefCount ?? 0) + (coverRefCount ?? 0);

  if (totalRefs > 0 && !force) {
    return NextResponse.json(
      {
        error: `Referenced by ${totalRefs} program/cover record(s). Confirm force deletion to proceed.`,
        referenced: true,
        referenceCount: totalRefs,
      },
      { status: 409 }
    );
  }

  if (force && (progRefCount ?? 0) > 0) {
    await supabase.from('program_media').delete().in('media_asset_id', targetIds);
  }

  if (urls.length > 0) {
    await supabase.from('gallery_items').delete().in('image_url', urls);
  }

  // Only destroy Cloudinary asset if no other media_assets row shares the same public_id
  for (const asset of assets) {
    if (asset.public_id) {
      const { count: sharedCount } = await supabase
        .from('media_assets')
        .select('id', { count: 'exact', head: true })
        .eq('public_id', asset.public_id as string)
        .not('id', 'in', `(${targetIds.join(',')})`);

      if ((sharedCount ?? 0) === 0) {
        await deleteRemoteMediaAsset(
          (asset.provider as string) || 'cloudinary',
          asset.public_id as string
        ).catch(() => undefined);
      }
    }
  }

  const { error: delError } = await supabase
    .from('media_assets')
    .delete()
    .in('id', targetIds);

  if (delError) {
    return NextResponse.json({ error: delError.message }, { status: 500 });
  }

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'delete',
    entityType: 'media_assets',
    entityId: targetIds[0],
    summary:
      targetIds.length > 1
        ? `Deleted ${targetIds.length} media assets`
        : `Deleted media asset ${assets[0].public_id}`,
  });

  revalidateMediaDependents();

  return NextResponse.json({ ok: true }, { status: 200 });
}
