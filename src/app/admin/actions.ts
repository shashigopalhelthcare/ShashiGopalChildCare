'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin, requireSuperAdmin } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { logAdminAction } from '@/lib/audit';
import {
  academicActivitySchema,
  announcementSchema,
  articleSchema,
  eventCampaignSchema,
  foundationProgramSchema,
  programGalleryItemSchema,
  publicationSchema,
  qualificationSchema,
  sanitizePlainText,
} from '@/lib/validators/cms';

function revalidatePublicSite() {
  revalidateTag('articles');
  revalidateTag('announcements');
  revalidateTag('gallery');
  revalidateTag('foundation');
  revalidatePath('/', 'layout');
}

export async function signOutAdmin() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}

export async function saveSiteSettingAction(formData: FormData) {
  const admin = await requireAdmin();
  const key = sanitizePlainText(String(formData.get('key') ?? ''));
  const allowedKeys = [
    'hospital_info',
    'doctor_profile',
    'checkup_program',
    'appearance',
    'seo',
    'donation_coming_soon',
  ];
  if (!allowedKeys.includes(key)) throw new Error('Invalid settings key');

  const valueEn = JSON.parse(String(formData.get('value_en') ?? '{}'));
  const valueHi = JSON.parse(String(formData.get('value_hi') ?? '{}'));

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('site_settings').upsert({
    key,
    value_en: valueEn,
    value_hi: valueHi,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'update',
    entityType: 'site_settings',
    entityId: key,
    summary: `Updated site_settings key: ${key}`,
  });

  revalidatePublicSite();
  revalidatePath('/admin/site-settings');
}

export async function saveQualificationAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = qualificationSchema.parse({
    id: formData.get('id') || undefined,
    entry_type: formData.get('entry_type'),
    title_en: formData.get('title_en'),
    title_hi: formData.get('title_hi'),
    institution_en: formData.get('institution_en'),
    institution_hi: formData.get('institution_hi'),
    period_label: formData.get('period_label'),
    description_en: formData.get('description_en'),
    description_hi: formData.get('description_hi'),
    sort_order: formData.get('sort_order') || 0,
    status: formData.get('status') || 'draft',
  });

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('doctor_qualifications').upsert(parsed);
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: parsed.status === 'published' ? 'publish' : 'update',
    entityType: 'doctor_qualifications',
    summary: `Saved qualification: ${parsed.title_en}`,
  });

  revalidatePublicSite();
  revalidatePath('/admin/doctor-profile');
}

export async function savePublicationAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = publicationSchema.parse({
    id: formData.get('id') || undefined,
    title_en: formData.get('title_en'),
    title_hi: formData.get('title_hi'),
    authors: formData.get('authors'),
    journal_name: formData.get('journal_name'),
    publication_date: formData.get('publication_date'),
    abstract_en: formData.get('abstract_en'),
    abstract_hi: formData.get('abstract_hi'),
    doi: formData.get('doi'),
    external_url: formData.get('external_url'),
    sort_order: formData.get('sort_order') || 0,
    status: formData.get('status') || 'draft',
  });

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('research_publications').upsert({
    ...parsed,
    publication_date: parsed.publication_date || null,
  });
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: parsed.status === 'published' ? 'publish' : 'update',
    entityType: 'research_publications',
    summary: `Saved publication: ${parsed.title_en}`,
  });

  revalidatePublicSite();
  revalidatePath('/admin/doctor-profile');
}

export async function saveAcademicActivityAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = academicActivitySchema.parse({
    id: formData.get('id') || undefined,
    activity_type: formData.get('activity_type'),
    title_en: formData.get('title_en'),
    title_hi: formData.get('title_hi'),
    audience_en: formData.get('audience_en'),
    audience_hi: formData.get('audience_hi'),
    description_en: formData.get('description_en'),
    description_hi: formData.get('description_hi'),
    period_or_date: formData.get('period_or_date'),
    sort_order: formData.get('sort_order') || 0,
    status: formData.get('status') || 'draft',
  });

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('academic_activities').upsert(parsed);
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'update',
    entityType: 'academic_activities',
    summary: `Saved academic activity: ${parsed.title_en}`,
  });

  revalidatePublicSite();
  revalidatePath('/admin/doctor-profile');
}

