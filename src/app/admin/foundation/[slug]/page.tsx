import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/supabase/auth';
import { FOUNDATION_INITIATIVES, type FoundationSlug } from '@/lib/foundation-data';
import { getAdminProgramsByInitiative } from '@/lib/programs-data';
import { InitiativeEventsManager } from '@/components/admin/InitiativeEventsManager';

export const dynamic = 'force-dynamic';

export default async function AdminFoundationInitiativePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireAdmin();
  const { slug } = await params;

  const initiative = FOUNDATION_INITIATIVES.find(
    (item) => item.slug === (slug as FoundationSlug)
  );
  if (!initiative) {
    notFound();
  }

  const events = await getAdminProgramsByInitiative(initiative.slug);

  return (
    <InitiativeEventsManager
      initiativeSlug={initiative.slug}
      initiativeTitleEn={initiative.titleEn}
      initiativeTitleHi={initiative.titleHi}
      initialEvents={events}
    />
  );
}
