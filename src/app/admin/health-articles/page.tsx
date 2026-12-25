import { requireAdmin } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  HealthArticlesManager,
  type AdminArticleItem,
} from '@/components/admin/HealthArticlesManager';

export const dynamic = 'force-dynamic';

export default async function AdminHealthArticlesPage() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from('articles')
    .select('id, slug, category, title_en, title_hi, excerpt_en, excerpt_hi, body_en, body_hi, status')
    .order('created_at', { ascending: false });

  return (
    <HealthArticlesManager
      initialArticles={(data ?? []) as AdminArticleItem[]}
    />
  );
}
