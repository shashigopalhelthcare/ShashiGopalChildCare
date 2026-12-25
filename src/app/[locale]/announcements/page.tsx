import { getLocale, getTranslations } from 'next-intl/server';
import { Container, Section } from '@/components/ui/Section';
import { Heading } from '@/components/ui/Typography';
import { getPublishedAnnouncements } from '@/lib/queries/public';

export default async function AnnouncementsPage() {
  const locale = await getLocale();
  const isHi = locale === 'hi';
  const nav = await getTranslations('Nav');
  const announcements = await getPublishedAnnouncements();

  return (
    <Section surface="ivory" className="py-10 md:py-14">
      <Container>
        <div className="mb-8">
          <Heading as="h1" className="text-navy">
            {nav('announcements')}
          </Heading>
        </div>

        {announcements.length > 0 ? (
          <div className="divide-y divide-border rounded-sm border border-border bg-paper">
            {announcements.map((ann) => (
              <div key={ann.id} className="space-y-1.5 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-purple">
                  {ann.initiative}
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy">
                  {(isHi && ann.title_hi) || ann.title_en}
                </h2>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {(isHi && ann.body_hi) || ann.body_en}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-sm border border-border bg-paper p-8 text-center text-sm text-ink-muted">
            {isHi ? 'कोई सूचना अभी प्रकाशित नहीं है।' : 'No announcements published yet.'}
          </div>
        )}
      </Container>
    </Section>
  );
}
