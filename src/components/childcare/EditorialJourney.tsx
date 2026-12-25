'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { JourneyTimeline, type TimelineEntry } from './JourneyTimeline';

interface EditorialJourneyProps {
  chapterLabel: string;
  doctorName: string;
  doctorRole: string;
  photoPlaceholder: string;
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

export function EditorialJourney({
  chapterLabel,
  doctorName,
  doctorRole,
  photoPlaceholder,
  hasPortrait,
  chapters,
}: EditorialJourneyProps) {
  const { tier } = useAdaptiveMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeChapter, setActiveChapter] = useState(1);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || tier === 'minimal') return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const blocks = root.querySelectorAll<HTMLElement>('.editorial-chapter');

      blocks.forEach((block, index) => {
        const heading = block.querySelector('.chapter-heading');
        const body = block.querySelector('.chapter-body');

        ScrollTrigger.create({
          trigger: block,
          start: 'top 52%',
          end: 'bottom 52%',
          onEnter: () => setActiveChapter(index + 1),
          onEnterBack: () => setActiveChapter(index + 1),
        });

        if (heading) {
          gsap.fromTo(
            heading,
            tier === 'lightweight'
              ? { opacity: 0, y: 10 }
              : { clipPath: 'inset(0 0 100% 0)', y: 18 },
            {
              clipPath: tier === 'lightweight' ? undefined : 'inset(0 0 0% 0)',
              opacity: 1,
              y: 0,
              duration: tier === 'lightweight' ? 0.35 : 0.7,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: block,
                start: 'top 80%',
                once: true,
              },
            }
          );
        }

        if (body) {
          gsap.fromTo(
            body,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              delay: 0.1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: block,
                start: 'top 78%',
                once: true,
              },
            }
          );
        }
      });
    });

    return () => mm.revert();
  }, [tier]);

  const padded = String(activeChapter).padStart(2, '0');

  return (
    <section
      ref={rootRef}
      data-theme="childcare"
      className="border-t border-border bg-paper py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Temporarily Sticky Portrait Anchor (Desktop only, never hijacks scroll) */}
          <aside className="lg:sticky lg:top-28 lg:col-span-5">
            <div className="space-y-5">
              <div className="flex items-baseline justify-between border-b border-border pb-3">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-purple">
                  {chapterLabel} {padded} / 07
                </span>
                <span className="text-xs text-ink-muted">{doctorName}</span>
              </div>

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

              <div className="space-y-0.5">
                <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy">
                  {doctorName}
                </p>
                <p className="text-xs text-purple">{doctorRole}</p>
              </div>
            </div>
          </aside>

          {/* Continuous Editorial Chapters */}
          <div className="divide-y divide-border lg:col-span-7">
            {/* 01: About Dr. Roushan Shukla */}
            <article id="about-doctor" className="editorial-chapter pb-14 pt-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-purple">
                {chapters.aboutEyebrow}
              </p>
              <h2 className="chapter-heading mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.aboutTitle}
              </h2>
              <div className="chapter-body mt-5 space-y-4 text-base leading-relaxed text-ink-muted">
                <p className="text-lg text-navy">{chapters.aboutBio1}</p>
                <p>{chapters.aboutBio2}</p>
                <p className="border-l-2 border-purple/30 pl-4 text-sm">
                  {chapters.aboutBio3}
                </p>
              </div>
            </article>

            {/* 02: Dedication to Child Healthcare */}
            <article id="dedication" className="editorial-chapter py-14">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-green">
                {chapters.dedicationEyebrow}
              </p>
              <h2 className="chapter-heading mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.dedicationTitle}
              </h2>
              <p className="chapter-body mt-5 max-w-[60ch] text-lg leading-relaxed text-ink-muted">
                {chapters.dedicationBody}
              </p>
            </article>

            {/* 03: Professional Qualifications & Experience */}
            <article id="qualifications" className="editorial-chapter py-14">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-purple">
                {chapters.qualEyebrow}
              </p>
              <h2 className="chapter-heading mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.qualTitle}
              </h2>
              <p className="chapter-body mt-3 mb-8 text-sm text-ink-muted">
                {chapters.qualNote}
              </p>
              <JourneyTimeline entries={chapters.qualItems} />
            </article>

            {/* 04: International Research Publications */}
            <article id="research" className="editorial-chapter py-14">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-purple">
                {chapters.researchEyebrow}
              </p>
              <h2 className="chapter-heading mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.researchTitle}
              </h2>
              <div className="chapter-body mt-5 space-y-5">
                <p className="text-base leading-relaxed text-ink-muted">
                  {chapters.researchIntro}
                </p>
                <div className="border-l-2 border-gold pl-5 text-sm leading-relaxed text-ink-muted">
                  {chapters.researchPendingEntry}
                </div>
              </div>
            </article>

            {/* 05: Teaching Postgraduate Pediatric Residents */}
            <article id="medical-education" className="editorial-chapter py-14">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-green">
                {chapters.residentsEyebrow}
              </p>
              <h2 className="chapter-heading mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.residentsTitle}
              </h2>
              <p className="chapter-body mt-5 max-w-[60ch] text-base leading-relaxed text-ink-muted">
                {chapters.residentsDetail}
              </p>
            </article>

            {/* 06: Teaching Neonatology Fellows */}
            <article id="neonatology-mentorship" className="editorial-chapter py-14">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-green">
                {chapters.fellowsEyebrow}
              </p>
              <h2 className="chapter-heading mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.fellowsTitle}
              </h2>
              <p className="chapter-body mt-5 max-w-[60ch] text-base leading-relaxed text-ink-muted">
                {chapters.fellowsDetail}
              </p>
            </article>

            {/* 07: Achievements & Recognition */}
            <article id="achievements" className="editorial-chapter pb-2 pt-14">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-purple">
                {chapters.achEyebrow}
              </p>
              <h2 className="chapter-heading mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold text-navy sm:text-4xl">
                {chapters.achTitle}
              </h2>
              <div className="chapter-body mt-5 space-y-4">
                <p className="text-base text-ink-muted">{chapters.achIntro}</p>
                <p className="border-l-2 border-purple/30 pl-4 text-sm text-ink-muted">
                  {chapters.achPending}
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
