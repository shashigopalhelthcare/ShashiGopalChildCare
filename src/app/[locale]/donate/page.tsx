import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Info } from 'lucide-react';
import { Container, Section } from '@/components/ui/Section';
import { Heading, Text } from '@/components/ui/Typography';
import { LinkButton } from '@/components/ui/Button';
import { Reveal } from '@/components/motion/Reveal';
import { CompassionMotif } from '@/components/donate/CompassionMotif';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'DonatePage' });
  return {
    title: t('metaTitle'),
    description: t('metaDesc'),
  };
}

export default async function DonatePage() {
  const t = await getTranslations('DonatePage');

  const futureAreas = t.raw('futureAreas') as {
    title: string;
    detail: string;
  }[];

  return (
    <>
      <Section theme="donate" surface="navy" className="py-12 md:py-16">
        <Container>
          <div className="mx-auto max-w-3xl space-y-5 text-center">
            <CompassionMotif />
            <Heading as="h1" className="text-ivory">
              {t('title')}
            </Heading>
            <p className="mx-auto max-w-[58ch] text-base leading-relaxed text-ivory/85">
              {t('subtitle')}
            </p>

            <div className="mx-auto max-w-xl rounded-sm border border-ivory/20 bg-paper/5 p-5 text-left">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                    {t('noticeTitle')}
                  </p>
                  <p className="text-sm text-ivory/85">{t('noticeBody')}</p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <Section theme="donate" surface="ivory" bordered>
        <Container>
          <Reveal>
            <div className="mb-8 max-w-2xl">
              <Heading as="h2" className="text-navy">
                {t('futureTitle')}
              </Heading>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {futureAreas.map((area) => (
                <div
                  key={area.title}
                  className="rounded-sm border border-border bg-paper p-6"
                >
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy">
                    {area.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {area.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-sm border border-border bg-sage/45 p-6 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy">
                  {t('meanwhileTitle')}
                </p>
                <Text variant="muted">{t('meanwhileBody')}</Text>
              </div>
              <LinkButton href="/akshya-patra#volunteer" variant="primary" size="sm">
                {t('meanwhileCta')}
              </LinkButton>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
