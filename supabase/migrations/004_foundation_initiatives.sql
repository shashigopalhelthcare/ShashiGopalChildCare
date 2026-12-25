-- 004_foundation_initiatives.sql
-- Configurable initiatives under Shashi Gopal Navdhara Foundation

CREATE TABLE IF NOT EXISTS public.foundation_initiatives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL DEFAULT '',
  summary_en TEXT NOT NULL DEFAULT '',
  summary_hi TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL DEFAULT '',
  body_hi TEXT NOT NULL DEFAULT '',
  motif_key TEXT NOT NULL DEFAULT 'community-welfare',
  sort_order INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')) DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.foundation_initiatives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read published foundation_initiatives" ON public.foundation_initiatives
  FOR SELECT USING (status = 'published' OR public.is_admin_or_editor());

CREATE POLICY "Admins manage foundation_initiatives" ON public.foundation_initiatives
  FOR ALL USING (public.is_admin_or_editor()) WITH CHECK (public.is_admin_or_editor());
