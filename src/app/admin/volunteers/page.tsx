import { requireAdmin } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  CommunityInquiriesList,
  type CommunityInquiryRow,
} from '@/components/admin/CommunityInquiriesList';

export const dynamic = 'force-dynamic';

export default async function AdminVolunteersPage() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from('inquiries')
    .select('*')
    .neq('initiative', 'general')
    .order('created_at', { ascending: false });

  return (
    <CommunityInquiriesList
      title="Volunteers"
      subtitle="Community volunteer registrations submitted across Foundation initiatives."
      emptyMessage="No volunteer registrations submitted yet."
      rows={(data ?? []) as CommunityInquiryRow[]}
    />
  );
}
