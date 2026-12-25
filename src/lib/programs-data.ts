import type { FoundationSlug } from './foundation-data';
import {
  classifyEventByDate,
  isUpcomingOrOngoing,
  type DateClassification,
} from './event-classification';
import { createSupabaseServerClient, isSupabaseConfigured } from './supabase/server';

export type ProgramStatus = 'upcoming' | 'completed' | 'postponed' | 'cancelled';

export interface ProgramGalleryPhoto {
  src: string;
  altEn: string;
  altHi: string;
}

export interface FoundationProgram {
  id: string;
  initiativeSlug: FoundationSlug;
  relatedInitiatives: FoundationSlug[];
  mission2040Linked: boolean;
  titleEn: string;
  titleHi: string;
  shortDescEn: string;
  shortDescHi: string;
  fullDescEn: string;
  fullDescHi: string;
  dateIso: string;
  endDateIso?: string;
  dateLabelEn: string;
  dateLabelHi: string;
  timeLabelEn: string;
  timeLabelHi: string;
  venueEn: string;
  venueHi: string;
  locationEn: string;
  locationHi: string;
  directionsUrl?: string;
  status: ProgramStatus;
  dateClassification: DateClassification;
  coverImage: string;
  gallery: ProgramGalleryPhoto[];
  organizersEn: string[];
  organizersHi: string[];
  highlightsEn: string[];
  highlightsHi: string[];
  instructionsEn?: string[];
  instructionsHi?: string[];
  verifiedResultsEn?: string[];
  verifiedResultsHi?: string[];
  published: boolean;
  archivedAt?: string | null;
}

interface ProgramDbRow {
  id: string;
  initiative_slug: string;
  related_initiatives: string[] | null;
  mission_2040_linked: boolean | null;
  title_en: string;
  title_hi: string | null;
  short_desc_en: string | null;
  short_desc_hi: string | null;
  full_desc_en: string | null;
  full_desc_hi: string | null;
  program_date: string;
  end_date: string | null;
  time_label_en: string | null;
  time_label_hi: string | null;
  venue_en: string | null;
  venue_hi: string | null;
  location_en: string | null;
  location_hi: string | null;
  directions_url: string | null;
  cover_image_url: string | null;
  gallery_urls: ProgramGalleryPhoto[] | null;
  organizers_en: string[] | null;
  organizers_hi: string[] | null;
  highlights_en: string[] | null;
  highlights_hi: string[] | null;
  instructions_en: string[] | null;
  instructions_hi: string[] | null;
  verified_results_en: string[] | null;
  verified_results_hi: string[] | null;
  program_status: ProgramStatus;
  publish_status: 'draft' | 'published';
  archived_at: string | null;
}

const DEFAULT_COVERS: Partial<Record<FoundationSlug, string>> = {
  'blood-donation': '/images/foundation-blood.webp',
  'animal-welfare': '/images/foundation-animal.webp',
  'green-mission': '/images/foundation-community.webp',
  'health-camps': '/images/foundation-health-camp.webp',
  'cleanliness-drives': '/images/foundation-cleanliness.webp',
  'community-welfare': '/images/foundation-community-welfare.webp',
};

function formatDateLabel(iso: string, endIso: string | null, locale: 'en-IN' | 'hi-IN'): string {
  const start = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(start.getTime())) return iso;
  const fmt = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  if (endIso && endIso !== iso) {
    const end = new Date(`${endIso}T00:00:00`);
    if (!Number.isNaN(end.getTime())) {
      return `${fmt.format(start)} – ${fmt.format(end)}`;
    }
  }
  return fmt.format(start);
}