export async function saveArticleAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = articleSchema.parse({
    id: formData.get('id') || undefined,
    slug: formData.get('slug'),
    category: formData.get('category'),
    title_en: formData.get('title_en'),
    title_hi: formData.get('title_hi'),
    excerpt_en: formData.get('excerpt_en'),
    excerpt_hi: formData.get('excerpt_hi'),
    body_en: formData.get('body_en'),
    body_hi: formData.get('body_hi'),
    status: formData.get('status') || 'draft',
  });

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('articles').upsert({
    ...parsed,
    published_at: parsed.status === 'published' ? new Date().toISOString() : null,
  });
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: parsed.status === 'published' ? 'publish' : 'update',
    entityType: 'articles',
    summary: `Saved article: ${parsed.title_en}`,
  });

  revalidatePublicSite();
  revalidatePath('/admin/content');
}

export async function saveAnnouncementAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = announcementSchema.parse({
    id: formData.get('id') || undefined,
    initiative: formData.get('initiative'),
    title_en: formData.get('title_en'),
    title_hi: formData.get('title_hi'),
    body_en: formData.get('body_en'),
    body_hi: formData.get('body_hi'),
    is_pinned: formData.get('is_pinned') === 'on',
    status: formData.get('status') || 'draft',
  });

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('announcements').upsert({
    ...parsed,
    published_at: parsed.status === 'published' ? new Date().toISOString() : null,
  });
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: parsed.status === 'published' ? 'publish' : 'update',
    entityType: 'announcements',
    summary: `Saved announcement: ${parsed.title_en}`,
  });

  revalidatePublicSite();
  revalidatePath('/admin/content');
}

export async function saveEventCampaignAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = eventCampaignSchema.parse({
    id: formData.get('id') || undefined,
    initiative: formData.get('initiative'),
    slug: formData.get('slug'),
    type: formData.get('type'),
    phase: formData.get('phase'),
    title_en: formData.get('title_en'),
    title_hi: formData.get('title_hi'),
    summary_en: formData.get('summary_en'),
    summary_hi: formData.get('summary_hi'),
    location_en: formData.get('location_en'),
    location_hi: formData.get('location_hi'),
    event_date: formData.get('event_date'),
    status: formData.get('status') || 'draft',
  });

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('events_campaigns').upsert({
    ...parsed,
    event_date: parsed.event_date || null,
  });
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: parsed.status === 'published' ? 'publish' : 'update',
    entityType: 'events_campaigns',
    summary: `Saved event/campaign: ${parsed.title_en}`,
  });

  revalidatePublicSite();
  revalidatePath('/admin/content');
}

export async function saveFoundationInitiativeAction() {
  await requireAdmin();
  throw new Error(
    'Navdhara Foundation initiatives are permanent and cannot be created, renamed, or reordered.'
  );
}

export async function deleteEntityAction(formData: FormData) {
  const admin = await requireAdmin();
  const table = sanitizePlainText(String(formData.get('table') ?? ''));
  const id = sanitizePlainText(String(formData.get('id') ?? ''));
  const allowedTables = [
    'doctor_qualifications',
    'research_publications',
    'academic_activities',
    'articles',
    'announcements',
    'events_campaigns',
    'gallery_items',
  ];

  if (!allowedTables.includes(table) || !id) {
    throw new Error('Invalid delete request');
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'delete',
    entityType: table,
    entityId: id,
    summary: `Deleted ${table} record ${id}`,
  });

  revalidatePublicSite();
  revalidatePath('/admin');
}

