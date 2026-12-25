import { requireAdmin } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { MediaLibraryClient } from '@/components/admin/media/MediaLibraryClient';
import type { MediaAsset } from '@/lib/media/types';

export default async function AdminGalleryPage() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: assets } = await supabase
    .from('media_assets')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-navy">
          Gallery
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Upload and publish photo albums. Published albums appear automatically on the public Gallery page.
        </p>
      </div>

      <MediaLibraryClient initialAssets={(assets ?? []) as MediaAsset[]} />
    </div>
  );
}
