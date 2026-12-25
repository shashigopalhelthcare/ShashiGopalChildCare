-- Extend gallery_items to support heading-wise campaign grouping across all initiatives
ALTER TABLE public.gallery_items
  ADD COLUMN IF NOT EXISTS campaign_heading_en TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS campaign_heading_hi TEXT NOT NULL DEFAULT '';

ALTER TABLE public.gallery_items
  DROP CONSTRAINT IF EXISTS gallery_items_initiative_check;

ALTER TABLE public.gallery_items
  ADD CONSTRAINT gallery_items_initiative_check
  CHECK (
    initiative IN (
      'childcare',
      'doctor_professional',
      'akshya_patra',
      'mission_2040',
      'blood_donation',
      'animal_welfare',
      'green_mission',
      'health_camps',
      'cleanliness_drives',
      'community_welfare'
    )
  );

CREATE INDEX IF NOT EXISTS idx_gallery_items_campaign_group
  ON public.gallery_items (initiative, status, campaign_heading_en, sort_order);
