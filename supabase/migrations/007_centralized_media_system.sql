-- Centralized Media Management Tables (media_assets & program_media)
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL DEFAULT 'cloudinary',
  public_id TEXT NOT NULL UNIQUE,
  secure_url TEXT NOT NULL,
  format TEXT NOT NULL DEFAULT '',
  resource_type TEXT NOT NULL DEFAULT 'image',
  width INT NOT NULL DEFAULT 0,
  height INT NOT NULL DEFAULT 0,
  bytes INT NOT NULL DEFAULT 0,
  has_alpha BOOLEAN NOT NULL DEFAULT false,
  initiative TEXT NOT NULL DEFAULT 'general',
  entity_type TEXT NOT NULL DEFAULT 'gallery'
    CHECK (
      entity_type IN (
        'doctor_profile',
        'program',
        'campaign',
        'gallery',
        'achievement',
        'article',
        'general'
      )
    ),
  campaign_heading_en TEXT NOT NULL DEFAULT '',
  campaign_heading_hi TEXT NOT NULL DEFAULT '',
  title_en TEXT NOT NULL DEFAULT '',
  title_hi TEXT NOT NULL DEFAULT '',
  alt_en TEXT NOT NULL DEFAULT '',
  alt_hi TEXT NOT NULL DEFAULT '',
  caption_en TEXT NOT NULL DEFAULT '',
  caption_hi TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  consent_confirmed BOOLEAN NOT NULL DEFAULT false,
  no_patient_phi_confirmed BOOLEAN NOT NULL DEFAULT false,
  metadata_stripped BOOLEAN NOT NULL DEFAULT true,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  archived_at TIMESTAMPTZ DEFAULT NULL,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_lookup
  ON public.media_assets (initiative, entity_type, status, archived_at, created_at DESC);

CREATE TABLE IF NOT EXISTS public.program_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES public.foundation_programs(id) ON DELETE CASCADE,
  media_asset_id UUID NOT NULL REFERENCES public.media_assets(id) ON DELETE RESTRICT,
  media_role TEXT NOT NULL DEFAULT 'gallery' CHECK (media_role IN ('cover', 'gallery')),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (program_id, media_asset_id, media_role)
);

CREATE INDEX IF NOT EXISTS idx_program_media_program
  ON public.program_media (program_id, media_role, sort_order);

ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_media ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published media_assets" ON public.media_assets;
CREATE POLICY "Public can read published media_assets"
  ON public.media_assets
  FOR SELECT
  USING (status = 'published' AND archived_at IS NULL);

DROP POLICY IF EXISTS "Admins can manage media_assets" ON public.media_assets;
CREATE POLICY "Admins can manage media_assets"
  ON public.media_assets
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor')
    )
  );

DROP POLICY IF EXISTS "Public can read program_media for published programs" ON public.program_media;
CREATE POLICY "Public can read program_media for published programs"
  ON public.program_media
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.foundation_programs fp
      WHERE fp.id = program_media.program_id
      AND fp.publish_status = 'published'
      AND fp.archived_at IS NULL
    )
  );

DROP POLICY IF EXISTS "Admins can manage program_media" ON public.program_media;
CREATE POLICY "Admins can manage program_media"
  ON public.program_media
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor')
    )
  );
