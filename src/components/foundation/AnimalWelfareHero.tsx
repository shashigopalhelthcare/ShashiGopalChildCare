'use client';

import { ArrowDown, ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Container } from '@/components/ui/Section';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { QuickEventLinks } from '@/components/programs/QuickEventLinks';

interface AnimalWelfareHeroProps {
  backLabel: string;
  eyebrow: string;
  headlinePart1: string;
  headlinePart2: string;
  description: string;
  exploreCta: string;
  upcomingLabel?: string;
  pastLabel?: string;
}

export function AnimalWelfareHero({
  backLabel,
  eyebrow,
  headlinePart1,
  headlinePart2,
  description,
  exploreCta,
  upcomingLabel,
  pastLabel,
}: AnimalWelfareHeroProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';

  const scrollToPrograms = () => {
    document
      .getElementById('initiative-programs')
      ?.scrollIntoView({ behavior: isMinimal ? 'auto' : 'smooth' });
  };

  return (
    <section className="relative overflow-hidden bg-[#FAF8F5] pb-10 pt-8 md:pb-12 md:pt-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 55% at 80% 35%, rgba(221, 232, 216, 0.7), transparent 72%)',
        }}
      />
      <Container className="relative z-10">
        <Link
          href="/foundation"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#245B42] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </Link>

        <div className="max-w-3xl space-y-4">
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7A5416]">
              {eyebrow}
            </p>
          ) : null}
          <h1
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            className="text-4xl font-normal leading-[1.08] tracking-tight text-[#243746] sm:text-5xl lg:text-[3.4rem]"
          >
            <span className="block">{headlinePart1}</span>
            <span className="block text-[#245B42]">{headlinePart2}</span>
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
                accentHex="#245B42"
              />
            ) : (
              <button
                type="button"
                onClick={scrollToPrograms}
                className="inline-flex items-center gap-2 rounded-full bg-[#245B42] px-6 py-3 text-sm font-semibold text-[#FAF8F5] shadow-sm transition-colors hover:bg-[#19422F]"
              >
                <span>{exploreCta}</span>
                <ArrowDown className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
