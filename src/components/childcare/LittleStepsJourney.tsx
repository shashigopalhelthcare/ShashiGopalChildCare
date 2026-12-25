'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import type { InfoCardItem } from '@/lib/childcare-info-cards';
import { AnimatedInfoCards } from './AnimatedInfoCards';
import { RotatingRupeeCoin } from './RotatingRupeeCoin';

export interface PathChapter {
  id: string;
  line1: string;
  line2: string;
  subtitle: string;
  imageSrc?: string;
  imageAlt?: string;
  imageShape?: 'oval' | 'arch' | 'pebble';
  details?: string[];
  infoCards?: InfoCardItem[];
}

interface LittleStepsJourneyProps {
  chapters: PathChapter[];
  moreInfoLabel: string;
}

interface BezierSeg {
  p0: [number, number];
  p1: [number, number];
  p2: [number, number];
  p3: [number, number];
}

// 4-bend wide S-curve in 1000x1480 coordinate space with compact vertical rhythm
const S_SEGMENTS: BezierSeg[] = [
  { p0: [520, 15], p1: [860, 65], p2: [860, 285], p3: [500, 360] },
  { p0: [500, 360], p1: [140, 430], p2: [140, 650], p3: [500, 730] },
  { p0: [500, 730], p1: [860, 800], p2: [860, 1020], p3: [500, 1100] },
  { p0: [500, 1100], p1: [140, 1170], p2: [140, 1390], p3: [480, 1460] },
];

const S_PATH_D = S_SEGMENTS.map((s, i) =>
  i === 0
    ? `M${s.p0[0]} ${s.p0[1]} C${s.p1[0]} ${s.p1[1]}, ${s.p2[0]} ${s.p2[1]}, ${s.p3[0]} ${s.p3[1]}`
    : `C${s.p1[0]} ${s.p1[1]}, ${s.p2[0]} ${s.p2[1]}, ${s.p3[0]} ${s.p3[1]}`
).join(' ');

function evalBezier(seg: BezierSeg, t: number): [number, number, number] {
  const u = 1 - t;
  const x =
    u * u * u * seg.p0[0] +
    3 * u * u * t * seg.p1[0] +
    3 * u * t * t * seg.p2[0] +
    t * t * t * seg.p3[0];
  const y =
    u * u * u * seg.p0[1] +
    3 * u * u * t * seg.p1[1] +
    3 * u * t * t * seg.p2[1] +
    t * t * t * seg.p3[1];

  const dx =
    3 * u * u * (seg.p1[0] - seg.p0[0]) +
    6 * u * t * (seg.p2[0] - seg.p1[0]) +
    3 * t * t * (seg.p3[0] - seg.p2[0]);
  const dy =
    3 * u * u * (seg.p1[1] - seg.p0[1]) +
    6 * u * t * (seg.p2[1] - seg.p1[1]) +
    3 * t * t * (seg.p3[1] - seg.p2[1]);

  const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(angle * 10) / 10];
}

// 26 closely-spaced alternating baby footprints along the S-curve
const DESKTOP_STEPS = Array.from({ length: 26 }, (_, idx) => {
  const segFloat = (idx / 25) * S_SEGMENTS.length;
  const segIdx = Math.min(Math.floor(segFloat), S_SEGMENTS.length - 1);
  const localT = idx === 25 ? 1 : segFloat - segIdx;
  const [cx, cy, angle] = evalBezier(S_SEGMENTS[segIdx], localT);
  const side: 'left' | 'right' = idx % 2 === 0 ? 'left' : 'right';
  const normalRad = ((angle - 90) * Math.PI) / 180 + Math.PI / 2;
  const offset = side === 'left' ? -8 : 8;
  return {
    x: Math.round((cx + Math.cos(normalRad) * offset) * 10) / 10,
    y: Math.round((cy + Math.sin(normalRad) * offset) * 10) / 10,
    rotate: angle,
    side,
  };
});

const MOBILE_STEPS = Array.from({ length: 18 }, (_, idx) => ({
  x: 18 + Math.sin(idx * 0.7) * 8,
  y: 30 + idx * 72,
  rotate: 175 + Math.cos(idx * 0.7) * 14,
  side: idx % 2 === 0 ? ('left' as const) : ('right' as const),
}));

