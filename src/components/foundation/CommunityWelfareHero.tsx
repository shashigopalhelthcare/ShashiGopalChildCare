'use client';

import { motion } from 'motion/react';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Container } from '@/components/ui/Section';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { QuickEventLinks } from '@/components/programs/QuickEventLinks';

interface CommunityWelfareHeroProps {
  backLabel: string;
  eyebrow: string;
  headlinePart1: string;
  headlinePart2: string;
  description: string;
  exploreCta: string;
  upcomingLabel?: string;
  pastLabel?: string;
}

export function CommunityWelfareHero({
  backLabel,
  eyebrow,
  headlinePart1,
  headlinePart2,
  description,
  exploreCta,
  upcomingLabel,
  pastLabel,
}: CommunityWelfareHeroProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';

  const scrollToPrograms = () => {
    document
      .getElementById('initiative-programs')
      ?.scrollIntoView({ behavior: isMinimal ? 'auto' : 'smooth' });
  };

  return (
    <section className="relative overflow-hidden bg-[#FAF8F5] pb-10 pt-8 md:pb-14 md:pt-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 55% 60% at 78% 48%, rgba(244, 224, 212, 0.72), transparent 72%)',
        }}
      />
      <Container className="relative z-10">
        <Link
          href="/foundation"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B85337] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </Link>

        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-7">
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B85337]">
                {eyebrow}
              </p>
            ) : null}
            <h1
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-4xl font-normal leading-[1.08] tracking-tight text-[#243746] sm:text-5xl lg:text-[3.4rem]"
            >
              <span className="block">{headlinePart1}</span>
              <span className="block text-[#B85337]">{headlinePart2}</span>
            </h1>
            <p className="max-w-[54ch] text-base leading-relaxed text-[#485665] sm:text-lg">
              {description}
            </p>
            <div className="pt-1">
              {upcomingLabel && pastLabel ? (
                <QuickEventLinks
                  sectionId="initiative-programs"
                  upcomingLabel={upcomingLabel}
                  pastLabel={pastLabel}
                  accentHex="#B85337"
                />
              ) : (
                <button
                  type="button"
                  onClick={scrollToPrograms}
                  className="inline-flex items-center gap-2 rounded-full bg-[#B85337] px-6 py-3 text-sm font-semibold text-[#FAF8F5] shadow-sm transition-colors hover:bg-[#964028]"
                >
                  <span>{exploreCta}</span>
                  <ArrowDown className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Connecting Hands & Collective Compassion Artwork */}
          <div className="relative flex items-center justify-center py-4 lg:col-span-5">
            <div
              aria-hidden="true"
              className="absolute h-72 w-72 rounded-full bg-[#F4E0D4]/80 sm:h-80 sm:w-80"
            />
            <svg viewBox="0 0 280 260" fill="none" aria-hidden="true" className="relative z-10 h-64 w-64 sm:h-72 sm:w-72">
              <motion.circle
                cx="140"
                cy="130"
                r="86"
                stroke="#D6A55D"
                strokeOpacity="0.45"
                strokeWidth="2"
                strokeDasharray="6 8"
                animate={isMinimal ? undefined : { rotate: 360 }}
                transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '140px 130px' }}
              />
              {/* Left & Right Reaching Hands Forming Circle of Support */}
              <motion.path
                d="M44 136 C74 118, 102 122, 126 142 C134 148, 146 148, 154 140"
                stroke="#B85337"
                strokeWidth="12"
                strokeLinecap="round"
                initial={isMinimal ? false : { x: -14, opacity: 0.4 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M236 124 C206 142, 178 138, 154 118 C146 112, 134 112, 126 120"
                stroke="#245B42"
                strokeWidth="12"
                strokeLinecap="round"
                initial={isMinimal ? false : { x: 14, opacity: 0.4 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
              <circle cx="140" cy="130" r="14" fill="#D6A55D" fillOpacity="0.85" />
            </svg>
          </div>
        </div>
      </Container>
    </section>
  );
}