export async function uploadMediaAction(formData: FormData) {
  const admin = await requireAdmin();
  const file = formData.get('file');
  const initiative = sanitizePlainText(String(formData.get('initiative') ?? 'childcare'));
  const campaignHeadingEn = sanitizePlainText(
    String(formData.get('campaign_heading_en') ?? '')
  );
  const campaignHeadingHi = sanitizePlainText(
    String(formData.get('campaign_heading_hi') ?? '')
  );
  const altEn = sanitizePlainText(String(formData.get('alt_en') ?? ''));
  const altHi = sanitizePlainText(String(formData.get('alt_hi') ?? ''));
  const captionEn = sanitizePlainText(String(formData.get('caption_en') ?? ''));
  const captionHi = sanitizePlainText(String(formData.get('caption_hi') ?? ''));
  const sortOrder = Number.parseInt(String(formData.get('sort_order') ?? '0'), 10) || 0;
  const status = formData.get('status') === 'published' ? 'published' : 'draft';

  const allowedInitiatives = new Set([
    'childcare',
    'doctor_professional',
    'akshya_patra',
    'mission_2040',
    'blood_donation',
    'animal_welfare',
    'green_mission',
    'health_camps',
    'cleanliness_drives',
    'community_welfare',
  ]);
  if (!allowedInitiatives.has(initiative)) {
    throw new Error('Invalid initiative category.');
  }

  if (!(file instanceof File) || file.size === 0) {
    throw new Error('Image file is required.');
  }
  const allowedMime = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedMime.includes(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are permitted.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('File must be 5 MB or smaller.');
  }
  if (!altEn) {
    throw new Error('English alt text is required for accessibility.');
  }

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${initiative}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const supabase = await createSupabaseServerClient();
  const { error: uploadError } = await supabase.storage
    .from('media')
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) throw new Error(uploadError.message);

  const { data: publicUrlData } = supabase.storage.from('media').getPublicUrl(path);

  const { error: insertError } = await supabase.from('gallery_items').insert({
    initiative,
    campaign_heading_en: campaignHeadingEn,
    campaign_heading_hi: campaignHeadingHi,
    image_url: publicUrlData.publicUrl,
    alt_en: altEn,
    alt_hi: altHi,
    caption_en: captionEn,
    caption_hi: captionHi,
    sort_order: sortOrder,
    status,
  });

  if (insertError) throw new Error(insertError.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'upload',
    entityType: 'gallery_items',
    summary: `Uploaded media for ${initiative} (${campaignHeadingEn || 'General'}): ${altEn}`,
  });

  revalidatePublicSite();
  revalidatePath('/admin/gallery');
}

export async function toggleGalleryStatusAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = sanitizePlainText(String(formData.get('id') ?? ''));
  const nextStatus = formData.get('next_status') === 'published' ? 'published' : 'draft';
  if (!id) throw new Error('Missing gallery item ID.');

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('gallery_items')
    .update({ status: nextStatus })
    .eq('id', id);
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'update',
    entityType: 'gallery_items',
    entityId: id,
    summary: `Set gallery item ${id} status=${nextStatus}`,
  });

  revalidatePublicSite();
  revalidatePath('/admin/gallery');
}

export async function updateInquiryStatusAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = sanitizePlainText(String(formData.get('id') ?? ''));
  const status = sanitizePlainText(String(formData.get('status') ?? ''));
  if (!['new', 'reviewed', 'archived'].includes(status) || !id) {
    throw new Error('Invalid inquiry update');
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('inquiries').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'update',
    entityType: 'inquiries',
    entityId: id,
    summary: `Marked inquiry ${id} as ${status}`,
  });

  revalidatePath('/admin/volunteers');
  revalidatePath('/admin/enquiries');
  revalidatePath('/admin');
}

