import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { Container, Section } from '@/components/ui/Section';
import { Heading } from '@/components/ui/Typography';
import { Reveal } from '@/components/motion/Reveal';
import { VolunteerForm } from '@/components/forms/VolunteerForm';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'ContactPage' });
  return {
    title: t('metaTitle'),
    description: t('metaDesc'),
  };
}

export default async function ContactPage() {
  const locale = await getLocale();
  const isHi = locale === 'hi';
  const t = await getTranslations('ContactPage');

  const categories = t.raw('categories') as {
    name: string;
    address: string;
    phone: string;
    email?: string;
    hours: string;
  }[];

  const isVerifiedValue = (val?: string) =>
    Boolean(val && val.trim()) && !val!.includes('[PENDING') && !val!.includes('[प्रतीक्षारत');

  const mapsUrl = 'https://maps.app.goo.gl/vTvLDm6ZnxQ3Fkeq6';

  return (
    <>
      <Section surface="ivory" className="pb-8 pt-10 md:pb-10 md:pt-14">
        <Container>
          <Heading as="h1" className="text-navy">
            {t('title')}
          </Heading>
        </Container>
      </Section>

      {/* Categorized Initiative Directory */}
      <Section surface="paper" bordered>
        <Container>
          <Reveal>
            <div className="grid gap-6 lg:grid-cols-3">
              {categories.map((cat) => (
                <div
                  key={cat.name}
                  className="flex flex-col justify-between rounded-sm border border-border bg-ivory p-6"
                >
                  <div className="space-y-3">
                    <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-navy">
                      {cat.name}
                    </h2>
                    <div className="space-y-2.5 text-sm text-ink-muted">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-purple" />
                        <span>
                          {isVerifiedValue(cat.address)
                            ? cat.address
                            : isHi
                              ? 'बिलासपुर, छत्तीसगढ़'
                              : 'Bilaspur, Chhattisgarh'}
                        </span>
                      </div>
                      {isVerifiedValue(cat.phone) ? (
                        <div className="flex items-start gap-2.5">
                          <Phone className="mt-0.5 h-4 w-4 shrink-0 text-purple" />
                          <a
                            href={`tel:${cat.phone.replace(/\s+/g, '')}`}
                            className="hover:text-purple hover:underline"
                          >
                            {cat.phone}
                          </a>
                        </div>
                      ) : null}
                      {isVerifiedValue(cat.email) ? (
                        <div className="flex items-start gap-2.5">
                          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-purple" />
                          <a
                            href={`mailto:${cat.email}`}
                            className="break-all hover:text-purple hover:underline"
                          >
                            {cat.email}
                          </a>
                        </div>
                      ) : null}
                      {isVerifiedValue(cat.hours) ? (
                        <div className="flex items-start gap-2.5">
                          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-purple" />
                          <span>{cat.hours}</span>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* Location & General Inquiry */}
      <Section surface="ivory" bordered>
        <Container>
          <Reveal>
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <Heading as="h2" className="text-navy">
                  {t('mapTitle')}
                </Heading>
                <p className="text-sm text-ink-muted">
                  {isHi ? 'बिलासपुर, छत्तीसगढ़, भारत' : 'Bilaspur, Chhattisgarh, India'}
                </p>
                <div className="space-y-2 text-sm text-ink-muted">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-purple" />
                    <a href="tel:+918839774707" className="font-medium text-navy hover:text-purple hover:underline">
                      +91 88397 74707
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0 text-purple" />
                    <a
                      href="mailto:shashigopalnavdharafoundation@gmail.com"
                      className="break-all font-medium text-navy hover:text-purple hover:underline"
                    >
                      shashigopalnavdharafoundation@gmail.com
                    </a>
                  </div>
                </div>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-purple hover:underline"
                >
                  <span>{t('directionsCta')}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="space-y-4 lg:col-span-7">
                <Heading as="h2" className="text-navy">
                  {t('inquiryTitle')}
                </Heading>
                <VolunteerForm initiative="general" />
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