function mapDbRowToProgram(row: ProgramDbRow): FoundationProgram {
  const slug = row.initiative_slug as FoundationSlug;
  return {
    id: row.id,
    initiativeSlug: slug,
    relatedInitiatives: Array.isArray(row.related_initiatives)
      ? (row.related_initiatives as FoundationSlug[])
      : [],
    mission2040Linked: Boolean(row.mission_2040_linked),
    titleEn: row.title_en,
    titleHi: row.title_hi ?? '',
    shortDescEn: row.short_desc_en ?? '',
    shortDescHi: row.short_desc_hi ?? '',
    fullDescEn: row.full_desc_en ?? '',
    fullDescHi: row.full_desc_hi ?? '',
    dateIso: row.program_date,
    endDateIso: row.end_date ?? undefined,
    dateLabelEn: formatDateLabel(row.program_date, row.end_date, 'en-IN'),
    dateLabelHi: formatDateLabel(row.program_date, row.end_date, 'hi-IN'),
    timeLabelEn: row.time_label_en ?? '',
    timeLabelHi: row.time_label_hi ?? '',
    venueEn: row.venue_en ?? '',
    venueHi: row.venue_hi ?? '',
    locationEn: row.location_en ?? '',
    locationHi: row.location_hi ?? '',
    directionsUrl: row.directions_url || undefined,
    status: row.program_status,
    dateClassification: classifyEventByDate(row.program_date, row.end_date),
    coverImage:
      row.cover_image_url ||
      DEFAULT_COVERS[slug] ||
      '/images/foundation-community.webp',
    gallery: Array.isArray(row.gallery_urls) ? row.gallery_urls : [],
    organizersEn: Array.isArray(row.organizers_en) ? row.organizers_en : [],
    organizersHi: Array.isArray(row.organizers_hi) ? row.organizers_hi : [],
    highlightsEn: Array.isArray(row.highlights_en) ? row.highlights_en : [],
    highlightsHi: Array.isArray(row.highlights_hi) ? row.highlights_hi : [],
    instructionsEn: Array.isArray(row.instructions_en) ? row.instructions_en : [],
    instructionsHi: Array.isArray(row.instructions_hi) ? row.instructions_hi : [],
    verifiedResultsEn: Array.isArray(row.verified_results_en)
      ? row.verified_results_en
      : [],
    verifiedResultsHi: Array.isArray(row.verified_results_hi)
      ? row.verified_results_hi
      : [],
    published: row.publish_status === 'published',
    archivedAt: row.archived_at,
  };
}

/**
 * Fetches published, non-archived Foundation programs from Supabase.
 * Strictly zero-fabrication: returns [] when database is not configured or empty.
 */
export async function getPublishedProgramsByInitiative(
  initiativeSlug: FoundationSlug,
  previewProgramId?: string
): Promise<FoundationProgram[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('foundation_programs')
      .select('*')
      .eq('publish_status', 'published')
      .is('archived_at', null)
      .order('program_date', { ascending: true });

    const allPublished: FoundationProgram[] =
      !error && Array.isArray(data)
        ? (data as ProgramDbRow[]).map(mapDbRowToProgram)
        : [];

    const programs = allPublished.filter((p) => {
      if (initiativeSlug === 'mission-navdhara-2040') {
        return p.mission2040Linked || p.initiativeSlug === 'mission-navdhara-2040';
      }
      return (
        p.initiativeSlug === initiativeSlug ||
        p.relatedInitiatives.includes(initiativeSlug)
      );
    });

    // Allow authenticated admin preview of a specific draft program
    if (previewProgramId) {
      const { data: userData } = await supabase.auth.getUser();
      if (userData?.user) {
        const { data: previewRow } = await supabase
          .from('foundation_programs')
          .select('*')
          .eq('id', previewProgramId)
          .maybeSingle();

        if (previewRow && !programs.some((p) => p.id === previewRow.id)) {
          programs.push({
            ...mapDbRowToProgram(previewRow as ProgramDbRow),
            published: true,
          });
        }
      }
    }

    // Merge published centralized media_assets linked via program_media
    const programIds = programs.map((p) => p.id);
    if (programIds.length > 0) {
      const { data: linkRows } = await supabase
        .from('program_media')
        .select(
          'program_id, media_role, sort_order, media_assets!inner(id, secure_url, alt_en, alt_hi, caption_en, caption_hi, status, archived_at)'
        )
        .in('program_id', programIds)
        .order('sort_order', { ascending: true });

      if (Array.isArray(linkRows)) {
        const extraByProgram = new Map<
          string,
          { cover?: string; photos: ProgramGalleryPhoto[] }
        >();

        for (const row of linkRows) {
          const asset = row.media_assets as unknown as {
            secure_url?: string;
            alt_en?: string;
            alt_hi?: string;
            caption_en?: string;
            caption_hi?: string;
            status?: string;
            archived_at?: string | null;
          } | null;

          if (!asset || asset.status !== 'published' || asset.archived_at) continue;
          const url = String(asset.secure_url ?? '');
          if (!url) continue;

          const progId = row.program_id as string;
          const bucket = extraByProgram.get(progId) ?? { photos: [] };
          if (row.media_role === 'cover' && !bucket.cover) {
            bucket.cover = url;
          }
          bucket.photos.push({
            src: url,
            altEn: String(asset.caption_en || asset.alt_en || ''),
            altHi: String(asset.caption_hi || asset.alt_hi || ''),
          });
          extraByProgram.set(progId, bucket);
        }

        for (const prog of programs) {
          const extra = extraByProgram.get(prog.id);
          if (!extra) continue;
          if (!prog.coverImage && extra.cover) {
            prog.coverImage = extra.cover;
          }
          const seen = new Set(prog.gallery.map((g) => g.src));
          for (const photo of extra.photos) {
            if (!seen.has(photo.src)) {
              seen.add(photo.src);
              prog.gallery.push(photo);
            }
          }
        }
      }
    }

    return programs;
  } catch {
    return [];
  }
}

