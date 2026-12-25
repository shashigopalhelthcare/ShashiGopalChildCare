2-- 009_permanent_foundation_initiatives.sql
-- Locks the 7 permanent Navdhara Foundation initiatives at the database level
-- and enforces clean one-to-many relationships with foundation_programs.

ALTER TABLE public.foundation_initiatives
  ADD COLUMN IF NOT EXISTS is_permanent BOOLEAN NOT NULL DEFAULT TRUE;

-- 1. Upsert the 7 permanent Foundation initiatives with stable deterministic UUIDs
INSERT INTO public.foundation_initiatives (
  id, slug, title_en, title_hi, summary_en, summary_hi, motif_key, sort_order, status, is_permanent
)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'blood-donation',
    'Blood Donation',
    'रक्तदान अभियान',
    'Voluntary community blood donation drives supporting timely care in Bilaspur.',
    'बिलासपुर में समय पर चिकित्सा सहायता हेतु स्वैच्छिक सामुदायिक रक्तदान अभियान।',
    'blood-donation',
    1,
    'published',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'animal-welfare',
    'Animal Welfare & Akshya Patra',
    'पशु कल्याण एवं अक्षय पात्र',
    'Cow care, safe shelter, and the Akshya Patra 24×7 food and care initiative.',
    'गो-सेवा, सुरक्षित आश्रय और अक्षय पात्र 24×7 भोजन एवं देखभाल पहल।',
    'animal-welfare',
    2,
    'published',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'green-mission',
    'Green Mission',
    'हरित मिशन',
    'Native tree plantations and post-plantation sapling care across neighborhoods.',
    'मोहल्लों में स्थानीय वृक्षारोपण और रोपण के बाद पौधों की देखभाल।',
    'green-mission',
    3,
    'published',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'health-camps',
    'Health Camps',
    'स्वास्थ्य शिविर',
    'Preventive community health awareness and outreach camps in Bilaspur.',
    'बिलासपुर में निवारक सामुदायिक स्वास्थ्य जागरूकता और आउटरीच शिविर।',
    'health-camps',
    4,
    'published',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'cleanliness-drives',
    'Cleanliness Drives',
    'स्वच्छता अभियान',
    'Neighborhood cleanliness drives and source waste segregation awareness.',
    'मोहल्ला स्वच्छता अभियान और स्रोत पर कचरा पृथक्करण जागरूकता।',
    'cleanliness-drives',
    5,
    'published',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111106',
    'community-welfare',
    'Community Welfare Programs',
    'सामुदायिक कल्याण कार्यक्रम',
    'Dignified local support programs for families, children, and senior citizens.',
    'परिवारों, बच्चों और वरिष्ठ नागरिकों के लिए सम्मानजनक स्थानीय सहायता कार्यक्रम।',
    'community-welfare',
    6,
    'published',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111107',
    'mission-navdhara-2040',
    'Mission Navdhara 2040',
    'मिशन नवधारा 2040',
    'Long-term civic vision for Cleanest, Greenest, and Purest Bilaspur by 2040.',
    '2040 तक स्वच्छतम, हरिततम और शुद्धतम बिलासपुर का दीर्घकालिक नागरिक संकल्प।',
    'mission-navdhara-2040',
    7,
    'published',
    TRUE
  )
ON CONFLICT (slug) DO UPDATE
SET
  title_en = EXCLUDED.title_en,
  title_hi = EXCLUDED.title_hi,
  sort_order = EXCLUDED.sort_order,
  status = 'published',
  is_permanent = TRUE,
  updated_at = NOW();

-- 2. Enforce immutability of permanent initiatives via RLS and trigger
DROP POLICY IF EXISTS "Admins manage foundation_initiatives" ON public.foundation_initiatives;
DROP POLICY IF EXISTS "Admins read foundation_initiatives" ON public.foundation_initiatives;
CREATE POLICY "Admins read foundation_initiatives"
  ON public.foundation_initiatives
  FOR SELECT
  USING (public.is_admin_or_editor());

CREATE OR REPLACE FUNCTION public.prevent_permanent_initiative_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'DELETE' AND OLD.is_permanent = TRUE THEN
    RAISE EXCEPTION 'Permanent foundation initiatives cannot be deleted.';
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.is_permanent = TRUE THEN
    IF NEW.slug IS DISTINCT FROM OLD.slug
       OR NEW.title_en IS DISTINCT FROM OLD.title_en
       OR NEW.title_hi IS DISTINCT FROM OLD.title_hi
       OR NEW.sort_order IS DISTINCT FROM OLD.sort_order
       OR NEW.is_permanent IS DISTINCT FROM OLD.is_permanent THEN
      RAISE EXCEPTION 'Permanent foundation initiatives cannot be renamed, reordered, or unlocked.';
    END IF;
  END IF;
  IF TG_OP = 'INSERT' THEN
    RAISE EXCEPTION 'Creating new foundation initiatives is disabled.';
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_lock_permanent_initiatives ON public.foundation_initiatives;
CREATE TRIGGER trg_lock_permanent_initiatives
  BEFORE INSERT OR UPDATE OR DELETE ON public.foundation_initiatives
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_permanent_initiative_mutation();

-- 3. Add one-to-many foreign key & internal slug on foundation_programs
ALTER TABLE public.foundation_programs
  ADD COLUMN IF NOT EXISTS initiative_id UUID REFERENCES public.foundation_initiatives(id),
  ADD COLUMN IF NOT EXISTS slug TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_foundation_programs_slug_unique
  ON public.foundation_programs (slug)
  WHERE slug IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_foundation_programs_initiative_id
  ON public.foundation_programs (initiative_id, publish_status, archived_at, program_date);

-- Backfill initiative_id for existing events matching permanent initiative slugs
-- (Any unrecognized rows are left untouched for manual review rather than deleted)
UPDATE public.foundation_programs fp
SET initiative_id = fi.id
FROM public.foundation_initiatives fi
WHERE fp.initiative_slug = fi.slug
  AND fp.initiative_id IS NULL;
