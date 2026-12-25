-- 008_media_album_id.sql
-- Associates bulk-uploaded photographs with a single unique album UUID

ALTER TABLE public.media_assets
  ADD COLUMN IF NOT EXISTS album_id UUID;

CREATE INDEX IF NOT EXISTS idx_media_assets_album_id
  ON public.media_assets (album_id, status, archived_at, sort_order);