const CUTOUT_SIZES: Record<NonNullable<PathChapter['imageShape']>, string> = {
  oval: 'w-52 sm:w-60 lg:w-[245px] aspect-[4/5]',
  arch: 'w-48 sm:w-56 lg:w-[235px] aspect-[4/5]',
  pebble: 'w-48 sm:w-56 lg:w-[240px] aspect-[4/5]',
};
const POCKET_POSITIONS = [
  'lg:left-[2%] lg:top-[2%] lg:w-[44%]',
  'lg:left-[53%] lg:top-[26.5%] lg:w-[45%]',
  'lg:left-[2%] lg:top-[51.5%] lg:w-[44%]',
  'lg:left-[53%] lg:top-[76.5%] lg:w-[45%]',
];

function FootprintMark({
  side,
  className,
}: {
  side: 'left' | 'right';
  className?: string;
}) {
  return (
    <g
      transform={side === 'right' ? 'scale(-1, 1) translate(-28, 0)' : undefined}
      className={className}
    >
      <path d="M14 13 C9 13, 7 18, 8 24 C9 29, 9 35, 11.5 38 C14 40.5, 18 39.5, 19.5 36 C21 32, 20 26, 21 21 C22 16, 19 13, 14 13 Z" />
      <circle cx="8.5" cy="9" r="1.8" />
      <circle cx="12.5" cy="7" r="2" />
      <circle cx="16.5" cy="7.5" r="1.8" />
      <circle cx="20" cy="9.5" r="1.6" />
      <circle cx="22.5" cy="12.5" r="1.3" />
    </g>
  );
}

