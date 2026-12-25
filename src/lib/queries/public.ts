import { unstable_cache } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { isSupabaseConfigured } from '@/lib/supabase/server';
import {
  FOUNDATION_INITIATIVES,
  type FoundationInitiativeMeta,
  type FoundationSlug,
} from '@/lib/foundation-data';

function getAnonClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export const getPublishedArticles = unstable_cache(
  async () => {
    if (!isSupabaseConfigured()) return [];
    const supabase = getAnonClient();
    const { data } = await supabase
      .from('articles')
      .select('id, slug, category, title_en, title_hi, excerpt_en, excerpt_hi, body_en, body_hi, published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false });
    return data ?? [];
  },
  ['published-articles'],
  { tags: ['articles'] }
);

export const getPublishedAnnouncements = unstable_cache(
  async () => {
    if (!isSupabaseConfigured()) return [];
    const supabase = getAnonClient();
    const { data } = await supabase
      .from('announcements')
      .select('id, initiative, title_en, title_hi, body_en, body_hi, is_pinned, published_at')
      .eq('status', 'published')
      .order('is_pinned', { ascending: false })
      .order('published_at', { ascending: false });
    return data ?? [];
  },
  ['published-announcements'],
  { tags: ['announcements'] }
);

export interface PublicGalleryRow {
  id: string;
  album_id?: string;
  initiative: string;
  image_url: string;
  width: number;
  height: number;
  has_alpha: boolean;
  alt_en: string;
  alt_hi: string;
  caption_en: string;
  caption_hi: string;
  campaign_heading_en: string;
  campaign_heading_hi: string;
  sort_order: number;
  program_id?: string;
  program_title_en?: string;
  program_title_hi?: string;
  program_date?: string;
  program_location_en?: string;
  program_location_hi?: string;
  media_role?: 'cover' | 'gallery';
}

export const getPublishedGallery = unstable_cache(
  async (): Promise<PublicGalleryRow[]> => {
    if (!isSupabaseConfigured()) return [];
    const supabase = getAnonClient();

    const [{ data: mediaRows }, { data: programLinks }, { data: programs }, { data: legacyRows }] =
      await Promise.all([
        supabase
          .from('media_assets')
          .select('*')
          .eq('status', 'published')
          .is('archived_at', null)
          .in('entity_type', ['gallery', 'program', 'campaign', 'general'])
          .neq('initiative', 'doctor_professional')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false }),
        supabase
          .from('program_media')
          .select('program_id, media_asset_id, media_role, sort_order')
          .order('sort_order', { ascending: true }),
        supabase
          .from('foundation_programs')
          .select(
            'id, initiative_slug, title_en, title_hi, program_date, location_en, location_hi'
          )
          .eq('publish_status', 'published')
          .is('archived_at', null),
        supabase
          .from('gallery_items')
          .select(
            'id, initiative, campaign_heading_en, campaign_heading_hi, image_url, caption_en, caption_hi, alt_en, alt_hi, sort_order'
          )
          .eq('status', 'published')
          .neq('initiative', 'doctor_professional')
          .order('sort_order', { ascending: true }),
      ]);

    const programMap = new Map(
      (programs ?? []).map((p) => [p.id as string, p])
    );

    const linkByAsset = new Map<
      string,
      { program_id: string; media_role: 'cover' | 'gallery'; sort_order: number }
    >();
    for (const link of programLinks ?? []) {
      const assetId = link.media_asset_id as string;
      const progId = link.program_id as string;
      if (!programMap.has(progId)) continue;
      if (!linkByAsset.has(assetId)) {
        linkByAsset.set(assetId, {
          program_id: progId,
          media_role: (link.media_role as 'cover' | 'gallery') || 'gallery',
          sort_order: Number(link.sort_order ?? 0),
        });
      }
    }

    const seenUrls = new Set<string>();
    const results: PublicGalleryRow[] = [];

    for (const m of mediaRows ?? []) {
      const url = String(m.secure_url ?? '');
      if (!url || seenUrls.has(url)) continue;
      seenUrls.add(url);

      const link = linkByAsset.get(m.id as string);
      const prog = link ? programMap.get(link.program_id) : undefined;

      results.push({
        id: m.id as string,
        album_id: m.album_id ? String(m.album_id) : undefined,
        initiative: String(m.initiative ?? 'general'),
        image_url: url,
        width: Number(m.width ?? 0),
        height: Number(m.height ?? 0),
        has_alpha: Boolean(m.has_alpha),
        alt_en: String(m.alt_en ?? ''),
        alt_hi: String(m.alt_hi ?? ''),
        caption_en: String(m.caption_en ?? ''),
        caption_hi: String(m.caption_hi ?? ''),
        campaign_heading_en: String(m.campaign_heading_en ?? ''),
        campaign_heading_hi: String(m.campaign_heading_hi ?? ''),
        sort_order: link ? link.sort_order : Number(m.sort_order ?? 0),
        program_id: prog ? (prog.id as string) : undefined,
        program_title_en: prog ? String(prog.title_en ?? '') : undefined,
        program_title_hi: prog ? String(prog.title_hi ?? '') : undefined,
        program_date: prog ? String(prog.program_date ?? '') : undefined,
        program_location_en: prog ? String(prog.location_en ?? '') : undefined,
        program_location_hi: prog ? String(prog.location_hi ?? '') : undefined,
        media_role: link?.media_role,
      });
    }

    // Include legacy gallery_items rows that don't have a matching media_assets entry
    for (const g of legacyRows ?? []) {
      const url = String(g.image_url ?? '');
      if (!url || seenUrls.has(url)) continue;
      seenUrls.add(url);

      results.push({
        id: g.id as string,
        initiative: String(g.initiative ?? 'general'),
        image_url: url,
        width: 0,
        height: 0,
        has_alpha: false,
        alt_en: String(g.alt_en ?? ''),
        alt_hi: String(g.alt_hi ?? ''),
        caption_en: String(g.caption_en ?? ''),
        caption_hi: String(g.caption_hi ?? ''),
        campaign_heading_en: String(g.campaign_heading_en ?? ''),
        campaign_heading_hi: String(g.campaign_heading_hi ?? ''),
        sort_order: Number(g.sort_order ?? 0),
      });
    }

    return results;
  },
  ['published-gallery'],
  { tags: ['gallery'] }
);

