import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getLocale, getTranslations } from 'next-intl/server';
import { SectionSkeleton } from '@/components/ui/Loading';
import { ChildcareAmbientBackground } from '@/components/childcare/ChildcareAmbientBackground';
import { ChildcareEditorialHero } from '@/components/childcare/ChildcareEditorialHero';
import { QualificationCarousel } from '@/components/childcare/QualificationCarousel';
import { SundayInitiativeBanner } from '@/components/childcare/SundayInitiativeBanner';
import { CHILDCARE_INFO_CARDS } from '@/lib/childcare-info-cards';
import { DOCTOR_QUALIFICATIONS } from '@/lib/qualifications-data';
import type { PathChapter } from '@/components/childcare/LittleStepsJourney';

const LittleStepsJourney = dynamic(
  () =>
    import('@/components/childcare/LittleStepsJourney').then(
      (mod) => mod.LittleStepsJourney
    ),
  { loading: () => <SectionSkeleton /> }
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Childcare' });
  return {
    title: t('metaTitle'),
    description: t('metaDesc'),
  };
}

export default async function ChildcarePage() {
  const locale = await getLocale();
  const isHi = locale === 'hi';
  const t = await getTranslations('Childcare');
  const common = await getTranslations('Common');

  const hasPortrait = fs.existsSync(
    path.join(process.cwd(), 'public/images/dr-shukla-hero.webp')
  );

  const chapters: PathChapter[] = isHi
    ? [
        {
          id: 'about-doctor',
          line1: 'मिलिए डॉ.',
          line2: 'रोशन शुक्ला से।',
          subtitle: 'डॉ. रोशन शुक्ला एक समर्पित बाल रोग एवं नवजात शिशु विशेषज्ञ हैं, जो बिलासपुर में करुणामय और साक्ष्य-आधारित स्वास्थ्य सेवा प्रदान करने के लिए प्रतिबद्ध हैं।',
          imageSrc: '/images/dr-shukla-green.webp',
          imageAlt: 'डॉ. रोशन शुक्ला एक बच्चे के साथ',
          imageShape: 'oval',
          details: [t('aboutBio1'), t('clinicalIntro')],
          infoCards: CHILDCARE_INFO_CARDS['about-doctor'][isHi ? 'hi' : 'en'],
        },
        {
          id: 'research',
          line1: 'करुणा की',
          line2: 'एक जीवन यात्रा।',
          subtitle: 'चिकित्सा करियर के शुरुआती दौर में एक व्यक्तिगत पारिवारिक स्वास्थ्य चुनौती ने डॉ. शुक्ला की रोगी देखभाल, धैर्य और सहानुभूति की समझ को गहराई दी।',
          imageSrc: '/images/dr-shukla-nicu.webp',
          imageAlt: 'नियोनेटल यूनिट में नवजात शिशु की देखभाल करते डॉ. रोशन शुक्ला',
          imageShape: 'arch',
          details: [t('aboutBio2'), t('researchIntro')],
          infoCards: CHILDCARE_INFO_CARDS.research[isHi ? 'hi' : 'en'],
        },
        {
          id: 'medical-education',
          line1: 'भावी चिकित्सकों',
          line2: 'का शिक्षण।',
          subtitle: 'एमबीबीएस विद्यार्थियों, बाल रोग स्नातकोत्तर, एनआईसीयू फेलोज़ और नर्सिंग कर्मियों के मार्गदर्शन के लिए समर्पित।',
          imageSrc: '/images/dr-shukla-maroon.webp',
          imageAlt: 'एक बच्चे के साथ करुणामय परामर्श करते डॉ. रोशन शुक्ला',
          imageShape: 'pebble',
          details: [t('eduIntro'), t('achIntro')],
          infoCards: CHILDCARE_INFO_CARDS['medical-education'][isHi ? 'hi' : 'en'],
        },
        {
          id: 'one-rupee-checkup',
          line1: 'बड़ी देखभाल।',
          line2: 'केवल ₹1।',
          subtitle: 'प्रत्येक रविवार शशि गोपाल हेल्थ केयर, बिलासपुर में परिवारों के लिए सुलभ बाल चिकित्सा मार्गदर्शन।',
          details: [t('checkupBody'), t('contactDisclaimer')],
          infoCards: CHILDCARE_INFO_CARDS['one-rupee-checkup'][isHi ? 'hi' : 'en'],
        },
      ]
    : [
        {
          id: 'about-doctor',
          line1: 'Meet Dr.',
          line2: 'Roshan Shukla.',
          subtitle: 'Dr. Roshan Shukla is a dedicated Paediatrician and Neonatologist committed to compassionate, evidence-based newborn and child healthcare in Bilaspur.',
          imageSrc: '/images/dr-shukla-green.webp',
          imageAlt: 'Dr. Roshan Shukla holding a young child',
          imageShape: 'oval',
          details: [t('aboutBio1'), t('clinicalIntro')],
          infoCards: CHILDCARE_INFO_CARDS['about-doctor'][isHi ? 'hi' : 'en'],
        },
        {
          id: 'research',
          line1: 'A journey of',
          line2: 'compassion.',
          subtitle: 'A deeply personal family health challenge early in his medical career shaped Dr. Shukla’s understanding of patient care, resilience, and empathy.',
          imageSrc: '/images/dr-shukla-nicu.webp',
          imageAlt: 'Dr. Roshan Shukla caring for a newborn in the neonatal unit',
          imageShape: 'arch',
          details: [t('aboutBio2'), t('researchIntro')],
          infoCards: CHILDCARE_INFO_CARDS.research[isHi ? 'hi' : 'en'],
        },
        {
          id: 'medical-education',
          line1: 'Teaching',
          line2: 'future doctors.',
          subtitle: 'Dedicated to mentoring MBBS students, Paediatric postgraduates, NICU fellows, and nursing professionals.',
          imageSrc: '/images/dr-shukla-maroon.webp',
          imageAlt: 'Dr. Roshan Shukla with a child during pediatric care',
          imageShape: 'pebble',
          details: [t('eduIntro'), t('achIntro')],
          infoCards: CHILDCARE_INFO_CARDS['medical-education'][isHi ? 'hi' : 'en'],
        },
        {
          id: 'one-rupee-checkup',
          line1: 'Big care.',
          line2: 'Just ₹1.',
          subtitle: 'Every Sunday at Shashi Gopal Health Care, Bilaspur — accessible pediatric guidance for families.',
          details: [t('checkupBody'), t('contactDisclaimer')],
          infoCards: CHILDCARE_INFO_CARDS['one-rupee-checkup'][isHi ? 'hi' : 'en'],
        },
      ];

  const highlights = isHi
    ? [
        {
          title: 'उन्नत नवजात देखभाल',
          description:
            'डॉ. शुक्ला के पास नवजात पॉइंट-ऑफ-केयर अल्ट्रासाउंड (NEOPOCUS) में विशेष प्रशिक्षण है, जो नवजात गहन देखभाल में शीघ्र, बेडसाइड नैदानिक निर्णय लेने में सहायक होता है:',
          items: [
            'फेफड़ों का अल्ट्रासाउंड (Lung ultrasound)',
            'फंक्शनल इकोकार्डियोग्राफी',
            'क्रेनियल अल्ट्रासाउंड',
            'एब्डॉमिनल व वैस्कुलर अल्ट्रासाउंड',
          ],
        },
        {
          title: 'भावी चिकित्सकों का शिक्षण',
          description:
            'नैदानिक अभ्यास के साथ-साथ डॉ. शुक्ला चिकित्सा शिक्षा और बेडसाइड मार्गदर्शन के लिए गहराई से प्रतिबद्ध हैं:',
          items: [
            'एमबीबीएस विद्यार्थी',
            'बाल रोग स्नातकोत्तर',
            'एनआईसीयू फेलोज़',
            'नर्सिंग कर्मी',
          ],
        },
        {
          title: 'हर बच्चा स्वस्थ कल का अधिकारी है',
          description:
            'बिलासपुर में परिवारों के लिए समय पर और सम्मानजनक बाल चिकित्सा मार्गदर्शन पर केंद्रित मूल मूल्य:',
          items: [
            'सुलभता — समय पर चिकित्सा मार्गदर्शन',
            'निवारक स्वास्थ्य देखभाल — शीघ्र पहचान',
            'अभिभावक शिक्षा — परिवारों का सशक्तिकरण',
          ],
        },
      ]
    : [
        {
          title: 'Advanced Neonatal Care',
          description:
            'Dr. Shukla holds specialized training in Neonatal Point-of-Care Ultrasound (NEOPOCUS), supporting timely bedside clinical assessment in neonatal care:',
          items: [
            'Lung ultrasound',
            'Functional echocardiography',
            'Cranial ultrasound',
            'Abdominal & vascular ultrasound',
          ],
        },
        {
          title: 'Teaching Future Doctors',
          description:
            'Alongside clinical care, Dr. Shukla is dedicated to medical education and bedside mentorship across care teams:',
          items: [
            'MBBS students',
            'Paediatric postgraduates',
            'NICU fellows',
            'Nursing professionals',
          ],
        },
        {
          title: 'Every Child Deserves a Healthier Tomorrow',
          description:
            'Guided by core healthcare values focused on dignified, family-centred pediatric support in Bilaspur:',
          items: [
            'Accessibility — timely medical guidance',
            'Preventive healthcare — early recognition',
            'Parent education — empowering families',
          ],
        },
      ];

  return (
    <div className="relative bg-[#FAF8F5]">
      <ChildcareAmbientBackground />

      <ChildcareEditorialHero
        eyebrow={t('heroEyebrow')}
        leftHeadline={t('heroLeftHeadline')}
        rightHeadline={t('heroRightHeadline')}
        doctorName={t('aboutTitle')}
        doctorRole={t('aboutRole')}
        tagline={t('heroTagline')}
        photoPlaceholder={t('doctorPhotoCaption')}
        hasPortrait={hasPortrait}
      />

      <LittleStepsJourney
        chapters={chapters}
        moreInfoLabel={common('learnMore')}
      />

      {/* Clinical, Academic & Philosophy Highlights */}
      <section className="relative z-10 py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {highlights.map((block) => (
            <div
              key={block.title}
              className="rounded-3xl bg-white/85 backdrop-blur-sm border border-[#602D91]/12 p-7 shadow-[0_12px_36px_-18px_rgba(96,45,145,0.18)]"
            >
              <h2 className="font-serif text-2xl text-[#602D91] leading-snug mb-3">
                {block.title}
              </h2>
              <p className="text-sm text-[#4A4458] leading-relaxed mb-4">
                {block.description}
              </p>
              <ul className="space-y-2 text-sm text-[#29233D]">
                {block.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#602D91] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Qualifications & Academic Journey Infinite 3D Carousel */}
      <QualificationCarousel
        eyebrow=""
        heading={t('qualTitle')}
        note=""
        items={DOCTOR_QUALIFICATIONS[isHi ? 'hi' : 'en'].filter((q) => !q.isPlaceholder)}
        pauseLabel={isHi ? 'रोकें' : 'Pause'}
        playLabel={isHi ? 'चलाएं' : 'Play'}
        placeholderBadge=""
      />

      <SundayInitiativeBanner
        badgeText={isHi ? 'हर रविवार' : 'Every Sunday'}
        headlineLine1={isHi ? 'एक छोटा सिक्का।' : 'A Little Coin.'}
        headlineLine2={isHi ? 'एक बड़ा उद्देश्य।' : 'A Greater Purpose.'}
        subheading={isHi ? '₹1 रविवार पहल' : '₹1 Sunday Initiative'}
        description={
          isHi
            ? 'प्रत्येक रविवार — शशि गोपाल हेल्थ केयर, बिलासपुर में।'
            : 'Every Sunday at Shashi Gopal Health Care, Bilaspur.'
        }
        disclaimer={common('informationalNotice')}
        contactLabel={t('contactTitle')}
        articlesLabel={t('awarenessArticlesTitle')}
        coinAltFront={isHi ? 'भारतीय ₹1 सिक्का' : 'Indian ₹1 silver coin'}
        coinAltBack={isHi ? 'भारतीय ₹1 सिक्का (अशोक स्तंभ)' : 'Indian ₹1 coin obverse'}
      />
    </div>
  );
}