export async function getAllAdminPrograms(): Promise<FoundationProgram[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('foundation_programs')
      .select('*')
      .order('program_date', { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return (data as ProgramDbRow[]).map(mapDbRowToProgram);
  } catch {
    return [];
  }
}

export async function getAdminProgramsByInitiative(
  initiativeSlug: FoundationSlug
): Promise<FoundationProgram[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('foundation_programs')
      .select('*')
      .eq('initiative_slug', initiativeSlug)
      .is('archived_at', null)
      .order('program_date', { ascending: false });

    if (error || !Array.isArray(data)) return [];
    const programs = (data as ProgramDbRow[]).map(mapDbRowToProgram);

    const programIds = programs.map((p) => p.id);
    if (programIds.length > 0) {
      const { data: linkRows } = await supabase
        .from('program_media')
        .select(
          'program_id, media_role, sort_order, media_assets!inner(id, secure_url, alt_en, alt_hi, caption_en, caption_hi, archived_at)'
        )
        .in('program_id', programIds)
        .order('sort_order', { ascending: true });

      if (Array.isArray(linkRows)) {
        const extraByProgram = new Map<
          string,
          { cover?: string; photos: ProgramGalleryPhoto[] }
        >();

        for (const row of linkRows) {
          const asset = row.media_assets as unknown as {
            secure_url?: string;
            alt_en?: string;
            alt_hi?: string;
            caption_en?: string;
            caption_hi?: string;
            archived_at?: string | null;
          } | null;

          if (!asset || asset.archived_at) continue;
          const url = String(asset.secure_url ?? '');
          if (!url) continue;

          const progId = row.program_id as string;
          const bucket = extraByProgram.get(progId) ?? { photos: [] };
          if (row.media_role === 'cover' && !bucket.cover) {
            bucket.cover = url;
          }
          bucket.photos.push({
            src: url,
            altEn: String(asset.caption_en || asset.alt_en || ''),
            altHi: String(asset.caption_hi || asset.alt_hi || ''),
          });
          extraByProgram.set(progId, bucket);
        }

        for (const prog of programs) {
          const extra = extraByProgram.get(prog.id);
          if (!extra) continue;
          if (!prog.coverImage && extra.cover) {
            prog.coverImage = extra.cover;
          }
          const seen = new Set(prog.gallery.map((g) => g.src));
          for (const photo of extra.photos) {
            if (!seen.has(photo.src)) {
              seen.add(photo.src);
              prog.gallery.push(photo);
            }
          }
        }
      }
    }

    return programs;
  } catch {
    return [];
  }
}

export function partitionAndSortPrograms(
  programs: FoundationProgram[],
  initiativeSlug: FoundationSlug
): { upcoming: FoundationProgram[]; past: FoundationProgram[] } {
  const filtered = programs.filter((p) => {
    if (!p.published || p.archivedAt) return false;
    if (initiativeSlug === 'mission-navdhara-2040') {
      return p.mission2040Linked || p.initiativeSlug === 'mission-navdhara-2040';
    }
    return (
      p.initiativeSlug === initiativeSlug ||
      p.relatedInitiatives.includes(initiativeSlug)
    );
  });

  const upcoming = filtered
    .filter(
      (p) =>
        p.status !== 'completed' &&
        p.status !== 'cancelled' &&
        isUpcomingOrOngoing(p.dateClassification)
    )
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso));

  const past = filtered
    .filter(
      (p) =>
        p.status === 'completed' ||
        p.status === 'cancelled' ||
        !isUpcomingOrOngoing(p.dateClassification)
    )
    .sort((a, b) => b.dateIso.localeCompare(a.dateIso));

  return { upcoming, past };
}
