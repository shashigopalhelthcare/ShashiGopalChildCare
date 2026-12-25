'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowLeft, Sparkles } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Container } from '@/components/ui/Section';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { QuickEventLinks } from '@/components/programs/QuickEventLinks';

interface CleanlinessHeroProps {
  backLabel: string;
  eyebrow: string;
  headlinePart1: string;
  headlinePart2: string;
  description: string;
  exploreCta: string;
  isHi: boolean;
  upcomingLabel?: string;
  pastLabel?: string;
}

export function CleanlinessHero({
  backLabel,
  eyebrow,
  headlinePart1,
  headlinePart2,
  description,
  exploreCta,
  isHi,
  upcomingLabel,
  pastLabel,
}: CleanlinessHeroProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';
  const [cleaned, setCleaned] = useState(true);

  const scrollToPrograms = () => {
    document
      .getElementById('initiative-programs')
      ?.scrollIntoView({ behavior: isMinimal ? 'auto' : 'smooth' });
  };

  return (
    <section className="relative overflow-hidden bg-[#FAF8F5] pb-10 pt-8 md:pb-14 md:pt-12">
      <Container className="relative z-10">
        <Link
          href="/foundation"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#174C49] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </Link>

        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-7">
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#174C49]">
                {eyebrow}
              </p>
            ) : null}
            <h1
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-4xl font-normal leading-[1.08] tracking-tight text-[#243746] sm:text-5xl lg:text-[3.4rem]"
            >
              <span className="block">{headlinePart1}</span>
              <span className="block text-[#174C49]">{headlinePart2}</span>
            </h1>
            <p className="max-w-[54ch] text-base leading-relaxed text-[#485665] sm:text-lg">
              {description}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {upcomingLabel && pastLabel ? (
                <QuickEventLinks
                  sectionId="initiative-programs"
                  upcomingLabel={upcomingLabel}
                  pastLabel={pastLabel}
                  accentHex="#174C49"
                />
              ) : (
                <button
                  type="button"
                  onClick={scrollToPrograms}
                  className="inline-flex items-center gap-2 rounded-full bg-[#174C49] px-6 py-3 text-sm font-semibold text-[#FAF8F5] shadow-sm transition-colors hover:bg-[#103836]"
                >
                  <span>{exploreCta}</span>
                  <ArrowDown className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setCleaned((c) => !c)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#174C49]/25 bg-white px-4 py-2.5 text-xs font-semibold text-[#174C49] transition-colors hover:bg-[#DDE8D8]/40"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {cleaned
                    ? isHi
                      ? 'पहले की स्थिति देखें'
                      : 'Compare Before Sweep'
                    : isHi
                      ? 'स्वच्छ रूपांतरण देखें'
                      : 'Sweep to Clean'}
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Clean-to-Dirty Sweeping Transformation Scene */}
          <div className="relative flex items-center justify-center py-4 lg:col-span-5">
            <div className="relative w-full max-w-[340px] overflow-hidden rounded-2xl border border-[#174C49]/15 bg-[#DDE8D8]/45 p-5">
              <svg viewBox="0 0 280 210" fill="none" aria-hidden="true" className="h-auto w-full">
                {/* Clean Park Bench & Trees */}
                <rect x="0" y="160" width="280" height="50" fill="#DDE8D8" />
                <circle cx="56" cy="96" r="34" fill="#245B42" fillOpacity="0.82" />
                <rect x="52" y="126" width="8" height="36" fill="#6D4F34" />
                <circle cx="222" cy="102" r="28" fill="#4C7240" fillOpacity="0.82" />
                <rect x="218" y="126" width="8" height="36" fill="#6D4F34" />
                {/* Segregation Bins */}
                <rect x="116" y="126" width="20" height="34" rx="3" fill="#245B42" />
                <rect x="144" y="126" width="20" height="34" rx="3" fill="#2B5B84" />

                {/* Scattered Litter (fades & moves to bins when cleaned) */}
                <motion.g
                  animate={
                    cleaned
                      ? { opacity: 0, y: -12, scale: 0.6 }
                      : { opacity: 1, y: 0, scale: 1 }
                  }
                  transition={{ duration: isMinimal ? 0.01 : 0.65, ease: [0.22, 1, 0.36, 1] }}
                >
                  <circle cx="42" cy="176" r="5" fill="#9B7B54" />
                  <rect x="86" y="172" width="12" height="7" rx="2" fill="#8C6B48" />
                  <circle cx="196" cy="178" r="6" fill="#A38158" />
                  <rect x="234" y="170" width="11" height="8" rx="2" fill="#7D6A4A" />
                </motion.g>
              </svg>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
