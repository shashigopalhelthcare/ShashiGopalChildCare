-- 001_initial_schema.sql
-- Shashi Gopal Health Care & Community Initiatives Platform

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Admin & Editor Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL CHECK (role IN ('admin', 'editor')) DEFAULT 'editor',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Keyed Bilingual Site Settings (hospital_info, doctor_profile, checkup_program, appearance, seo, donation_coming_soon)
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value_en JSONB NOT NULL DEFAULT '{}'::jsonb,
  value_hi JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Doctor Qualifications & Experience
CREATE TABLE IF NOT EXISTS public.doctor_qualifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_type TEXT NOT NULL CHECK (entry_type IN ('qualification', 'experience')) DEFAULT 'qualification',
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL DEFAULT '',
  institution_en TEXT NOT NULL DEFAULT '',
  institution_hi TEXT NOT NULL DEFAULT '',
  period_label TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  description_hi TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')) DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Research & International Medical Journal Publications
CREATE TABLE IF NOT EXISTS public.research_publications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL DEFAULT '',
  authors TEXT NOT NULL,
  journal_name TEXT NOT NULL,
  publication_date DATE,
  abstract_en TEXT NOT NULL DEFAULT '',
  abstract_hi TEXT NOT NULL DEFAULT '',
  doi TEXT NOT NULL DEFAULT '',
  external_url TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')) DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Academic & Teaching Activities (Postgraduate Pediatric Residents & Neonatology Fellows)
CREATE TABLE IF NOT EXISTS public.academic_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_type TEXT NOT NULL CHECK (activity_type IN ('mentorship', 'teaching', 'workshop', 'lecture')) DEFAULT 'mentorship',
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL DEFAULT '',
  audience_en TEXT NOT NULL DEFAULT '',
  audience_hi TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  description_hi TEXT NOT NULL DEFAULT '',
  period_or_date TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')) DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Medical Facilities & Child Healthcare Services
CREATE TABLE IF NOT EXISTS public.facilities_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative TEXT NOT NULL DEFAULT 'childcare' CHECK (initiative IN ('childcare')),
  category TEXT NOT NULL DEFAULT 'service',
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  description_hi TEXT NOT NULL DEFAULT '',
  icon_name TEXT NOT NULL DEFAULT 'Stethoscope',
  sort_order INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')) DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Achievements & Certificates
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative TEXT NOT NULL DEFAULT 'childcare' CHECK (initiative IN ('childcare', 'akshya_patra', 'mission_2040')),
  year TEXT NOT NULL DEFAULT '',
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL DEFAULT '',
  issuer_en TEXT NOT NULL DEFAULT '',
  issuer_hi TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  description_hi TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  certificate_url TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')) DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Health Awareness Articles
CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'pediatrics',
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL DEFAULT '',
  excerpt_en TEXT NOT NULL DEFAULT '',
  excerpt_hi TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL DEFAULT '',
  body_hi TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT NOT NULL DEFAULT '',
  cover_alt_en TEXT NOT NULL DEFAULT '',
  cover_alt_hi TEXT NOT NULL DEFAULT '',
  published_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')) DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. News & Announcements
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative TEXT NOT NULL DEFAULT 'all' CHECK (initiative IN ('all', 'childcare', 'akshya_patra', 'mission_2040')),
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL DEFAULT '',
  body_hi TEXT NOT NULL DEFAULT '',
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')) DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Events & Campaigns (Akshya Patra & Mission 2040)
CREATE TABLE IF NOT EXISTS public.events_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative TEXT NOT NULL CHECK (initiative IN ('akshya_patra', 'mission_2040')),
  slug TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('event', 'campaign', 'project')) DEFAULT 'event',
  phase TEXT NOT NULL CHECK (phase IN ('upcoming', 'completed')) DEFAULT 'upcoming',
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL DEFAULT '',
  summary_en TEXT NOT NULL DEFAULT '',
  summary_hi TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL DEFAULT '',
  body_hi TEXT NOT NULL DEFAULT '',
  location_en TEXT NOT NULL DEFAULT '',
  location_hi TEXT NOT NULL DEFAULT '',
  event_date DATE,
  cover_image_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')) DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Verified Impact Metrics & Mission 2040 Progress
CREATE TABLE IF NOT EXISTS public.impact_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative TEXT NOT NULL CHECK (initiative IN ('childcare', 'akshya_patra', 'mission_2040')),
  metric_key TEXT NOT NULL,
  value_numeric NUMERIC NOT NULL DEFAULT 0,
  target_numeric NUMERIC,
  unit_en TEXT NOT NULL DEFAULT '',
  unit_hi TEXT NOT NULL DEFAULT '',
  label_en TEXT NOT NULL,
  label_hi TEXT NOT NULL DEFAULT '',
  verified_source_note TEXT NOT NULL DEFAULT '',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')) DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Media Library / Gallery Items
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative TEXT NOT NULL CHECK (initiative IN ('childcare', 'akshya_patra', 'mission_2040', 'doctor_professional')),
  image_url TEXT NOT NULL,
  caption_en TEXT NOT NULL DEFAULT '',
  caption_hi TEXT NOT NULL DEFAULT '',
  alt_en TEXT NOT NULL,
  alt_hi TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')) DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Volunteer & Contact Inquiries (No medical records, no appointments)
CREATE TABLE IF NOT EXISTS public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative TEXT NOT NULL CHECK (initiative IN ('general', 'akshya_patra', 'mission_2040')),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('new', 'reviewed', 'archived')) DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Admin Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
