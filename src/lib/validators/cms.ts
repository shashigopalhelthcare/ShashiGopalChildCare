import { z } from 'zod';

/** Strip HTML/script tags from plain-text CMS inputs to prevent arbitrary HTML injection */
export function sanitizePlainText(input: string): string {
  return input.replace(/<[^>]*>?/gm, '').trim();
}

const safeText = (min = 1, max = 5000) =>
  z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(min).max(max));

const optionalSafeText = (max = 5000) =>
  z
    .string()
    .optional()
    .default('')
    .transform((v) => sanitizePlainText(v))
    .pipe(z.string().max(max));

export const statusEnum = z.enum(['draft', 'published']);

export const inquirySchema = z.object({
  initiative: z.enum([
    'general',
    'akshya_patra',
    'mission_2040',
    'blood_donation',
    'animal_welfare',
    'green_mission',
    'health_camps',
    'cleanliness_drives',
    'community_welfare',
  ]),
  name: safeText(2, 120),
  phone: z.string().trim().min(7).max(20),
  email: z.string().trim().email().optional().or(z.literal('')),
  message: safeText(5, 2000),
  honeypot: z.string().max(0).optional().default(''),
});

export const programStatusEnum = z.enum([
  'upcoming',
  'completed',
  'postponed',
  'cancelled',
]);

export const programGalleryItemSchema = z.object({
  src: z.string().trim().min(1).max(600),
  altEn: optionalSafeText(240),
  altHi: optionalSafeText(240),
});

export const foundationProgramSchema = z.object({
  id: z.string().uuid().optional().or(z.literal('')),
  initiative_slug: z.enum([
    'blood-donation',
    'animal-welfare',
    'green-mission',
    'health-camps',
    'cleanliness-drives',
    'community-welfare',
  ]),
  related_initiatives_json: z.string().optional().default('[]'),
  mission_2040_linked: z.boolean().optional().default(false),
  title_en: safeText(3, 240),
  title_hi: optionalSafeText(240),
  short_desc_en: optionalSafeText(500),
  short_desc_hi: optionalSafeText(500),
  full_desc_en: optionalSafeText(4000),
  full_desc_hi: optionalSafeText(4000),
  program_date: safeText(4, 40),
  end_date: z.string().trim().optional().or(z.literal('')),
  time_label_en: optionalSafeText(120),
  time_label_hi: optionalSafeText(120),
  venue_en: optionalSafeText(240),
  venue_hi: optionalSafeText(240),
  location_en: optionalSafeText(240),
  location_hi: optionalSafeText(240),
  directions_url: z.string().trim().url().optional().or(z.literal('')),
  cover_image_url: optionalSafeText(600),
  gallery_json: z.string().optional().default('[]'),
  organizers_en: optionalSafeText(1000),
  organizers_hi: optionalSafeText(1000),
  highlights_en: optionalSafeText(2000),
  highlights_hi: optionalSafeText(2000),
  instructions_en: optionalSafeText(2000),
  instructions_hi: optionalSafeText(2000),
  verified_results_en: optionalSafeText(2000),
  verified_results_hi: optionalSafeText(2000),
  program_status: programStatusEnum,
  publish_status: statusEnum,
});

export const qualificationSchema = z.object({
  id: z.string().uuid().optional(),
  entry_type: z.enum(['qualification', 'experience']),
  title_en: safeText(2, 200),
  title_hi: optionalSafeText(200),
  institution_en: optionalSafeText(200),
  institution_hi: optionalSafeText(200),
  period_label: optionalSafeText(80),
  description_en: optionalSafeText(2000),
  description_hi: optionalSafeText(2000),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  status: statusEnum,
});

export const publicationSchema = z.object({
  id: z.string().uuid().optional(),
  title_en: safeText(3, 300),
  title_hi: optionalSafeText(300),
  authors: safeText(2, 300),
  journal_name: safeText(2, 200),
  publication_date: z.string().optional().default(''),
  abstract_en: optionalSafeText(4000),
  abstract_hi: optionalSafeText(4000),
  doi: optionalSafeText(120),
  external_url: z.string().trim().url().optional().or(z.literal('')),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  status: statusEnum,
});

export const academicActivitySchema = z.object({
  id: z.string().uuid().optional(),
  activity_type: z.enum(['mentorship', 'teaching', 'workshop', 'lecture']),
  title_en: safeText(2, 200),
  title_hi: optionalSafeText(200),
  audience_en: optionalSafeText(200),
  audience_hi: optionalSafeText(200),
  description_en: optionalSafeText(2000),
  description_hi: optionalSafeText(2000),
  period_or_date: optionalSafeText(80),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  status: statusEnum,
});

export const articleSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  category: safeText(2, 60),
  title_en: safeText(2, 200),
  title_hi: optionalSafeText(200),
  excerpt_en: optionalSafeText(500),
  excerpt_hi: optionalSafeText(500),
  body_en: safeText(10, 20000),
  body_hi: optionalSafeText(20000),
  status: statusEnum,
});

export const announcementSchema = z.object({
  id: z.string().uuid().optional(),
  initiative: z.enum(['all', 'childcare', 'akshya_patra', 'mission_2040']),
  title_en: safeText(2, 200),
  title_hi: optionalSafeText(200),
  body_en: safeText(5, 3000),
  body_hi: optionalSafeText(3000),
  is_pinned: z.boolean().default(false),
  status: statusEnum,
});

export const eventCampaignSchema = z.object({
  id: z.string().uuid().optional(),
  initiative: z.enum(['akshya_patra', 'mission_2040']),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  type: z.enum(['event', 'campaign', 'project']),
  phase: z.enum(['upcoming', 'completed']),
  title_en: safeText(2, 200),
  title_hi: optionalSafeText(200),
  summary_en: optionalSafeText(600),
  summary_hi: optionalSafeText(600),
  location_en: optionalSafeText(200),
  location_hi: optionalSafeText(200),
  event_date: z.string().optional().default(''),
  status: statusEnum,
});
