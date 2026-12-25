'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { JourneyTimeline, type TimelineEntry } from './JourneyTimeline';

interface ZigzagHeartbeatJourneyProps {
  doctorName: string;
  doctorRole: string;
  photoPlaceholder: string;
  clinicalPhotoPlaceholder: string;
  hasPortrait: boolean;
  chapters: {
    aboutEyebrow: string;
    aboutTitle: string;
    aboutBio1: string;
    aboutBio2: string;
    aboutBio3: string;
    dedicationEyebrow: string;
    dedicationTitle: string;
    dedicationBody: string;
    qualEyebrow: string;
    qualTitle: string;
    qualNote: string;
    qualItems: TimelineEntry[];
    researchEyebrow: string;
    researchTitle: string;
    researchIntro: string;
    researchPendingEntry: string;
    residentsEyebrow: string;
    residentsTitle: string;
    residentsDetail: string;
    fellowsEyebrow: string;
    fellowsTitle: string;
    fellowsDetail: string;
    achEyebrow: string;
    achTitle: string;
    achIntro: string;
    achPending: string;
  };
}

export function ZigzagHeartbeatJourney({
  doctorName,
  doctorRole,
  photoPlaceholder,
  clinicalPhotoPlaceholder,
  hasPortrait,
  chapters,
}: ZigzagHeartbeatJourneyProps) {
  const { tier } = useAdaptiveMotion();
  const rootRef = useRef<HTMLElement | null>(null);
  const desktopPathRef = useRef<SVGPathElement | null>(null);
  const mobilePathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || tier === 'minimal') return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Progressive ECG-inspired path drawing synced to scroll
      [desktopPathRef.current, mobilePathRef.current].forEach((path) => {
        if (!path) return;
        const length = path.getTotalLength();
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
        gsap.to(path, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 65%',
            end: 'bottom 80%',
            scrub: 0.35,
          },
        });
      });

      // Synchronized chapter headline & visual reveals
      const items = root.querySelectorAll<HTMLElement>('.zigzag-chapter');
      items.forEach((chapter) => {
        const heading = chapter.querySelector('.zigzag-heading');
        const copy = chapter.querySelector('.zigzag-copy');
        const visual = chapter.querySelector('.zigzag-visual');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: chapter,
            start: 'top 78%',
            once: true,
          },
        });

        if (heading) {
          tl.fromTo(
            heading,
            { opacity: 0, y: tier === 'lightweight' ? 8 : 16 },
            { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
            0
          );
        }

        if (copy) {
          tl.fromTo(
            copy,
            { opacity: 0, y: tier === 'lightweight' ? 6 : 12 },
            { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
            0.08
          );
        }

        if (visual) {
          tl.fromTo(
            visual,
            { opacity: 0, scale: tier === 'lightweight' ? 0.99 : 0.96 },
            { opacity: 1, scale: 1, duration: 0.65, ease: 'power2.out' },
            0.05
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
      className="relative border-t border-border bg-paper py-16 md:py-24"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Desktop Continuous Center-Gutter ECG Heartbeat Path (Never crosses text or faces) */}
        <svg
          viewBox="0 0 1000 2200"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
        >
          <path
            ref={desktopPathRef}
            d="M500 0 V90 L482 90 L492 66 L502 114 L512 80 L520 90 H500 V340 L480 340 L490 314 L500 364 L510 330 L518 340 H500 V640 L482 640 L492 616 L502 664 L512 630 L520 640 H500 V940 L480 940 L490 914 L500 964 L510 930 L518 940 H500 V1260 L482 1260 L492 1236 L502 1284 L512 1250 L520 1260 H500 V1580 L480 1580 L490 1554 L500 1604 L510 1570 L518 1580 H500 V1880 L482 1880 L492 1856 L502 1904 L512 1870 L520 1880 H500 V2110 C486 2092, 466 2104, 475 2124 C482 2140, 500 2154, 500 2154 C500 2154, 518 2140, 525 2124 C534 2104, 514 2092, 500 2110 Z"
            stroke="#4E2A5E"
            strokeOpacity="0.42"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Mobile Simplified Left-Margin Vertical Heartbeat Path */}
        <svg
          viewBox="0 0 28 1200"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-2 top-0 block h-full w-7 lg:hidden"
        >
          <path
            ref={mobilePathRef}
            d="M14 0 V140 L6 140 L11 124 L17 156 L22 134 L25 140 H14 V380 L6 380 L11 364 L17 396 L22 374 L25 380 H14 V620 L6 620 L11 604 L17 636 L22 614 L25 620 H14 V880 L6 880 L11 864 L17 896 L22 874 L25 880 H14 V1150 C8 1142, 2 1148, 5 1158 C8 1166, 14 1172, 14 1172 C14 1172, 20 1166, 23 1158 C26 1148, 20 1142, 14 1150 Z"
            stroke="#4E2A5E"
            strokeOpacity="0.42"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="space-y-24 pl-8 sm:pl-10 lg:space-y-32 lg:pl-0">
          {/* 01 · About Dr. Roushan Shukla (Text Left / Portrait Right) */}
          <article
            id="about-doctor"
            className="zigzag-chapter grid items-center gap-10 lg:grid-cols-12 lg:gap-6"
          >
            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-purple">
                {chapters.aboutEyebrow}
              </p>
              <h2 className="zigzag-heading font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.aboutTitle}
              </h2>
              <div className="zigzag-copy space-y-3 text-base leading-relaxed text-ink-muted">
                <p className="text-lg text-navy">{chapters.aboutBio1}</p>
                <p>{chapters.aboutBio2}</p>
                <p className="text-sm">{chapters.aboutBio3}</p>
              </div>
            </div>

            <div className="hidden lg:col-span-2 lg:block" />

            <div className="zigzag-visual lg:col-span-5">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#EFE8F6]">
                {hasPortrait ? (
                  <Image
                    src="/images/dr-roushan-shukla.png"
                    alt={doctorName}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-contain object-bottom"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-8 text-center">
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {photoPlaceholder}
                    </p>
                  </div>
                )}
              </div>
              <p className="mt-2.5 text-xs font-medium text-purple">
                {doctorName} · {doctorRole}
              </p>
            </div>
          </article>

          {/* 02 · Dedication to Child Healthcare (Visual Left / Text Right) */}
          <article
            id="dedication"
            className="zigzag-chapter grid items-center gap-10 lg:grid-cols-12 lg:gap-6"
          >
            <div className="zigzag-visual order-2 lg:order-1 lg:col-span-5">
              <div className="flex aspect-[4/3] items-center justify-center rounded-sm bg-sage/45 p-8 text-center">
                <p className="text-xs leading-relaxed text-ink-muted">
                  {clinicalPhotoPlaceholder}
                </p>
              </div>
            </div>

            <div className="hidden lg:order-2 lg:col-span-2 lg:block" />

            <div className="order-1 space-y-4 lg:order-3 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-green">
                {chapters.dedicationEyebrow}
              </p>
              <h2 className="zigzag-heading font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.dedicationTitle}
              </h2>
              <p className="zigzag-copy text-lg leading-relaxed text-ink-muted">
                {chapters.dedicationBody}
              </p>
            </div>
          </article>

          {/* 03 · Professional Qualifications & Experience (Text Left / Timeline Right) */}
          <article
            id="qualifications"
            className="zigzag-chapter grid items-start gap-10 lg:grid-cols-12 lg:gap-6"
          >
            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-purple">
                {chapters.qualEyebrow}
              </p>
              <h2 className="zigzag-heading font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.qualTitle}
              </h2>
              <p className="zigzag-copy text-sm leading-relaxed text-ink-muted">
                {chapters.qualNote}
              </p>
            </div>

            <div className="hidden lg:col-span-2 lg:block" />

            <div className="zigzag-visual lg:col-span-5">
              <JourneyTimeline entries={chapters.qualItems} />
            </div>
          </article>

          {/* 04 · International Research Publications (Visual Left / Text Right) */}
          <article
            id="research"
            className="zigzag-chapter grid items-center gap-10 lg:grid-cols-12 lg:gap-6"
          >
            <div className="zigzag-visual order-2 border-l-2 border-gold pl-5 lg:order-1 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-purple">
                DOI · Journal Index
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {chapters.researchPendingEntry}
              </p>
            </div>

            <div className="hidden lg:order-2 lg:col-span-2 lg:block" />

            <div className="order-1 space-y-4 lg:order-3 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-purple">
                {chapters.researchEyebrow}
              </p>
              <h2 className="zigzag-heading font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.researchTitle}
              </h2>
              <p className="zigzag-copy text-base leading-relaxed text-ink-muted">
                {chapters.researchIntro}
              </p>
            </div>
          </article>

          {/* 05 & 06 · Medical Education & Neonatology Mentorship (Text Left / Fellows Right) */}
          <article
            id="medical-education"
            className="zigzag-chapter grid items-start gap-10 lg:grid-cols-12 lg:gap-6"
          >
            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-green">
                {chapters.residentsEyebrow}
              </p>
              <h2 className="zigzag-heading font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.residentsTitle}
              </h2>
              <p className="zigzag-copy text-base leading-relaxed text-ink-muted">
                {chapters.residentsDetail}
              </p>
            </div>

            <div className="hidden lg:col-span-2 lg:block" />

            <div id="neonatology-mentorship" className="zigzag-visual space-y-4 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-green">
                {chapters.fellowsEyebrow}
              </p>
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-navy sm:text-3xl">
                {chapters.fellowsTitle}
              </h3>
              <p className="text-base leading-relaxed text-ink-muted">
                {chapters.fellowsDetail}
              </p>
            </div>
          </article>

          {/* 07 · Achievements & Recognition (Visual Left / Text Right) */}
          <article
            id="achievements"
            className="zigzag-chapter grid items-center gap-10 pb-8 lg:grid-cols-12 lg:gap-6"
          >
            <div className="zigzag-visual order-2 border-l-2 border-purple/40 pl-5 lg:order-1 lg:col-span-5">
              <p className="text-sm leading-relaxed text-ink-muted">
                {chapters.achPending}
              </p>
            </div>

            <div className="hidden lg:order-2 lg:col-span-2 lg:block" />

            <div className="order-1 space-y-4 lg:order-3 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-purple">
                {chapters.achEyebrow}
              </p>
              <h2 className="zigzag-heading font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.achTitle}
              </h2>
              <p className="zigzag-copy text-base leading-relaxed text-ink-muted">
                {chapters.achIntro}
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
