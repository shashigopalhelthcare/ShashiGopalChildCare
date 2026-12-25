'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Container } from '@/components/ui/Section';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { QuickEventLinks } from '@/components/programs/QuickEventLinks';

interface HealthCampsHeroProps {
  backLabel: string;
  eyebrow: string;
  headlinePart1: string;
  headlinePart2: string;
  description: string;
  exploreCta: string;
  upcomingLabel?: string;
  pastLabel?: string;
}

export function HealthCampsHero({
  backLabel,
  eyebrow,
  headlinePart1,
  headlinePart2,
  description,
  exploreCta,
  upcomingLabel,
  pastLabel,
}: HealthCampsHeroProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';
  const rootRef = useRef<HTMLElement | null>(null);
  const ecgRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || isMinimal) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const words = root.querySelectorAll<HTMLElement>('.hc-hero-word');
      gsap.fromTo(
        words,
        { yPercent: 110 },
        { yPercent: 0, duration: 0.78, stagger: 0.08, ease: 'power3.inOut' }
      );

      if (ecgRef.current) {
        const len = ecgRef.current.getTotalLength();
        gsap.set(ecgRef.current, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(ecgRef.current, {
          strokeDashoffset: 0,
          duration: 1.8,
          repeat: -1,
          repeatDelay: 1.2,
          ease: 'power2.inOut',
        });
      }
    });

    return () => mm.revert();
  }, [isMinimal]);

  const scrollToPrograms = () => {
    document
      .getElementById('initiative-programs')
      ?.scrollIntoView({ behavior: isMinimal ? 'auto' : 'smooth' });
  };

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden bg-[#FAF8F5] pb-10 pt-8 md:pb-14 md:pt-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 52% 60% at 78% 48%, rgba(226, 236, 246, 0.85), transparent 72%), radial-gradient(ellipse 40% 50% at 12% 20%, rgba(96, 45, 145, 0.06), transparent 70%)',
        }}
      />
      <Container className="relative z-10">
        <Link
          href="/foundation"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2B5B84] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </Link>

        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-7">
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#602D91]">
                {eyebrow}
              </p>
            ) : null}
            <h1
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-4xl font-normal leading-[1.08] tracking-tight text-[#243746] sm:text-5xl lg:text-[3.4rem]"
            >
              <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                {headlinePart1.split(' ').map((w, i) => (
                  <span key={i} className="hc-hero-word mr-[0.25em] inline-block last:mr-0">
                    {w}
                  </span>
                ))}
              </span>
              <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em] text-[#2B5B84]">
                {headlinePart2.split(' ').map((w, i) => (
                  <span key={i} className="hc-hero-word mr-[0.25em] inline-block last:mr-0">
                    {w}
                  </span>
                ))}
              </span>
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
                  accentHex="#2B5B84"
                />
              ) : (
                <button
                  type="button"
                  onClick={scrollToPrograms}
                  className="inline-flex items-center gap-2 rounded-full bg-[#2B5B84] px-6 py-3 text-sm font-semibold text-[#FAF8F5] shadow-sm transition-colors hover:bg-[#1E4466]"
                >
                  <span>{exploreCta}</span>
                  <ArrowDown className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Stethoscope & Protective Care Heartbeat Artwork */}
          <div className="relative flex items-center justify-center py-4 lg:col-span-5">
            <div
              aria-hidden="true"
              className="absolute h-72 w-72 rounded-full bg-[#E6EFF7] sm:h-80 sm:w-80"
            />
            <svg viewBox="0 0 280 260" fill="none" aria-hidden="true" className="relative z-10 h-64 w-64 sm:h-72 sm:w-72">
              <circle cx="140" cy="130" r="88" stroke="#602D91" strokeOpacity="0.14" strokeWidth="2" />
              {/* Stethoscope Ear-tubes & Chestpiece */}
              <path
                d="M96 58 V108 C96 138, 120 156, 140 156 C160 156, 184 138, 184 108 V58"
                stroke="#2B5B84"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M140 156 V188 C140 202, 152 210, 168 210 C184 210, 198 198, 198 178"
                stroke="#2B5B84"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle cx="198" cy="168" r="18" fill="#602D91" fillOpacity="0.14" stroke="#602D91" strokeWidth="4" />
              <circle cx="198" cy="168" r="7" fill="#602D91" />
              {/* Heartbeat Pulse Line */}
              <path
                ref={ecgRef}
                d="M28 128 L88 128 L104 128 L116 98 L134 156 L152 88 L168 142 L182 128 L252 128"
                stroke="#602D91"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </Container>
    </section>
  );
}
