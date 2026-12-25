import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Container, Section } from '@/components/ui/Section';
import { Eyebrow, Heading, Text } from '@/components/ui/Typography';
import { LinkButton } from '@/components/ui/Button';
import { Reveal } from '@/components/motion/Reveal';
import { TreeOfCareHero } from '@/components/home/TreeOfCareHero';

export default async function HomePage() {
  const t = await getTranslations('Home');
  const common = await getTranslations('Common');

  const hasHeroPhoto = fs.existsSync(
    path.join(process.cwd(), 'public/images/dr-shukla-hero.webp')
  );

  return (
    <>
      <TreeOfCareHero
        visionLead={t('visionLead')}
        visionAccent={t('visionAccent')}
        visionTagline={t('visionTagline')}
        childcareTitle={t('treeChildcareTitle')}
        childcareSubtitle={t('treeChildcareSubtitle')}
        childcareCta={t('treeChildcareCta')}
        foundationTitle={t('treeFoundationTitle')}
        foundationSubtitle={t('treeFoundationSubtitle')}
        foundationCta={t('treeFoundationCta')}
        hasDoctorPhoto={hasHeroPhoto}
      />

      {/* Doctor's Introduction */}
      <Section theme="childcare" surface="ivory" bordered>
        <Container>
          <Reveal>
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-5">
                {hasHeroPhoto ? (
                  <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-sm bg-[#EFE8F6]">
                    <Image
                      src="/images/dr-shukla-hero.webp"
                      alt={t('doctorName')}
                      fill
                      sizes="(max-width: 1024px) 100vw, 384px"
                      className="object-cover object-top"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/5] items-center justify-center rounded-sm border border-border bg-paper p-8 text-center">
                    <p className="text-sm text-ink-muted">{t('doctorPhotoPlaceholder')}</p>
                  </div>
                )}
              </div>

              <div className="space-y-5 lg:col-span-7">
                <Eyebrow>{t('doctorEyebrow')}</Eyebrow>
                <Heading as="h2" className="text-navy">
                  {t('doctorHeading')}
                </Heading>
                <div className="space-y-1 border-l-2 border-red pl-4">
                  <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-navy">
                    {t('doctorName')}
                  </p>
                  <p className="text-sm font-medium text-purple">
                    {t('doctorCredentials')}
                  </p>
                </div>
                <Text variant="lead" className="max-w-[58ch]">
                  {t('doctorBio')}
                </Text>

                <div className="pt-2">
                  <LinkButton href="/childcare" variant="secondary">
                    {t('doctorCta')}
                  </LinkButton>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* Latest News, Articles & Contact Strip */}
      <Section surface="paper" bordered>
        <Container>
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <Eyebrow>{t('newsEyebrow')}</Eyebrow>
                <Heading as="h2" className="text-navy">
                  {t('newsTitle')}
                </Heading>
                <div className="grid gap-4 pt-2 sm:grid-cols-3">
                  {[
                    { href: '/health-articles', label: t('newsLinkArticles') },
                    { href: '/announcements', label: t('newsLinkAnnouncements') },
                    { href: '/gallery', label: t('newsLinkGallery') },
                  ].map((linkItem) => (
                    <Link
                      key={linkItem.href}
                      href={linkItem.href}
                      className="group flex flex-col justify-between rounded-sm border border-border bg-ivory p-5 transition-colors hover:border-purple"
                    >
                      <Calendar className="h-5 w-5 text-gold" />
                      <div className="mt-5 flex items-center justify-between">
                        <span className="text-sm font-medium text-navy group-hover:text-purple">
                          {linkItem.label}
                        </span>
                        <ArrowRight className="h-4 w-4 text-purple transition-transform group-hover:translate-x-1" />
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="pt-2">
                  <LinkButton href="/contact" variant="primary" size="sm">
                    <MapPin className="h-4 w-4" />
                    <span>{t('contactCta')}</span>
                  </LinkButton>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-sm border border-navy/15 bg-navy p-7 text-ivory lg:col-span-5">
                <div className="space-y-2">
                  <span className="inline-block text-xs font-semibold uppercase tracking-wider text-gold">
                    {common('location')}
                  </span>
                  <Heading as="h3" className="text-ivory">
                    {t('donateBannerTitle')}
                  </Heading>
                  <p className="text-sm text-ivory/80">{t('donateBannerBody')}</p>
                </div>
                <div className="pt-6">
                  <LinkButton href="/donate" variant="gold" size="sm">
                    {t('donateBannerCta')}
                  </LinkButton>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
