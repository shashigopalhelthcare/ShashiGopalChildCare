import Link from 'next/link';
import { requireAdmin } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [eventsRes, mediaRes, articlesRes, volunteersRes, enquiriesRes] =
    await Promise.all([
      supabase
        .from('foundation_programs')
        .select('id', { count: 'exact', head: true })
        .is('archived_at', null),
      supabase
        .from('media_assets')
        .select('id', { count: 'exact', head: true })
        .is('archived_at', null)
        .neq('initiative', 'doctor_professional'),
      supabase
        .from('articles')
        .select('id', { count: 'exact', head: true }),
      supabase
        .from('inquiries')
        .select('id', { count: 'exact', head: true })
        .neq('initiative', 'general')
        .eq('status', 'new'),
      supabase
        .from('inquiries')
        .select('id', { count: 'exact', head: true })
        .eq('initiative', 'general')
        .eq('status', 'new'),
    ]);

  const stats = [
    {
      label: 'Foundation Events',
      value: eventsRes.count ?? 0,
      href: '/admin/foundation/blood-donation',
    },
    {
      label: 'Gallery Photographs',
      value: mediaRes.count ?? 0,
      href: '/admin/gallery',
    },
    {
      label: 'Health Articles',
      value: articlesRes.count ?? 0,
      href: '/admin/health-articles',
    },
    {
      label: 'New Volunteers',
      value: volunteersRes.count ?? 0,
      href: '/admin/volunteers',
    },
    {
      label: 'New Enquiries',
      value: enquiriesRes.count ?? 0,
      href: '/admin/enquiries',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-purple">
          Welcome, {admin.fullName || admin.email}
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold text-navy">
          Dashboard
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-sm border border-border bg-paper p-5 transition-colors hover:border-purple/40"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {s.label}
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-navy">
              {s.value}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
