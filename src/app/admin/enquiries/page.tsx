import { requireAdmin } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  CommunityInquiriesList,
  type CommunityInquiryRow,
} from '@/components/admin/CommunityInquiriesList';

export const dynamic = 'force-dynamic';

export default async function AdminEnquiriesPage() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from('inquiries')
    .select('*')
    .eq('initiative', 'general')
    .order('created_at', { ascending: false });

  return (
    <CommunityInquiriesList
      title="Enquiries"
      subtitle="General contact enquiries submitted through the website."
      emptyMessage="No general enquiries submitted yet."
      rows={(data ?? []) as CommunityInquiryRow[]}
    />
  );
}