export async function updateUserRoleAction(formData: FormData) {
  const admin = await requireSuperAdmin();
  const userId = sanitizePlainText(String(formData.get('user_id') ?? ''));
  const role = sanitizePlainText(String(formData.get('role') ?? ''));
  const isActive = formData.get('is_active') === 'on';

  if (!['admin', 'editor'].includes(role) || !userId) {
    throw new Error('Invalid role update');
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('profiles')
    .update({ role, is_active: isActive, updated_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'role_change',
    entityType: 'profiles',
    entityId: userId,
    summary: `Updated user ${userId} role=${role}, active=${isActive}`,
  });

  revalidatePath('/admin/users');
}

function splitListInput(raw: string): string[] {
  return raw
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function revalidateProgramPages(initiativeSlug: string) {
  revalidatePublicSite();
  revalidatePath(`/foundation/${initiativeSlug}`, 'page');
  revalidatePath(`/hi/foundation/${initiativeSlug}`, 'page');
  revalidatePath('/foundation/mission-navdhara-2040', 'page');
  revalidatePath('/hi/foundation/mission-navdhara-2040', 'page');
  revalidatePath('/admin/foundation');
}

export async function saveFoundationProgramAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = foundationProgramSchema.parse({
    id: formData.get('id') ? String(formData.get('id')) : undefined,
    initiative_slug: String(formData.get('initiative_slug') ?? 'blood-donation'),
    related_initiatives_json: String(formData.get('related_initiatives_json') ?? '[]'),
    mission_2040_linked: formData.get('mission_2040_linked') === 'on',
    title_en: String(formData.get('title_en') ?? ''),
    title_hi: String(formData.get('title_hi') ?? ''),
    short_desc_en: String(formData.get('short_desc_en') ?? ''),
    short_desc_hi: String(formData.get('short_desc_hi') ?? ''),
    full_desc_en: String(formData.get('full_desc_en') ?? ''),
    full_desc_hi: String(formData.get('full_desc_hi') ?? ''),
    program_date: String(formData.get('program_date') ?? ''),
    end_date: String(formData.get('end_date') ?? ''),
    time_label_en: String(formData.get('time_label_en') ?? ''),
    time_label_hi: String(formData.get('time_label_hi') ?? ''),
    venue_en: String(formData.get('venue_en') ?? ''),
    venue_hi: String(formData.get('venue_hi') ?? ''),
    location_en: String(formData.get('location_en') ?? ''),
    location_hi: String(formData.get('location_hi') ?? ''),
    directions_url: String(formData.get('directions_url') ?? ''),
    cover_image_url: String(formData.get('cover_image_url') ?? ''),
    gallery_json: String(formData.get('gallery_json') ?? '[]'),
    organizers_en: String(formData.get('organizers_en') ?? ''),
    organizers_hi: String(formData.get('organizers_hi') ?? ''),
    highlights_en: String(formData.get('highlights_en') ?? ''),
    highlights_hi: String(formData.get('highlights_hi') ?? ''),
    instructions_en: String(formData.get('instructions_en') ?? ''),
    instructions_hi: String(formData.get('instructions_hi') ?? ''),
    verified_results_en: String(formData.get('verified_results_en') ?? ''),
    verified_results_hi: String(formData.get('verified_results_hi') ?? ''),
    program_status: String(formData.get('program_status') ?? 'upcoming'),
    publish_status: String(formData.get('publish_status') ?? 'draft'),
  });

  if (
    parsed.program_status === 'completed' &&
    formData.get('confirm_completed') !== 'on'
  ) {
    throw new Error(
      'Confirmation checkbox is required before marking a program as completed.'
    );
  }

  let parsedGallery: Array<{ src: string; altEn: string; altHi: string }> = [];
  try {
    const rawArr: unknown = JSON.parse(parsed.gallery_json || '[]');
    if (Array.isArray(rawArr)) {
      parsedGallery = rawArr
        .map((item) => programGalleryItemSchema.safeParse(item))
        .filter((res) => res.success)
        .map((res) => res.data);
    }
  } catch {
    parsedGallery = [];
  }

  let relatedInitiatives: string[] = [];
  try {
    const rawRel: unknown = JSON.parse(parsed.related_initiatives_json || '[]');
    if (Array.isArray(rawRel)) {
      relatedInitiatives = rawRel
        .filter((s): s is string => typeof s === 'string' && s !== parsed.initiative_slug);
    }
  } catch {
    relatedInitiatives = [];
  }

  const supabase = await createSupabaseServerClient();
  const payload = {
    initiative_slug: parsed.initiative_slug,
    related_initiatives: relatedInitiatives,
    mission_2040_linked: parsed.mission_2040_linked,
    title_en: parsed.title_en,
    title_hi: parsed.title_hi,
    short_desc_en: parsed.short_desc_en,
    short_desc_hi: parsed.short_desc_hi,
    full_desc_en: parsed.full_desc_en,
    full_desc_hi: parsed.full_desc_hi,
    program_date: parsed.program_date,
    end_date: parsed.end_date || null,
    time_label_en: parsed.time_label_en,
    time_label_hi: parsed.time_label_hi,
    venue_en: parsed.venue_en,
    venue_hi: parsed.venue_hi,
    location_en: parsed.location_en,
    location_hi: parsed.location_hi,
    directions_url: parsed.directions_url,
    cover_image_url: parsed.cover_image_url,
    gallery_urls: parsedGallery,
    organizers_en: splitListInput(parsed.organizers_en),
    organizers_hi: splitListInput(parsed.organizers_hi),
    highlights_en: splitListInput(parsed.highlights_en),
    highlights_hi: splitListInput(parsed.highlights_hi),
    instructions_en: splitListInput(parsed.instructions_en),
    instructions_hi: splitListInput(parsed.instructions_hi),
    verified_results_en: splitListInput(parsed.verified_results_en),
    verified_results_hi: splitListInput(parsed.verified_results_hi),
    program_status: parsed.program_status,
    publish_status: parsed.publish_status,
    updated_at: new Date().toISOString(),
  };

  if (parsed.id) {
    const { error } = await supabase
      .from('foundation_programs')
      .update(payload)
      .eq('id', parsed.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('foundation_programs').insert(payload);
    if (error) throw new Error(error.message);
  }

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: parsed.id ? 'update' : 'create',
    entityType: 'foundation_programs',
    summary: `Saved ${parsed.initiative_slug} program: ${parsed.title_en} (${parsed.program_status}/${parsed.publish_status})`,
  });

  revalidateProgramPages(parsed.initiative_slug);
}

