import type { Metadata } from 'next';
import dynamic from 'next/dynamic';

export const revalidate = 300;
import { notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Container, Section } from '@/components/ui/Section';
import { Heading, Text } from '@/components/ui/Typography';
import { SectionSkeleton } from '@/components/ui/Loading';
import { FoundationMotif } from '@/components/foundation/FoundationMotif';
import { BloodDonationHero } from '@/components/foundation/BloodDonationHero';
import { AnimalWelfareHero } from '@/components/foundation/AnimalWelfareHero';
import { GreenMissionHero } from '@/components/foundation/GreenMissionHero';
import { HealthCampsHero } from '@/components/foundation/HealthCampsHero';
import { CleanlinessHero } from '@/components/foundation/CleanlinessHero';
import { CommunityWelfareHero } from '@/components/foundation/CommunityWelfareHero';
import { InitiativeProgramShowcase } from '@/components/programs/InitiativeProgramShowcase';
import { QuickEventLinks } from '@/components/programs/QuickEventLinks';
import { InitiativeVolunteerForm } from '@/components/programs/InitiativeVolunteerForm';
import { PillarReveal } from '@/components/mission-2040/PillarReveal';
import { type FoundationSlug } from '@/lib/foundation-data';
import { getPublishedFoundationInitiativeBySlug } from '@/lib/queries/public';
import {
  getPublishedProgramsByInitiative,
  partitionAndSortPrograms,
} from '@/lib/programs-data';

const CowFeedingScene = dynamic(
  () =>
    import('@/components/akshya-patra/CowFeedingScene').then(
      (mod) => mod.CowFeedingScene
    ),
  { loading: () => <SectionSkeleton /> }
);

const CityTransformation = dynamic(
  () =>
    import('@/components/mission-2040/CityTransformation').then(
      (mod) => mod.CityTransformation
    ),
  { loading: () => <SectionSkeleton /> }
);

const VOLUNTEER_KEY: Record<
  FoundationSlug,
  | 'blood_donation'
  | 'animal_welfare'
  | 'green_mission'
  | 'health_camps'
  | 'cleanliness_drives'
  | 'community_welfare'
  | 'mission_2040'
> = {
  'blood-donation': 'blood_donation',
  'animal-welfare': 'animal_welfare',
  'green-mission': 'green_mission',
  'health-camps': 'health_camps',
  'cleanliness-drives': 'cleanliness_drives',
  'community-welfare': 'community_welfare',
  'mission-navdhara-2040': 'mission_2040',
};

const SHOWCASE_STYLE: Record<
  FoundationSlug,
  { accentHex: string; tintBgClass: string; buttonVariant: 'burgundy' | 'primary' }
> = {
  'blood-donation': {
    accentHex: '#8C2038',
    tintBgClass: 'bg-[#F4E4E7]/35',
    buttonVariant: 'burgundy',
  },
  'animal-welfare': {
    accentHex: '#245B42',
    tintBgClass: 'bg-[#EAE5D7]/45',
    buttonVariant: 'primary',
  },
  'green-mission': {
    accentHex: '#1B4D3E',
    tintBgClass: 'bg-[#DDE8D8]/35',
    buttonVariant: 'primary',
  },
  'health-camps': {
    accentHex: '#2B5B84',
    tintBgClass: 'bg-[#E6EFF7]/45',
    buttonVariant: 'primary',
  },
  'cleanliness-drives': {
    accentHex: '#174C49',
    tintBgClass: 'bg-[#DDE8D8]/35',
    buttonVariant: 'primary',
  },
  'community-welfare': {
    accentHex: '#B85337',
    tintBgClass: 'bg-[#F4E0D4]/35',
    buttonVariant: 'primary',
  },
  'mission-navdhara-2040': {
    accentHex: '#174C49',
    tintBgClass: 'bg-[#DDE8D8]/40',
    buttonVariant: 'primary',
  },
};

