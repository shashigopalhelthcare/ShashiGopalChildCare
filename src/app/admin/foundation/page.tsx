import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { requireAdmin } from '@/lib/supabase/auth';
import { FOUNDATION_INITIATIVES } from '@/lib/foundation-data';

export default async function AdminFoundationIndexPage() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-navy">
          Navdhara Foundation — Permanent Initiatives
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Select an initiative below to manage its upcoming and past events. These seven initiatives are permanent.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FOUNDATION_INITIATIVES.map((item) => (
          <Link
            key={item.slug}
            href={`/admin/foundation/${item.slug}`}
            className="group flex flex-col justify-between rounded-sm border border-border bg-paper p-5 transition-colors hover:border-purple/40"
          >
            <div className="space-y-1.5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy group-hover:text-purple">
                {item.titleEn}
              </h2>
              <p className="text-xs text-ink-muted">{item.titleHi}</p>
              <p className="pt-1 text-xs leading-relaxed text-ink-muted">
                {item.summaryEn}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-purple">
              <span>Manage Events</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
