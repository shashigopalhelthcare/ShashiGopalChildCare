import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Container, Section } from '@/components/ui/Section';
import { Eyebrow, Heading } from '@/components/ui/Typography';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'PrivacyPage' });
  return {
    title: t('metaTitle'),
    description: t('metaDesc'),
  };
}

export default async function PrivacyPage() {
  const t = await getTranslations('PrivacyPage');
  const sections = t.raw('sections') as { heading: string; body: string }[];

  return (
    <Section surface="ivory" className="py-14 md:py-20">
      <Container narrow>
        <div className="space-y-8">
          <div className="space-y-3 border-b border-border pb-6">
            <Eyebrow>{t('eyebrow')}</Eyebrow>
            <Heading as="h1" className="text-navy">
              {t('title')}
            </Heading>
          </div>

          <div className="space-y-6">
            {sections.map((sec) => (
              <div key={sec.heading} className="space-y-2">
                <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-navy">
                  {sec.heading}
                </h2>
                <p className="text-base leading-relaxed text-ink-muted">
                  {sec.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
