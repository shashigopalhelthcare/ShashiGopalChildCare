'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';

interface ChildcareEditorialHeroProps {
  eyebrow: string;
  leftHeadline: string;
  rightHeadline: string;
  doctorName: string;
  doctorRole: string;
  tagline?: string;
  photoPlaceholder: string;
  hasPortrait: boolean;
}

function FootprintSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 52"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Heel & Sole */}
      <path
        d="M18 16 C12 16, 9 22, 10 29 C11 35, 11 42, 14 46 C17 49, 22 48, 24 44 C26 39, 25 32, 26 26 C27 20, 24 16, 18 16 Z"
        fill="#4E2A5E"
        opacity="0.22"
      />
      {/* Toes */}
      <circle cx="11" cy="11" r="2.2" fill="#4E2A5E" opacity="0.26" />
      <circle cx="16" cy="8.5" r="2.4" fill="#4E2A5E" opacity="0.26" />
      <circle cx="21" cy="9" r="2.2" fill="#4E2A5E" opacity="0.26" />
      <circle cx="25.5" cy="11.5" r="1.9" fill="#4E2A5E" opacity="0.26" />
      <circle cx="28.5" cy="15" r="1.6" fill="#4E2A5E" opacity="0.26" />
    </svg>
  );
}

export function ChildcareEditorialHero({
  eyebrow,
  leftHeadline,
  rightHeadline,
  doctorName,
  doctorRole,
  tagline,
  photoPlaceholder,
  hasPortrait,
}: ChildcareEditorialHeroProps) {
  const { tier } = useAdaptiveMotion();
  const rootRef = useRef<HTMLElement | null>(null);
  const circleRef = useRef<HTMLDivElement | null>(null);
  const portraitMaskRef = useRef<HTMLDivElement | null>(null);
  const identityRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || tier === 'minimal') return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const leftWords = root.querySelectorAll('.hero-left-word');
      const rightWords = root.querySelectorAll('.hero-right-word');
      const footprints = root.querySelectorAll('.hero-footprint');

      const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });

      if (circleRef.current) {
        tl.fromTo(
          circleRef.current,
          { scale: tier === 'lightweight' ? 0.92 : 0.78, opacity: 0 },
          { scale: 1, opacity: 1, duration: tier === 'lightweight' ? 0.55 : 0.85 },
          0
        );
      }

      if (portraitMaskRef.current) {
        const portraitImg = portraitMaskRef.current.querySelector('img');
        tl.fromTo(
          portraitMaskRef.current,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9 },
          0.08
        );
        if (portraitImg) {
          tl.fromTo(
            portraitImg,
            { scale: 1.08, y: 12 },
            { scale: 1, y: 0, duration: 0.95 },
            0.08
          );
        }
      }

      if (leftWords.length > 0) {
        tl.fromTo(
          leftWords,
          { yPercent: 110 },
          { yPercent: 0, duration: 0.8, stagger: 0.08 },
          0.12
        );
      }

      if (rightWords.length > 0) {
        tl.fromTo(
          rightWords,
          { yPercent: 110 },
          { yPercent: 0, duration: 0.8, stagger: 0.08 },
          0.22
        );
      }

      if (footprints.length > 0) {
        tl.fromTo(
          footprints,
          { opacity: 0, scale: 0.82 },
          { opacity: 1, scale: 1, duration: 0.5, stagger: 0.1 },
          0.35
        );
      }

      if (identityRef.current) {
        const identityLines = identityRef.current.querySelectorAll('.hero-identity-line');
        if (identityLines.length > 0) {
          tl.fromTo(
            identityLines,
            { yPercent: 110 },
            { yPercent: 0, duration: 0.78, stagger: 0.08 },
            0.36
          );
        }
      }

      // Subtle layered parallax only on enhanced tier
      if (tier === 'enhanced' && portraitMaskRef.current) {
        gsap.to(portraitMaskRef.current, {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      if (tier === 'enhanced' && circleRef.current) {
        gsap.to(circleRef.current, {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    });

    return () => mm.revert();
  }, [tier]);

  const leftWordsList = leftHeadline.split(' ');
  const rightWordsList = rightHeadline.split(' ');

  return (
    <section
      ref={rootRef}
      data-theme="childcare"
      className="relative z-10 overflow-hidden bg-transparent pb-10 pt-8 md:pb-14 md:pt-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.14em] text-purple">
          {eyebrow}
        </p>

        {/* Editorial Tri-Column Centerpiece */}
        <div className="relative grid items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Left Oversized Headline */}
          <div className="order-1 text-center lg:col-span-4 lg:text-right">
            <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.08] tracking-tight text-navy sm:text-5xl xl:text-[3.75rem]">
              {leftWordsList.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="mr-[0.26em] inline-block overflow-hidden align-bottom last:mr-0"
                >
                  <span className="hero-left-word inline-block">{word}</span>
                </span>
              ))}
            </h1>
          </div>

          {/* Central Portrait + Lavender Circle + Sequential Footprints */}
          <div className="relative order-2 mx-auto flex w-full max-w-[340px] items-center justify-center py-4 lg:col-span-4">
            {/* Lavender Circle */}
            <div
              ref={circleRef}
              aria-hidden="true"
              className="absolute h-72 w-72 rounded-full bg-[#E5DCF0] sm:h-80 sm:w-80"
            />

            {/* Sequential Infant Footprints */}
            <FootprintSvg className="hero-footprint absolute -left-3 bottom-12 h-10 w-7 -rotate-12" />
            <FootprintSvg className="hero-footprint absolute -left-7 bottom-24 h-9 w-6 -rotate-6" />
            <FootprintSvg className="hero-footprint absolute -right-4 top-10 h-10 w-7 rotate-12" />

            {/* Portrait Mask Container */}
            <div
              ref={portraitMaskRef}
              className="relative z-10 aspect-[3/4] w-64 overflow-hidden rounded-t-full sm:w-72"
            >
              {hasPortrait ? (
                <Image
                  src="/images/dr-shukla-hero.webp"
                  alt={doctorName}
                  fill
                  priority
                  sizes="(max-width: 768px) 260px, 300px"
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center border border-dashed border-purple/30 bg-ivory/75 p-6 text-center">
                  <span className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-purple">
                    Dr. Roshan Shukla
                  </span>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {photoPlaceholder}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Oversized Headline */}
          <div className="order-3 text-center lg:col-span-4 lg:text-left">
            <p className="font-[family-name:var(--font-display)] text-4xl font-semibold italic leading-[1.08] tracking-tight text-purple sm:text-5xl xl:text-[3.75rem]">
              {rightWordsList.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="mr-[0.26em] inline-block overflow-hidden pr-1.5 align-bottom last:mr-0"
                >
                  <span className="hero-right-word inline-block">{word}</span>
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* Doctor Name, Specialization & Academic Identity Beneath Portrait */}
        <div
          ref={identityRef}
          className="mx-auto mt-6 max-w-2xl border-t border-purple/15 pt-5 text-center"
        >
          <div className="overflow-hidden pb-[0.08em] -mb-[0.08em]">
            <p className="hero-identity-line font-[family-name:var(--font-display)] text-2xl font-semibold text-navy sm:text-3xl">
              {doctorName}
            </p>
          </div>
          <div className="mt-1.5 overflow-hidden pb-[0.08em] -mb-[0.08em]">
            <p className="hero-identity-line text-sm font-medium tracking-wide text-purple sm:text-base">
              {doctorRole}
            </p>
          </div>
          {tagline ? (
            <div className="mt-1.5 overflow-hidden pb-[0.08em] -mb-[0.08em]">
              <p className="hero-identity-line text-xs italic text-ink-muted sm:text-sm">
                {tagline}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
