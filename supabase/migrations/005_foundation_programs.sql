-- Foundation Programs table supporting Blood Donation, Health Camps,
-- Animal Welfare, Green Mission, Cleanliness Drives & Community Welfare.
CREATE TABLE IF NOT EXISTS public.foundation_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative_slug TEXT NOT NULL,
  related_initiatives JSONB DEFAULT '[]'::jsonb,
  mission_2040_linked BOOLEAN NOT NULL DEFAULT false,
  title_en TEXT NOT NULL,
  title_hi TEXT DEFAULT '',
  short_desc_en TEXT DEFAULT '',
  short_desc_hi TEXT DEFAULT '',
  full_desc_en TEXT DEFAULT '',
  full_desc_hi TEXT DEFAULT '',
  program_date DATE NOT NULL,
  end_date DATE DEFAULT NULL,
  time_label_en TEXT DEFAULT '',
  time_label_hi TEXT DEFAULT '',
  venue_en TEXT DEFAULT '',
  venue_hi TEXT DEFAULT '',
  location_en TEXT DEFAULT '',
  location_hi TEXT DEFAULT '',
  directions_url TEXT DEFAULT '',
  cover_image_url TEXT DEFAULT '',
  gallery_urls JSONB DEFAULT '[]'::jsonb,
  organizers_en JSONB DEFAULT '[]'::jsonb,
  organizers_hi JSONB DEFAULT '[]'::jsonb,
  highlights_en JSONB DEFAULT '[]'::jsonb,
  highlights_hi JSONB DEFAULT '[]'::jsonb,
  instructions_en JSONB DEFAULT '[]'::jsonb,
  instructions_hi JSONB DEFAULT '[]'::jsonb,
  verified_results_en JSONB DEFAULT '[]'::jsonb,
  verified_results_hi JSONB DEFAULT '[]'::jsonb,
  program_status TEXT NOT NULL DEFAULT 'upcoming'
    CHECK (program_status IN ('upcoming', 'completed', 'postponed', 'cancelled')),
  publish_status TEXT NOT NULL DEFAULT 'draft'
    CHECK (publish_status IN ('draft', 'published')),
  archived_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_foundation_programs_initiative_pub
  ON public.foundation_programs (initiative_slug, publish_status, archived_at, program_date);

ALTER TABLE public.foundation_programs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published programs" ON public.foundation_programs;
CREATE POLICY "Public can read published programs"
  ON public.foundation_programs
  FOR SELECT
  USING (publish_status = 'published' AND archived_at IS NULL);

DROP POLICY IF EXISTS "Admins can manage programs" ON public.foundation_programs;
CREATE POLICY "Admins can manage programs"
  ON public.foundation_programs
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor')
    )
  );