export function LittleStepsJourney({
  chapters,
  moreInfoLabel,
}: LittleStepsJourneyProps) {
  const { tier } = useAdaptiveMotion();
  const rootRef = useRef<HTMLElement | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || tier === 'minimal') return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
      const prints = root.querySelectorAll<SVGGElement>(
        isDesktop ? '.path-print-desktop' : '.path-print-mobile'
      );
      const chapterEls = root.querySelectorAll<HTMLElement>('.path-chapter');

      const printsTl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top 78%',
          end: 'bottom 82%',
          scrub: true,
        },
      });

      prints.forEach((print, idx) => {
        const at = (idx / Math.max(prints.length - 1, 1)) * 0.88;
        gsap.set(print, {
          fill: '#DED4EA',
          opacity: 0.16,
          scale: 0.88,
          transformOrigin: 'center',
        });

        printsTl.to(
          print,
          { fill: '#602D91', opacity: 0.92, scale: 1, duration: 0.06, ease: 'none' },
          at
        );
        printsTl.to(
          print,
          { fill: '#602D91', opacity: 0.34, scale: 0.94, duration: 0.12, ease: 'none' },
          at + 0.1
        );
      });

      chapterEls.forEach((chapter) => {
        const words = chapter.querySelectorAll<HTMLElement>('.chapter-word');
        const sub = chapter.querySelector<HTMLElement>('.chapter-sub');
        const photo = chapter.querySelector<HTMLElement>('.chapter-photo');

        const chapterTl = gsap.timeline({
          defaults: { ease: 'power3.inOut' },
          scrollTrigger: {
            trigger: chapter,
            start: 'top 84%',
            once: true,
          },
        });

        if (words.length > 0) {
          gsap.set(words, { yPercent: 110 });
          chapterTl.to(
            words,
            { yPercent: 0, stagger: 0.06, duration: 0.78 },
            0
          );
        }

        if (sub) {
          gsap.set(sub, { yPercent: 100 });
          chapterTl.to(
            sub,
            { yPercent: 0, duration: 0.78 },
            0.12
          );
        }

        if (photo) {
          gsap.set(photo, {
            clipPath: 'inset(100% 0% 0% 0%)',
            scale: 1.08,
          });
          chapterTl.to(
            photo,
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1,
              duration: 0.86,
            },
            0.08
          );
        }
      });
    });

    return () => mm.revert();
  }, [tier]);

  return (
    <section
      ref={rootRef}
      data-theme="childcare"
      className="relative z-20 bg-transparent pb-24 pt-8 md:pb-36 md:pt-12"
    >
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8 lg:h-[1480px]">
        {/* Desktop Path-First S-Curve SVG Coordinate System */}
        <svg
          viewBox="0 0 1000 1480"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
        >
          <path
            d={S_PATH_D}
            stroke="#DED4EA"
            strokeOpacity="0.55"
            strokeWidth="1.6"
            strokeDasharray="6 10"
          />
          {DESKTOP_STEPS.map((step, i) => (
            <g
              key={i}
              transform={`translate(${step.x - 14}, ${step.y - 22}) rotate(${step.rotate} 14 22)`}
            >
              <FootprintMark
                side={step.side}
                className="path-print-desktop fill-[#602D91]"
              />
            </g>
          ))}
        </svg>

        {/* Mobile Narrower Curved Trail (Strict Left Corridor Clearance) */}
        <svg
          viewBox="0 0 48 1400"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1 top-0 block h-full w-12 lg:hidden"
        >
          <path
            d="M24 0 C38 180, 10 360, 24 540 C38 720, 10 900, 24 1080 C34 1220, 18 1320, 24 1400"
            stroke="#DED4EA"
            strokeOpacity="0.55"
            strokeWidth="1.5"
            strokeDasharray="5 8"
          />
          {MOBILE_STEPS.map((step, i) => (
            <g
              key={i}
              transform={`translate(${step.x}, ${step.y}) rotate(${step.rotate} 14 22) scale(0.68)`}
            >
              <FootprintMark
                side={step.side}
                className="path-print-mobile fill-[#602D91]"
              />
            </g>
          ))}
        </svg>

        {/* Chapters Placed Strictly Outside the Protected Footprint Corridor */}
        <div className="relative z-10 space-y-24 pl-14 sm:pl-16 lg:static lg:space-y-0 lg:pl-0">
          {chapters.map((chapter, idx) => {
            const pocketClass = POCKET_POSITIONS[idx] ?? POCKET_POSITIONS[0];
            const line1Words = chapter.line1.split(' ');
            const line2Words = chapter.line2.split(' ');

            return (
              <article
                key={chapter.id}
                id={chapter.id}
                className={`path-chapter flex flex-col gap-5 sm:flex-row sm:items-center lg:absolute ${
                  activeChapterId === chapter.id ? 'z-30' : 'z-10'
                } ${pocketClass}`}
              >
                <div className="min-w-0 flex-1">
                  <h2
                    style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                    className="text-4xl font-normal leading-[1.08] tracking-tight text-[#602D91] sm:text-5xl lg:text-[3rem]"
                  >
                    <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                      {line1Words.map((w, wIdx) => (
                        <span
                          key={`l1-${wIdx}`}
                          className="chapter-word mr-[0.24em] inline-block last:mr-0"
                        >
                          {w}
                        </span>
                      ))}
                    </span>
                    <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                      {line2Words.map((w, wIdx) => (
                        <span
                          key={`l2-${wIdx}`}
                          className="chapter-word mr-[0.24em] inline-block last:mr-0"
                        >
                          {w}
                        </span>
                      ))}
                    </span>
                  </h2>

                  <div className="mt-3 overflow-hidden pb-[0.06em] -mb-[0.06em]">
                    <p className="chapter-sub max-w-[30ch] text-base leading-relaxed text-[#6E6B74]">
                      {chapter.subtitle}
                    </p>
                  </div>

                  {chapter.infoCards && chapter.infoCards.length > 0 ? (
                    <AnimatedInfoCards
                      label={moreInfoLabel}
                      cards={chapter.infoCards}
                      align={idx % 2 === 0 ? 'left' : 'right'}
                      onOpenChange={(open) =>
                        setActiveChapterId((prev) =>
                          open ? chapter.id : prev === chapter.id ? null : prev
                        )
                      }
                    />
                  ) : null}
                </div>

                {chapter.imageSrc ? (
                  <div className="chapter-photo relative shrink-0 self-start sm:self-center">
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-4 top-6 -z-10 rounded-[46%_54%_52%_48%/52%_46%_54%_48%] bg-[#F2ECF8]"
                    />
                    <div
                      style={{
                        WebkitMaskImage:
                          'linear-gradient(to bottom, black 82%, transparent 100%)',
                        maskImage:
                          'linear-gradient(to bottom, black 82%, transparent 100%)',
                      }}
                      className={`relative ${
                        CUTOUT_SIZES[chapter.imageShape ?? 'oval']
                      }`}
                    >
                      <Image
                        src={chapter.imageSrc}
                        alt={chapter.imageAlt ?? chapter.line1}
                        fill
                        sizes="(max-width: 768px) 200px, 240px"
                        className="object-contain object-bottom"
                      />
                    </div>
                  </div>
                ) : chapter.id === 'one-rupee-checkup' ? (
                  <div className="relative shrink-0 self-start sm:self-center">
                    <RotatingRupeeCoin size="sm" shadowTone="light" />
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