export const getPublishedFoundationInitiatives = unstable_cache(
  async (): Promise<FoundationInitiativeMeta[]> => {
    if (!isSupabaseConfigured()) return FOUNDATION_INITIATIVES;
    try {
      const supabase = getAnonClient();
      const { data, error } = await supabase
        .from('foundation_initiatives')
        .select('slug, title_en, title_hi, summary_en, summary_hi, body_en, body_hi')
        .eq('status', 'published')
        .order('sort_order', { ascending: true });

      if (error || !Array.isArray(data) || data.length === 0) {
        return FOUNDATION_INITIATIVES;
      }

      const bySlug = new Map(data.map((r) => [r.slug as string, r]));
      return FOUNDATION_INITIATIVES.map((base) => {
        const row = bySlug.get(base.slug);
        if (!row) return base;
        return {
          ...base,
          titleEn: (row.title_en as string) || base.titleEn,
          titleHi: (row.title_hi as string) || base.titleHi,
          summaryEn: (row.summary_en as string) || base.summaryEn,
          summaryHi: (row.summary_hi as string) || base.summaryHi,
          bodyEn: (row.body_en as string) || base.bodyEn,
          bodyHi: (row.body_hi as string) || base.bodyHi,
        };
      });
    } catch {
      return FOUNDATION_INITIATIVES;
    }
  },
  ['published-foundation-initiatives'],
  { tags: ['foundation'] }
);

export async function getPublishedFoundationInitiativeBySlug(
  slug: string
): Promise<FoundationInitiativeMeta | undefined> {
  const all = await getPublishedFoundationInitiatives();
  return all.find((item) => item.slug === (slug as FoundationSlug));
}
