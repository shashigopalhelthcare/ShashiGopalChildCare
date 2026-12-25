'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useInView } from 'motion/react';
import {
  Award,
  Baby,
  Globe,
  GraduationCap,
  Pause,
  Play,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { MASKED_EASE } from '@/components/motion/MaskedReveal';
import type {
  QualificationCardItem,
  QualificationIconKey,
} from '@/lib/qualifications-data';

const ICON_MAP: Record<QualificationIconKey, LucideIcon> = {
  graduationCap: GraduationCap,
  stethoscope: Stethoscope,
  baby: Baby,
  globe: Globe,
  award: Award,
};

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const SPEED_PX_PER_SEC = 42;

interface QualificationCarouselProps {
  eyebrow: string;
  heading: string;
  note?: string;
  items: QualificationCardItem[];
  pauseLabel: string;
  playLabel: string;
  placeholderBadge: string;
}

function RollingYear({
  year,
  cardIndex,
  isInView,
  isMinimal,
}: {
  year: string;
  cardIndex: number;
  isInView: boolean;
  isMinimal: boolean;
}) {
  const chars = year.split('');

  if (isMinimal) {
    return (
      <span
        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
        className="inline-flex text-4xl font-normal leading-none tracking-tight text-[#602D91] sm:text-[2.65rem]"
      >
        {year}
      </span>
    );
  }

  return (
    <span
      aria-label={year}
      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
      className="inline-flex text-4xl font-normal leading-none tracking-tight text-[#602D91] sm:text-[2.65rem]"
    >
      {chars.map((ch, idx) => {
        const digit = Number.parseInt(ch, 10);
        if (Number.isNaN(digit)) {
          return (
            <span key={idx} aria-hidden="true">
              {ch}
            </span>
          );
        }

        return (
          <span
            key={idx}
            aria-hidden="true"
            className="relative inline-block h-[1.05em] overflow-hidden align-top"
          >
            <motion.span
              className="flex flex-col"
              initial={{ y: '0%' }}
              animate={isInView ? { y: `-${digit * 10}%` } : { y: '0%' }}
              transition={{
                duration: 0.75 + idx * 0.12,
                delay: Math.min(cardIndex * 0.08, 0.35),
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1.05em] leading-[1.05em]">
                  {d}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

function Qualification3DCard({
  item,
  index,
  isInView,
  isMinimal,
  placeholderBadge,
}: {
  item: QualificationCardItem;
  index: number;
  isInView: boolean;
  isMinimal: boolean;
  placeholderBadge: string;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const Icon = ICON_MAP[item.icon];

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (isMinimal || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const el = cardRef.current;
    el.style.setProperty('--rx', `${(-ny * 8).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(nx * 8).toFixed(2)}deg`);
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--rx', '0deg');
    cardRef.current.style.setProperty('--ry', '0deg');
  };

  const cardVars = {
    '--rx': '0deg',
    '--ry': '0deg',
  } as CSSProperties;

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={cardVars}
      className={`group/qcard relative flex h-[288px] w-[265px] shrink-0 select-none flex-col justify-between rounded-2xl border border-[#602D91]/18 bg-gradient-to-br from-[#FAF8F5] via-[#FAF8F5] to-[#F2ECF8] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_14px_30px_-12px_rgba(96,45,145,0.16),0_4px_12px_-6px_rgba(78,42,94,0.1)] transition-[transform,border-color] duration-200 ease-out sm:w-[285px] ${
        isMinimal
          ? ''
          : 'will-change-transform [transform:perspective(1000px)_rotateX(var(--rx))_rotateY(var(--ry))] hover:border-[#602D91]/38 hover:[transform:perspective(1000px)_rotateX(var(--rx))_rotateY(var(--ry))_translateY(-8px)]'
      }`}
    >
      {/* Subtle surface highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/70"
      />

      {/* Top Row: Animated Qualification Year (when verified) & Academic Icon */}
      <div className="flex items-start justify-between gap-3">
        {item.year.trim() ? (
          <RollingYear
            year={item.year}
            cardIndex={index}
            isInView={isInView}
            isMinimal={isMinimal}
          />
        ) : (
          <span />
        )}
        <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5DCF0] text-[#602D91] transition-transform duration-200 group-hover/qcard:-translate-y-0.5">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      {/* Middle Row: Degree / Milestone & Institution */}
      <div className="space-y-1.5">
        {item.isPlaceholder ? (
          <span className="inline-block rounded-full border border-[#602D91]/20 bg-[#F2ECF8] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#602D91]">
            {placeholderBadge}
          </span>
        ) : null}
        <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold leading-snug text-[#243746]">
          {item.degree}
        </h3>
        <p className="text-xs font-medium text-[#602D91]/90">
          {item.institution}
        </p>
      </div>

      {/* Bottom Row: Qualification Details */}
      <p className="border-t border-[#602D91]/10 pt-3 text-xs leading-relaxed text-[#5E5A66]">
        {item.details}
      </p>
    </article>
  );
}

export function QualificationCarousel({
  eyebrow,
  heading,
  note,
  items,
  pauseLabel,
  playLabel,
  placeholderBadge,
}: QualificationCarouselProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';

  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(sectionRef, { once: false, amount: 0.05 });
  const hasEntered = useInView(sectionRef, { once: true, amount: 0.05 });

  const [isPaused, setIsPaused] = useState(false);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragLastXRef = useRef(0);
  const offsetRef = useRef(0);
  const setWidthRef = useRef(0);

  // Measure single-set width cleanly via ResizeObserver
  useEffect(() => {
    const track = trackRef.current;
    if (!track || isMinimal) return;

    const measure = () => {
      const half = track.scrollWidth / 2;
      if (half > 0) {
        setWidthRef.current = half;
        // Start slightly offset inside [-half, 0) so both edges are populated
        if (offsetRef.current === 0) {
          offsetRef.current = -half / 2;
        } else {
          while (offsetRef.current >= 0) offsetRef.current -= half;
          while (offsetRef.current < -half) offsetRef.current += half;
        }
        track.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, [items.length, isMinimal]);

  // Smooth Left-to-Right continuous rAF marquee loop (zero React re-renders)
  useEffect(() => {
    if (isMinimal || !isInView || isPaused) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const track = trackRef.current;
      const half = setWidthRef.current;

      if (
        track &&
        half > 0 &&
        !isHoveredRef.current &&
        !isDraggingRef.current &&
        document.visibilityState === 'visible'
      ) {
        offsetRef.current += SPEED_PX_PER_SEC * dt;
        if (offsetRef.current >= 0) {
          offsetRef.current -= half;
        }
        track.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, isPaused, isMinimal]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMinimal) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragLastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || isMinimal) return;
    const track = trackRef.current;
    const half = setWidthRef.current;
    if (!track || half <= 0) return;

    const dx = e.clientX - dragLastXRef.current;
    dragLastXRef.current = e.clientX;
    offsetRef.current += dx;

    while (offsetRef.current >= 0) offsetRef.current -= half;
    while (offsetRef.current < -half) offsetRef.current += half;

    track.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const duplicatedItems = isMinimal ? items : [...items, ...items];

  return (
    <section
      ref={sectionRef}
      data-theme="childcare"
      aria-label={heading}
      className="relative z-10 overflow-x-clip border-t border-purple/10 bg-[#FAF8F5] py-14 md:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading + Accessible Pause/Play Control */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2">
            <div className="overflow-hidden pb-[0.08em] -mb-[0.08em]">
              <motion.p
                initial={isMinimal ? false : { y: '105%' }}
                animate={hasEntered ? { y: '0%' } : undefined}
                transition={{ duration: 0.72, ease: MASKED_EASE }}
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#602D91]"
              >
                {eyebrow}
              </motion.p>
            </div>
            <div className="overflow-hidden pb-[0.1em] -mb-[0.1em]">
              <motion.h2
                initial={isMinimal ? false : { y: '105%' }}
                animate={hasEntered ? { y: '0%' } : undefined}
                transition={{ duration: 0.78, delay: 0.08, ease: MASKED_EASE }}
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                className="text-3xl font-normal text-[#243746] sm:text-4xl"
              >
                {heading}
              </motion.h2>
            </div>
            {note ? (
              <p className="text-sm leading-relaxed text-ink-muted">{note}</p>
            ) : null}
          </div>

          {!isMinimal ? (
            <button
              type="button"
              aria-pressed={isPaused}
              onClick={() => setIsPaused((prev) => !prev)}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#602D91]/25 bg-[#F2ECF8] px-4 py-2 text-xs font-semibold text-[#602D91] transition-colors hover:border-[#602D91]/50 hover:bg-[#E5DCF0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#602D91] sm:self-auto"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{playLabel}</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pauseLabel}</span>
                </>
              )}
            </button>
          ) : null}
        </div>
      </div>

      {/* Infinite Left-to-Right 3D Marquee Viewport with Subtle Edge Mask */}
      <motion.div
        initial={isMinimal ? false : { opacity: 0, y: 24 }}
        animate={hasEntered ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.78, ease: MASKED_EASE }}
        style={
          isMinimal
            ? undefined
            : {
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
              }
        }
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative mx-auto max-w-[1600px] touch-pan-y py-4 ${
          isMinimal
            ? 'overflow-x-auto px-4 sm:px-6 lg:px-8'
            : 'cursor-grab overflow-hidden active:cursor-grabbing'
        }`}
      >
        <div
          ref={trackRef}
          className="flex w-max gap-5 will-change-transform"
        >
          {duplicatedItems.map((item, idx) => (
            <Qualification3DCard
              key={`${item.id}-${idx}`}
              item={item}
              index={idx % items.length}
              isInView={hasEntered}
              isMinimal={isMinimal}
              placeholderBadge={placeholderBadge}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
