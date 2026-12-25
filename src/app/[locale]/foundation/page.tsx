import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/Section';
import { Heading, Text } from '@/components/ui/Typography';
import { Reveal } from '@/components/motion/Reveal';
import type { FoundationSlug } from '@/lib/foundation-data';
import { getPublishedFoundationInitiatives } from '@/lib/queries/public';
import {
  FoundationBentoGrid,
  type FoundationProgramCard,
} from '@/components/foundation/FoundationBentoGrid';
import { ScatteredDryLeaves } from '@/components/foundation/ScatteredDryLeaves';
import { VolunteerForm } from '@/components/forms/VolunteerForm';

const FOUNDATION_MEDIA: Record<
  FoundationSlug,
  { imageSrc: string; altEn: string; altHi: string }
> = {
  'blood-donation': {
    imageSrc: '/images/foundation-blood.webp',
    altEn: 'Voluntary blood donation awareness and community care camp',
    altHi: 'स्वैच्छिक रक्तदान जागरूकता एवं सामुदायिक सेवा शिविर',
  },
  'animal-welfare': {
    imageSrc: '/images/foundation-animal.webp',
    altEn: 'Compassionate cow care and Akshya Patra 24x7 feeding initiative',
    altHi: 'करुणामय गो-सेवा और अक्षय पात्र 24×7 भोजन पहल',
  },
  'green-mission': {
    imageSrc: '/images/foundation-community.webp',
    altEn: 'Community volunteers planting and nurturing native saplings',
    altHi: 'स्थानीय पौधे रोपते और उनकी देखभाल करते सामुदायिक स्वयंसेवक',
  },
  'health-camps': {
    imageSrc: '/images/foundation-health-camp.webp',
    altEn: 'Preventive community health awareness and screening camp',
    altHi: 'निवारक सामुदायिक स्वास्थ्य जागरूकता एवं जांच शिविर',
  },
  'cleanliness-drives': {
    imageSrc: '/images/foundation-cleanliness.webp',
    altEn: 'Volunteers participating in a neighborhood cleanliness drive',
    altHi: 'मोहल्ला स्वच्छता अभियान में भाग लेते स्वयंसेवक',
  },
  'community-welfare': {
    imageSrc: '/images/foundation-community-welfare.webp',
    altEn: 'Community welfare outreach supporting local families',
    altHi: 'स्थानीय परिवारों को सहयोग प्रदान करता सामुदायिक कल्याण कार्यक्रम',
  },
  'mission-navdhara-2040': {
    imageSrc: '/images/navdhara-sapling.webp',
    altEn: 'Growing green sapling symbolizing Mission Navdhara 2040',
    altHi: 'मिशन नवधारा 2040 का प्रतीक बढ़ता हुआ हरा पौधा',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Foundation' });
  return {
    title: t('metaTitle'),
    description: t('metaDesc'),
  };
}

export default async function FoundationPage() {
  const locale = await getLocale();
  const isHi = locale === 'hi';
  const t = await getTranslations('Foundation');

  const initiatives = await getPublishedFoundationInitiatives();
  const cardItems: FoundationProgramCard[] = initiatives.map((item) => {
    const media = FOUNDATION_MEDIA[item.slug];
    return {
      slug: item.slug,
      title: isHi ? item.titleHi : item.titleEn,
      description: isHi ? item.summaryHi : item.summaryEn,
      ctaLabel: t('exploreCta'),
      imageSrc: media.imageSrc,
      imageAlt: isHi ? media.altHi : media.altEn,
      isFeatured: item.slug === 'mission-navdhara-2040',
    };
  });

  return (
    <div className="relative overflow-x-clip bg-gradient-to-b from-[#F5F1E6] via-[#F1F3E9] to-[#EDE8DB]">
      {/* Subtle earthy brown & sage-green ambient washes across the whole page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 32% at 18% 14%, rgba(139, 106, 71, 0.08), transparent 70%), radial-gradient(ellipse 60% 34% at 85% 42%, rgba(92, 128, 84, 0.09), transparent 72%), radial-gradient(ellipse 65% 30% at 22% 76%, rgba(140, 108, 72, 0.08), transparent 70%)',
        }}
      />

      {/* Subtle scattered dry leaves across the whole page */}
      <ScatteredDryLeaves />

      <section className="relative z-10 pb-8 pt-10 md:pb-10 md:pt-14">
        {/* Subtle sunlit foliage glow at top-right matching editorial reference */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(214,165,93,0.22) 0%, rgba(167,201,152,0.16) 45%, transparent 72%)',
          }}
        />
        <Container className="relative z-10">
          <div className="max-w-3xl space-y-3">
            <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.12] tracking-tight text-[#1B4D3E] sm:text-5xl">
              {t('title')}
            </h1>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#7B5A3C]">
              {isHi ? 'चिकित्सा से आगे' : 'Beyond Medicine'}
            </p>
            <p className="text-base leading-relaxed text-[#3B423D] sm:text-lg">
              {isHi
                ? 'नैदानिक देखभाल से आगे बढ़कर डॉ. रोशन शुक्ला शशि गोपाल नवधारा फाउंडेशन के माध्यम से रक्तदान, गो-सेवा, हरित अभियान, स्वास्थ्य शिविर, स्वच्छता और सामुदायिक कल्याण पहलों का नेतृत्व करते हैं।'
                : 'Extending care beyond the clinic, Dr. Roshan Shukla leads community service through Shashi Gopal Navdhara Foundation across blood donation, animal welfare, green initiatives, health camps, cleanliness, and social welfare.'}
            </p>
            <div className="h-[2px] w-14 bg-[#7B5A3C]/40" aria-hidden="true" />
          </div>
        </Container>
      </section>

      <div className="relative z-10">
        <FoundationBentoGrid items={cardItems} />
      </div>

      <section
        id="volunteer"
        className="relative z-10 border-t border-[#7B5A3C]/15 bg-[#EAE5D7]/55 py-12 md:py-16"
      >
        <Container>
          <Reveal>
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                <Heading as="h2" className="text-[#1B4D3E]">
                  {t('volunteerTitle')}
                </Heading>
                <Text variant="muted">{t('volunteerBody')}</Text>
              </div>
              <div className="lg:col-span-7">
                <VolunteerForm initiative="general" />
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