export async function toggleProgramPublishAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = sanitizePlainText(String(formData.get('id') ?? ''));
  const slug = sanitizePlainText(String(formData.get('initiative_slug') ?? 'blood-donation'));
  const nextStatus = sanitizePlainText(String(formData.get('next_status') ?? 'draft'));
  if (!id || !['draft', 'published'].includes(nextStatus)) {
    throw new Error('Invalid publish toggle request.');
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('foundation_programs')
    .update({ publish_status: nextStatus, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'update',
    entityType: 'foundation_programs',
    entityId: id,
    summary: `Set program ${id} publish_status=${nextStatus}`,
  });

  revalidateProgramPages(slug);
}

export async function archiveProgramAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = sanitizePlainText(String(formData.get('id') ?? ''));
  const slug = sanitizePlainText(String(formData.get('initiative_slug') ?? 'blood-donation'));
  if (!id) throw new Error('Missing program ID.');

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('foundation_programs')
    .update({
      archived_at: new Date().toISOString(),
      publish_status: 'draft',
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'update',
    entityType: 'foundation_programs',
    entityId: id,
    summary: `Archived (soft-deleted) program ${id}`,
  });

  revalidateProgramPages(slug);
}

export async function restoreProgramAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = sanitizePlainText(String(formData.get('id') ?? ''));
  const slug = sanitizePlainText(String(formData.get('initiative_slug') ?? 'blood-donation'));
  if (!id) throw new Error('Missing program ID.');

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('foundation_programs')
    .update({ archived_at: null, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'update',
    entityType: 'foundation_programs',
    entityId: id,
    summary: `Restored archived program ${id}`,
  });

  revalidateProgramPages(slug);
}

export async function deleteProgramPermanentlyAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = sanitizePlainText(String(formData.get('id') ?? ''));
  const slug = sanitizePlainText(String(formData.get('initiative_slug') ?? 'blood-donation'));
  const confirmed = formData.get('confirm_delete') === 'on';
  if (!id || !confirmed) {
    throw new Error('Explicit confirmation is required for permanent deletion.');
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('foundation_programs')
    .delete()
    .eq('id', id);
  if (error) throw new Error(error.message);

  await logAdminAction({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'delete',
    entityType: 'foundation_programs',
    entityId: id,
    summary: `Permanently deleted program ${id}`,
  });

  revalidateProgramPages(slug);
}
