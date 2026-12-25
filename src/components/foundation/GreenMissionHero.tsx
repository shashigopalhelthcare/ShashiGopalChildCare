'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Container } from '@/components/ui/Section';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { QuickEventLinks } from '@/components/programs/QuickEventLinks';

interface GreenMissionHeroProps {
  backLabel: string;
  eyebrow: string;
  headlinePart1: string;
  headlinePart2: string;
  description: string;
  exploreCta: string;
  upcomingLabel?: string;
  pastLabel?: string;
}

export function GreenMissionHero({
  backLabel,
  eyebrow,
  headlinePart1,
  headlinePart2,
  description,
  exploreCta,
  upcomingLabel,
  pastLabel,
}: GreenMissionHeroProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';
  const rootRef = useRef<HTMLElement | null>(null);
  const trunkRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || isMinimal) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const words = root.querySelectorAll<HTMLElement>('.gm-hero-word');
      const canopy = root.querySelectorAll<SVGElement>('.gm-canopy');
      const leaves = root.querySelectorAll<SVGElement>('.gm-floating-leaf');

      const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
      if (words.length > 0) {
        tl.fromTo(words, { yPercent: 110 }, { yPercent: 0, duration: 0.78, stagger: 0.08 }, 0.05);
      }

      if (trunkRef.current) {
        const len = trunkRef.current.getTotalLength();
        gsap.set(trunkRef.current, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(trunkRef.current, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.out' }, 0.1);
      }

      if (canopy.length > 0) {
        tl.fromTo(
          canopy,
          { scale: 0, opacity: 0, transformOrigin: 'center bottom' },
          { scale: 1, opacity: 1, duration: 0.75, stagger: 0.12, ease: 'back.out(1.3)' },
          0.55
        );
      }

      if (leaves.length > 0) {
        gsap.to(leaves, {
          y: -8,
          rotation: 8,
          duration: 3.4,
          stagger: 0.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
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
            'radial-gradient(ellipse 55% 60% at 78% 45%, rgba(221, 232, 216, 0.78), transparent 72%)',
        }}
      />
      <Container className="relative z-10">
        <Link
          href="/foundation"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B4D3E] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </Link>

        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-7">
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1B4D3E]">
                {eyebrow}
              </p>
            ) : null}
            <h1
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-4xl font-normal leading-[1.08] tracking-tight text-[#243746] sm:text-5xl lg:text-[3.4rem]"
            >
              <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                {headlinePart1.split(' ').map((w, i) => (
                  <span key={i} className="gm-hero-word mr-[0.25em] inline-block last:mr-0">
                    {w}
                  </span>
                ))}
              </span>
              <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em] text-[#1B4D3E]">
                {headlinePart2.split(' ').map((w, i) => (
                  <span key={i} className="gm-hero-word mr-[0.25em] inline-block last:mr-0">
                    {w}
                  </span>
                ))}
              </span>
            </h1>
            <p className="max-w-[54ch] text-base leading-relaxed text-[#3B4A42] sm:text-lg">
              {description}
            </p>
            <div className="pt-1">
              {upcomingLabel && pastLabel ? (
                <QuickEventLinks
                  sectionId="initiative-programs"
                  upcomingLabel={upcomingLabel}
                  pastLabel={pastLabel}
                  accentHex="#1B4D3E"
                />
              ) : (
                <button
                  type="button"
                  onClick={scrollToPrograms}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1B4D3E] px-6 py-3 text-sm font-semibold text-[#FAF8F5] shadow-sm transition-colors hover:bg-[#143A2F]"
                >
                  <span>{exploreCta}</span>
                  <ArrowDown className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Seed -> Sapling -> Growing Tree Artwork */}
          <div className="relative flex items-center justify-center py-4 lg:col-span-5">
            <div
              aria-hidden="true"
              className="absolute h-72 w-72 rounded-full bg-[#DDE8D8]/75 sm:h-80 sm:w-80"
            />
            <svg viewBox="0 0 280 260" fill="none" aria-hidden="true" className="relative z-10 h-64 w-64 sm:h-72 sm:w-72">
              <ellipse cx="140" cy="232" rx="84" ry="12" fill="#5C422B" fillOpacity="0.22" />
              <path
                ref={trunkRef}
                d="M140 232 C140 198, 136 164, 140 120 C142 100, 148 84, 140 66"
                stroke="#6D4F34"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <path
                d="M140 148 C122 132, 108 122, 96 112"
                stroke="#6D4F34"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M140 132 C158 118, 174 108, 186 96"
                stroke="#6D4F34"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <circle className="gm-canopy" cx="140" cy="68" r="38" fill="#1B4D3E" fillOpacity="0.88" />
              <circle className="gm-canopy" cx="98" cy="102" r="30" fill="#4C7240" fillOpacity="0.88" />
              <circle className="gm-canopy" cx="182" cy="96" r="32" fill="#5E8C52" fillOpacity="0.88" />
              <circle className="gm-canopy" cx="140" cy="100" r="28" fill="#73985B" fillOpacity="0.9" />
              <path
                className="gm-floating-leaf"
                d="M52 74 C60 66, 72 68, 76 76 C68 82, 56 80, 52 74 Z"
                fill="#73985B"
              />
              <path
                className="gm-floating-leaf"
                d="M214 58 C222 50, 234 52, 238 60 C230 66, 218 64, 214 58 Z"
                fill="#4C7240"
              />
            </svg>
          </div>
        </div>
      </Container>
    </section>
  );
}
