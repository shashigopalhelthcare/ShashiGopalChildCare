'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Container } from '@/components/ui/Section';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { QuickEventLinks } from '@/components/programs/QuickEventLinks';

interface BloodDonationHeroProps {
  backLabel: string;
  eyebrow: string;
  headlinePart1: string;
  headlinePart2: string;
  description: string;
  exploreCta: string;
  upcomingLabel?: string;
  pastLabel?: string;
}

export function BloodDonationHero({
  backLabel,
  eyebrow,
  headlinePart1,
  headlinePart2,
  description,
  exploreCta,
  upcomingLabel,
  pastLabel,
}: BloodDonationHeroProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';
  const rootRef = useRef<HTMLElement | null>(null);
  const dropletRef = useRef<HTMLDivElement | null>(null);
  const pulsePathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || isMinimal) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const words = root.querySelectorAll<HTMLElement>('.bd-hero-word');
      const sub = root.querySelector<HTMLElement>('.bd-hero-sub');
      const cta = root.querySelector<HTMLElement>('.bd-hero-cta');

      const introTl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });

      if (words.length > 0) {
        introTl.fromTo(
          words,
          { yPercent: 110 },
          { yPercent: 0, duration: 0.78, stagger: 0.08 },
          0.05
        );
      }

      if (sub) {
        introTl.fromTo(
          sub,
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.75 },
          0.22
        );
      }

      if (cta) {
        introTl.fromTo(
          cta,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6 },
          0.34
        );
      }

      // Heartbeat pulse & ECG line animation (only while visible)
      const pulsePath = pulsePathRef.current;
      let hbTl: gsap.core.Timeline | null = null;

      if (pulsePath && dropletRef.current) {
        const len = pulsePath.getTotalLength();
        gsap.set(pulsePath, { strokeDasharray: len, strokeDashoffset: len });

        hbTl = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
        hbTl
          .to(pulsePath, {
            strokeDashoffset: 0,
            duration: 1.45,
            ease: 'power2.inOut',
          })
          .to(
            dropletRef.current,
            { scale: 1.035, duration: 0.14, ease: 'power2.out' },
            0.52
          )
          .to(
            dropletRef.current,
            { scale: 1, duration: 0.16, ease: 'power2.in' },
            0.66
          )
          .to(
            dropletRef.current,
            { scale: 1.022, duration: 0.12, ease: 'power2.out' },
            0.84
          )
          .to(
            dropletRef.current,
            { scale: 1, duration: 0.24, ease: 'power2.inOut' },
            0.96
          )
          .to(
            pulsePath,
            { opacity: 0.25, duration: 0.45, ease: 'power1.out' },
            1.45
          )
          .set(pulsePath, { strokeDashoffset: len, opacity: 1 });
      }

      const io = new IntersectionObserver(
        (entries) => {
          const visible = entries[0]?.isIntersecting ?? true;
          if (!hbTl) return;
          if (visible && document.visibilityState === 'visible') {
            hbTl.play();
          } else {
            hbTl.pause();
          }
        },
        { threshold: 0.05 }
      );
      io.observe(root);

      const handleVisibility = () => {
        if (!hbTl) return;
        if (document.visibilityState === 'hidden') hbTl.pause();
        else hbTl.play();
      };
      document.addEventListener('visibilitychange', handleVisibility);

      return () => {
        io.disconnect();
        document.removeEventListener('visibilitychange', handleVisibility);
        hbTl?.kill();
      };
    });

    return () => mm.revert();
  }, [isMinimal]);

  const scrollToPrograms = () => {
    const el = document.getElementById('blood-programs');
    if (el) {
      el.scrollIntoView({ behavior: isMinimal ? 'auto' : 'smooth' });
    }
  };

  const part1Words = headlinePart1.split(' ');
  const part2Words = headlinePart2.split(' ');

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden bg-[#FAF8F5] pb-10 pt-8 md:pb-14 md:pt-12"
    >
      {/* Subtle Ambient Soft Rose & Ivory Radial Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 52% 60% at 76% 48%, rgba(244, 228, 231, 0.85), transparent 72%), radial-gradient(ellipse 40% 50% at 12% 18%, rgba(140, 32, 56, 0.05), transparent 70%)',
        }}
      />

      <Container className="relative z-10">
        <Link
          href="/foundation"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#245B42] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>

        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="space-y-4 lg:col-span-7">
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C2038]">
                {eyebrow}
              </p>
            ) : null}

            <h1
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-4xl font-normal leading-[1.08] tracking-tight text-[#29233D] sm:text-5xl lg:text-[3.5rem]"
            >
              <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                {part1Words.map((word, idx) => (
                  <span
                    key={`p1-${idx}`}
                    className="bd-hero-word mr-[0.26em] inline-block last:mr-0"
                  >
                    {word}
                  </span>
                ))}
              </span>
              <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em] text-[#8C2038]">
                {part2Words.map((word, idx) => (
                  <span
                    key={`p2-${idx}`}
                    className="bd-hero-word mr-[0.26em] inline-block last:mr-0"
                  >
                    {word}
                  </span>
                ))}
              </span>
            </h1>

            <div className="overflow-hidden pb-[0.06em] -mb-[0.06em]">
              <p className="bd-hero-sub max-w-[52ch] text-base leading-relaxed text-[#29233D]/80 sm:text-lg">
                {description}
              </p>
            </div>

            <div className="bd-hero-cta pt-1">
              {upcomingLabel && pastLabel ? (
                <QuickEventLinks
                  sectionId="blood-programs"
                  upcomingLabel={upcomingLabel}
                  pastLabel={pastLabel}
                  accentHex="#8C2038"
                />
              ) : (
                <button
                  type="button"
                  onClick={scrollToPrograms}
                  className="inline-flex items-center gap-2 rounded-full bg-[#8C2038] px-6 py-3 text-sm font-semibold text-[#FAF8F5] shadow-[0_10px_24px_-8px_rgba(140,32,56,0.45)] transition-colors hover:bg-[#6E172B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C2038]"
                >
                  <span>{exploreCta}</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Right Centerpiece: Realistic Crimson Blood Droplet + Heartbeat Line */}
          <div className="relative flex items-center justify-center py-4 lg:col-span-5">
            {/* Soft Rose Halo */}
            <div
              aria-hidden="true"
              className="absolute h-72 w-72 rounded-full bg-[#F4E4E7]/85 sm:h-80 sm:w-80"
            />

            <div
              ref={dropletRef}
              className="relative z-10 flex h-64 w-72 items-center justify-center sm:h-72 sm:w-80"
            >
              <svg
                viewBox="0 0 320 280"
                fill="none"
                aria-hidden="true"
                className="h-full w-full overflow-visible"
              >
                <defs>
                  <radialGradient
                    id="crimson-droplet"
                    cx="38%"
                    cy="42%"
                    r="62%"
                    fx="34%"
                    fy="36%"
                  >
                    <stop offset="0%" stopColor="#D6415E" />
                    <stop offset="48%" stopColor="#8C2038" />
                    <stop offset="100%" stopColor="#4F0E1D" />
                  </radialGradient>
                  <linearGradient id="ecg-glow" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FAF8F5" stopOpacity="0.2" />
                    <stop offset="50%" stopColor="#FAF8F5" stopOpacity="0.98" />
                    <stop offset="100%" stopColor="#FAF8F5" stopOpacity="0.2" />
                  </linearGradient>
                </defs>

                {/* Ground Shadow */}
                <ellipse
                  cx="160"
                  cy="248"
                  rx="62"
                  ry="10"
                  fill="#29233D"
                  fillOpacity="0.14"
                />

                {/* 3D Shaded Crimson Blood Droplet */}
                <path
                  d="M160 24 C160 24, 240 124, 240 170 C240 214, 204 244, 160 244 C116 244, 80 214, 80 170 C80 124, 160 24, 160 24 Z"
                  fill="url(#crimson-droplet)"
                />

                {/* Subtle Specular Highlight on Upper-Left Curve */}
                <path
                  d="M126 118 C112 142, 108 168, 118 192"
                  stroke="#FAF8F5"
                  strokeOpacity="0.32"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle cx="132" cy="102" r="4" fill="#FAF8F5" fillOpacity="0.38" />

                {/* Subtle Static Base Heartbeat Guide */}
                <path
                  d="M14 166 L96 166 L114 166 L126 132 L144 202 L162 114 L178 186 L192 166 L306 166"
                  stroke="#8C2038"
                  strokeOpacity="0.22"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Animated Heartbeat Line Passing Through Droplet */}
                <path
                  ref={pulsePathRef}
                  d="M14 166 L96 166 L114 166 L126 132 L144 202 L162 114 L178 186 L192 166 L306 166"
                  stroke="url(#ecg-glow)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