const INITIATIVE_INTRO: Record<FoundationSlug, { en: string; hi: string }> = {
  'blood-donation': {
    en: 'Organizing voluntary blood donation camps across Bilaspur to support patients in critical need, build a dependable donor network, and inspire community solidarity.',
    hi: 'बिलासपुर में जरूरतमंद मरीजों की सहायता के लिए स्वैच्छिक रक्तदान शिविर आयोजित करना, विश्वसनीय रक्तदाता नेटवर्क बनाना और सामुदायिक सहयोग को बढ़ावा देना।',
  },
  'animal-welfare': {
    en: 'Dedicated to providing compassionate care, shelter, and 24/7 food for cows through the Akshya Patra initiative, supported by local community volunteers.',
    hi: 'अक्षय पात्र पहल के माध्यम से स्थानीय स्वयंसेवकों के सहयोग से गायों को 24×7 भोजन, आश्रय और करुणामय देखभाल प्रदान करने के लिए समर्पित।',
  },
  'green-mission': {
    en: 'Leading tree plantation drives, sapling care, and urban greenery campaigns across Bilaspur to nurture healthier neighborhoods and lasting ecological balance.',
    hi: 'बिलासपुर में स्वस्थ वातावरण और दीर्घकालिक पारिस्थितिक संतुलन के लिए वृक्षारोपण अभियान, पौधों की देखभाल और हरित जागरूकता का नेतृत्व करना।',
  },
  'health-camps': {
    en: 'Conducting preventive health checkup camps and community wellness awareness drives to bring timely medical guidance closer to families across Bilaspur.',
    hi: 'बिलासपुर के परिवारों तक समय पर चिकित्सा मार्गदर्शन पहुंचाने के लिए निवारक स्वास्थ्य जांच शिविर और सामुदायिक स्वास्थ्य जागरूकता अभियान आयोजित करना।',
  },
  'cleanliness-drives': {
    en: 'Mobilizing citizens and volunteers for neighborhood cleanliness drives, responsible waste management, and cleaner, healthier public spaces throughout Bilaspur.',
    hi: 'बिलासपुर में स्वच्छ और स्वस्थ सार्वजनिक स्थानों के लिए नागरिकों और स्वयंसेवकों के साथ मोहल्ला स्वच्छता अभियान और जिम्मेदार अपशिष्ट प्रबंधन चलाना।',
  },
  'community-welfare': {
    en: 'Supporting underserved families in Bilaspur through seasonal relief, essential assistance, and inclusive community welfare programs led by dedicated volunteers.',
    hi: 'समर्पित स्वयंसेवकों के माध्यम से मौसमी सहायता, आवश्यक सहयोग और समावेशी सामुदायिक कल्याण कार्यक्रमों द्वारा बिलासपुर के परिवारों का समर्थन करना।',
  },
  'mission-navdhara-2040': {
    en: 'A long-term community vision dedicated to transforming Bilaspur into a cleaner, greener, and healthier city through sustained civic participation and environmental stewardship.',
    hi: 'निरंतर नागरिक सहभागिता और पर्यावरणीय जिम्मेदारी के माध्यम से बिलासपुर को अधिक स्वच्छ, हरित और स्वस्थ शहर बनाने की दीर्घकालिक सामुदायिक पहल।',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const item = await getPublishedFoundationInitiativeBySlug(slug);
  if (!item) return {};
  const isHi = locale === 'hi';
  return {
    title: `${isHi ? item.titleHi : item.titleEn} — Shashi Gopal Navdhara Foundation`,
    description: isHi ? item.summaryHi : item.summaryEn,
  };
}

export default async function FoundationInitiativePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const item = await getPublishedFoundationInitiativeBySlug(slug);
  if (!item) {
    notFound();
  }

  const locale = await getLocale();
  const isHi = locale === 'hi';
  const f = await getTranslations('Foundation');
  const akshya = await getTranslations('AkshyaPatra');
  const mission = await getTranslations('Mission2040');

  const programs = await getPublishedProgramsByInitiative(item.slug, preview);
  const { upcoming, past } = partitionAndSortPrograms(programs, item.slug);
  const styleCfg = SHOWCASE_STYLE[item.slug];

  const statusLabels = isHi
    ? {
        upcoming: 'आगामी',
        completed: 'संपन्न',
        postponed: 'स्थगित',
        cancelled: 'निरस्त',
      }
    : {
        upcoming: 'Upcoming',
        completed: 'Completed',
        postponed: 'Postponed',
        cancelled: 'Cancelled',
      };

  const upcomingQuickLabel = isHi ? 'आगामी कार्यक्रम' : 'Upcoming Events';
  const pastQuickLabel = isHi ? 'पूर्व कार्यक्रम' : 'Past Events';
  const shortIntro = isHi
    ? INITIATIVE_INTRO[item.slug].hi
    : INITIATIVE_INTRO[item.slug].en;

  const renderHero = () => {
    switch (item.slug) {
      case 'blood-donation':
        return (
          <BloodDonationHero
            backLabel={f('backToFoundation')}
            eyebrow=""
            headlinePart1={isHi ? item.titleHi : item.titleEn}
            headlinePart2={isHi ? 'रक्तदान करें। आशा दें।' : 'Give blood. Give hope.'}
            description={shortIntro}
            exploreCta={upcomingQuickLabel}
            upcomingLabel={upcomingQuickLabel}
            pastLabel={pastQuickLabel}
          />
        );
      case 'animal-welfare':
        return (
          <AnimalWelfareHero
            backLabel={f('backToFoundation')}
            eyebrow=""
            headlinePart1={isHi ? item.titleHi : item.titleEn}
            headlinePart2={isHi ? '24×7 गो-सेवा एवं आहार।' : '24/7 cow care & nourishment.'}
            description={shortIntro}
            exploreCta={upcomingQuickLabel}
            upcomingLabel={upcomingQuickLabel}
            pastLabel={pastQuickLabel}
          />
        );
      case 'green-mission':
        return (
          <GreenMissionHero
            backLabel={f('backToFoundation')}
            eyebrow=""
            headlinePart1={isHi ? item.titleHi : item.titleEn}
            headlinePart2={isHi ? 'एक बीज रोपें। भविष्य संवारें।' : 'Plant a sapling. Grow a canopy.'}
            description={shortIntro}
            exploreCta={upcomingQuickLabel}
            upcomingLabel={upcomingQuickLabel}
            pastLabel={pastQuickLabel}
          />
        );
      case 'health-camps':
        return (
          <HealthCampsHero
            backLabel={f('backToFoundation')}
            eyebrow=""
            headlinePart1={isHi ? item.titleHi : item.titleEn}
            headlinePart2={isHi ? 'निवारक स्वास्थ्य। समुदाय के समीप।' : 'Preventive care, closer to home.'}
            description={shortIntro}
            exploreCta={upcomingQuickLabel}
            upcomingLabel={upcomingQuickLabel}
            pastLabel={pastQuickLabel}
          />
        );
      case 'cleanliness-drives':
        return (
          <CleanlinessHero
            backLabel={f('backToFoundation')}
            eyebrow=""
            headlinePart1={isHi ? item.titleHi : item.titleEn}
            headlinePart2={isHi ? 'स्वच्छ मोहल्ला। स्वस्थ बिलासपुर।' : 'Cleaner streets. Healthier Bilaspur.'}
            description={shortIntro}
            exploreCta={upcomingQuickLabel}
            isHi={isHi}
            upcomingLabel={upcomingQuickLabel}
            pastLabel={pastQuickLabel}
          />
        );
      case 'community-welfare':
        return (
          <CommunityWelfareHero
            backLabel={f('backToFoundation')}
            eyebrow=""
            headlinePart1={isHi ? item.titleHi : item.titleEn}
            headlinePart2={isHi ? 'हाथ से हाथ। सामुदायिक सहयोग।' : 'Hand in hand. Collective dignity.'}
            description={shortIntro}
            exploreCta={upcomingQuickLabel}
            upcomingLabel={upcomingQuickLabel}
            pastLabel={pastQuickLabel}
          />
        );
      case 'mission-navdhara-2040':
        return (
          <Section theme="mission-2040" surface="sage" className="pb-10 pt-8 md:pb-12 md:pt-12">
            <Container>
              <Link
                href="/foundation"
                className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-green hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{f('backToFoundation')}</span>
              </Link>
              <div className="grid items-center gap-8 md:grid-cols-12">
                <div className="space-y-3 md:col-span-9">
                  <Heading as="h1" className="text-navy">
                    {isHi ? item.titleHi : item.titleEn}
                  </Heading>
                  <p className="font-serif text-xl text-[#1B4D3E] sm:text-2xl">
                    {isHi
                      ? 'सबसे स्वच्छ। सबसे हरा-भरा। सबसे शुद्ध बिलासपुर।'
                      : 'Cleanest. Greenest. Purest Bilaspur.'}
                  </p>
                  <Text variant="lead">{shortIntro}</Text>
                  <QuickEventLinks
                    sectionId="initiative-programs"
                    upcomingLabel={upcomingQuickLabel}
                    pastLabel={pastQuickLabel}
                    accentHex="#174C49"
                  />
                </div>
                <div className="flex md:col-span-3 md:justify-end">
                  <FoundationMotif slug={item.slug} />
                </div>
              </div>
            </Container>
          </Section>
        );
    }
  };

  return (
    <>
      {renderHero()}

      {/* Shared DB-Backed Program Showcase (Upcoming / Past + Modal) */}
      <InitiativeProgramShowcase
        sectionId={item.slug === 'blood-donation' ? 'blood-programs' : 'initiative-programs'}
        upcoming={upcoming}
        past={past}
        isHi={isHi}
        heading={isHi ? 'कार्यक्रम एवं अभियान' : 'Events & Programs'}
        upcomingLabel={upcomingQuickLabel}
        pastLabel={pastQuickLabel}
        viewDetailsLabel={isHi ? 'विवरण देखें' : 'View Details'}
        statusLabels={statusLabels}
        emptyUpcomingTitle={
          isHi ? 'कोई आगामी कार्यक्रम नहीं' : 'No Upcoming Events'
        }
        emptyUpcomingBody={
          isHi
            ? 'वर्तमान में कोई आगामी कार्यक्रम निर्धारित नहीं है।'
            : 'No upcoming events are scheduled at the moment.'
        }
        emptyPastTitle={
          isHi ? 'कोई पूर्व कार्यक्रम नहीं' : 'No Past Events'
        }
        emptyPastBody={
          isHi
            ? 'अभी तक कोई पूर्व कार्यक्रम दर्ज नहीं है।'
            : 'No past events have been recorded yet.'
        }
        accentHex={styleCfg.accentHex}
        tintBgClass={styleCfg.tintBgClass}
      />

      {/* Compact Additional Details Placed Below Events */}
      {item.slug === 'animal-welfare' ? (
        <Section theme="akshya-patra" surface="paper" bordered className="py-12 md:py-16">
          <Container>
            <div className="mb-6 max-w-2xl space-y-2">
              <Heading as="h2" className="text-navy">
                {akshya('care24x7Title')}
              </Heading>
              <Text variant="muted">{akshya('care24x7Body')}</Text>
            </div>
            <CowFeedingScene
              dayLabel={akshya('sceneDayLabel')}
              nightLabel={akshya('sceneNightLabel')}
              fallbackCaption={akshya('sceneFallbackCaption')}
            />
          </Container>
        </Section>
      ) : null}

      {item.slug === 'mission-navdhara-2040' ? (
        <Section theme="mission-2040" surface="paper" bordered className="py-12 md:py-16">
          <Container className="space-y-10">
            <div>
              <Heading as="h2" className="mb-6 text-navy">
                {mission('sceneTitle')}
              </Heading>
              <CityTransformation
                disclaimer={mission('sceneDisclaimer')}
                labels={{
                  all: mission('stageAll'),
                  cleanest: mission('stageCleanest'),
                  greenest: mission('stageGreenest'),
                  purest: mission('stagePurest'),
                  cleanDesc: mission('stageCleanDesc'),
                  greenDesc: mission('stageGreenDesc'),
                  pureDesc: mission('stagePureDesc'),
                }}
              />
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <PillarReveal variant="cleanest">
                <div className="rounded-sm border border-green/20 bg-ivory p-6">
                  <Heading as="h3" className="text-navy">{mission('cleanestTitle')}</Heading>
                  <Text variant="muted" className="mt-2">{mission('cleanestBody')}</Text>
                </div>
              </PillarReveal>
              <PillarReveal variant="greenest">
                <div className="rounded-sm border border-green/20 bg-ivory p-6">
                  <Heading as="h3" className="text-navy">{mission('greenestTitle')}</Heading>
                  <Text variant="muted" className="mt-2">{mission('greenestBody')}</Text>
                </div>
              </PillarReveal>
              <PillarReveal variant="purest">
                <div className="rounded-sm border border-green/20 bg-ivory p-6">
                  <Heading as="h3" className="text-navy">{mission('purestTitle')}</Heading>
                  <Text variant="muted" className="mt-2">{mission('purestBody')}</Text>
                </div>
              </PillarReveal>
            </div>
          </Container>
        </Section>
      ) : null}

      {/* Shared Initiative Volunteer Participation */}
      <section
        id="volunteer"
        className="border-t border-[#29233D]/10 bg-[#FAF8F5] py-14 md:py-20"
      >
        <Container>
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <h2
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                className="text-3xl font-normal text-[#29233D] sm:text-4xl"
              >
                {f('volunteerTitle')}
              </h2>
              <p className="text-sm leading-relaxed text-[#5E5A66] sm:text-base">
                {f('volunteerBody')}
              </p>
            </div>
            <div className="lg:col-span-7">
              <InitiativeVolunteerForm
                initiative={VOLUNTEER_KEY[item.slug]}
                initiativeLabel={isHi ? item.titleHi : item.titleEn}
                accentVariant={styleCfg.buttonVariant}
                consentNote={
                  item.slug === 'blood-donation'
                    ? isHi
                      ? 'यह फॉर्म केवल सामुदायिक रक्तदान शिविर में स्वयंसेवा व समन्वय के लिए है; यह चिकित्सीय रक्तदान पात्रता की पुष्टि नहीं है।'
                      : 'Submitting this inquiry expresses interest in volunteering for community drives and does not constitute medical blood donation eligibility screening.'
                    : isHi
                      ? 'यह जानकारी केवल सामुदायिक स्वयंसेवा समन्वय के लिए उपयोग की जाएगी।'
                      : 'Your contact details will only be used to coordinate volunteer participation with the Foundation.'
                }
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
