-- 003_storage.sql
-- Media storage bucket (strictly raster images only: JPEG, PNG, WebP — no SVG/HTML/JS)

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read media" ON storage.objects
  FOR SELECT USING (bucket_id = 'media');

CREATE POLICY "Admins upload media" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'media' AND public.is_admin_or_editor()
  );

CREATE POLICY "Admins delete media" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'media' AND public.is_admin_or_editor()
  );
