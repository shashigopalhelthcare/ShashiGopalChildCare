'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { useRouter } from '@/i18n/routing';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { cn } from '@/lib/utils';

interface TreeOfCareHeroProps {
  visionLead: string;
  visionAccent: string;
  visionTagline: string;
  childcareTitle: string;
  childcareSubtitle: string;
  childcareCta: string;
  foundationTitle: string;
  foundationSubtitle: string;
  foundationCta: string;
  hasDoctorPhoto: boolean;
}

export function TreeOfCareHero({
  visionLead,
  visionAccent,
  visionTagline,
  childcareTitle,
  childcareSubtitle,
  childcareCta,
  foundationTitle,
  foundationSubtitle,
  foundationCta,
  hasDoctorPhoto,
}: TreeOfCareHeroProps) {
  const router = useRouter();
  const { tier } = useAdaptiveMotion();
  const rootRef = useRef<HTMLElement | null>(null);
  const treeRef = useRef<HTMLDivElement | null>(null);
  const leftLeafRef = useRef<HTMLDivElement | null>(null);
  const rightLeafRef = useRef<HTMLDivElement | null>(null);
  const leftRootRef = useRef<SVGPathElement | null>(null);
  const rightRootRef = useRef<SVGPathElement | null>(null);

  const [hoveredSide, setHoveredSide] = useState<'childcare' | 'foundation' | null>(
    null
  );
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || tier === 'minimal') return;

    let inViewport = true;
    const syncPlay = () => setIsPaused(!inViewport || document.hidden);

    const obs = new IntersectionObserver(
      ([entry]) => {
        inViewport = entry?.isIntersecting ?? true;
        syncPlay();
      },
      { threshold: 0.01 }
    );
    obs.observe(root);
    document.addEventListener('visibilitychange', syncPlay);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      if (treeRef.current) {
        tl.fromTo(
          treeRef.current,
          tier === 'lightweight'
            ? { opacity: 0, scale: 0.96 }
            : { opacity: 0, scale: 0.93, clipPath: 'inset(18% 0% 0% 0%)' },
          {
            opacity: 1,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: tier === 'lightweight' ? 0.55 : 1.0,
          },
          0
        );
      }

      [leftRootRef.current, rightRootRef.current].forEach((path) => {
        if (!path) return;
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(path, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out' }, 0.35);
      });

      [leftLeafRef.current, rightLeafRef.current].forEach((leaf, idx) => {
        if (!leaf) return;
        tl.fromTo(
          leaf,
          { opacity: 0, y: 16, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.65 },
          0.42 + idx * 0.12
        );
      });
    });

    // Subtle cursor parallax on desktop enhanced tier
    const onMouseMove = (e: MouseEvent) => {
      if (tier !== 'enhanced' || window.innerWidth < 1024) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;

      if (treeRef.current) {
        gsap.to(treeRef.current, {
          x: nx * 10,
          y: ny * 6,
          duration: 0.6,
          ease: 'power2.out',
        });
      }
      if (leftLeafRef.current) {
        gsap.to(leftLeafRef.current, {
          x: nx * -7,
          y: ny * -5,
          duration: 0.6,
          ease: 'power2.out',
        });
      }
      if (rightLeafRef.current) {
        gsap.to(rightLeafRef.current, {
          x: nx * -7,
          y: ny * -5,
          duration: 0.6,
          ease: 'power2.out',
        });
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    return () => {
      obs.disconnect();
      document.removeEventListener('visibilitychange', syncPlay);
      window.removeEventListener('mousemove', onMouseMove);
      mm.revert();
    };
  }, [tier]);

  const handleNavigate = (href: '/childcare' | '/foundation') => {
    if (tier === 'minimal') {
      router.push(href);
      return;
    }
    setNavigatingTo(href);
    window.setTimeout(() => {
      router.push(href);
    }, 180);
  };

  const animateParticles = tier !== 'minimal' && !isPaused;

  return (
    <section
      ref={rootRef}
      className={cn(
        'relative overflow-hidden bg-[#F7F6EF] pb-16 pt-10 transition-all duration-200 md:pb-24 md:pt-14',
        navigatingTo && 'scale-[1.015] opacity-85'
      )}
    >
      {/* Subtle Sunlight & Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[15%] top-12 h-72 w-72 rounded-full bg-[#F5E7C4] opacity-35"
        style={{ filter: 'blur(60px)' }}
      />

      {/* Floating Sunlight Particles (Paused off-screen & when tab hidden) */}
      {tier !== 'minimal' ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {[
            'left-[24%] top-[28%]',
            'left-[56%] top-[22%]',
            'right-[22%] top-[34%] hidden md:block',
            'left-[46%] top-[44%] hidden md:block',
          ].map((pos, i) => (
            <span
              key={i}
              style={{
                animation: `ambient-twinkle-slow ${14 + i * 2}s ease-in-out ${i}s infinite`,
                animationPlayState: animateParticles ? 'running' : 'paused',
              }}
              className={`absolute h-2 w-2 rounded-full bg-[#D6A55D] opacity-30 ${pos}`}
            />
          ))}
        </div>
      ) : null}

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Editorial Headline */}
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-[#1A2F2A] sm:text-5xl lg:text-[3.75rem]">
            <span>{visionLead} </span>
            <span className="italic text-[#2D6A4F]">{visionAccent}</span>
          </h1>
          <div className="mt-3 flex items-center justify-center gap-4">
            <span className="hidden h-px w-14 bg-border sm:inline-block" />
            <p className="text-sm font-medium tracking-wide text-ink-muted sm:text-base">
              {visionTagline}
            </p>
            <span className="hidden h-px w-14 bg-border sm:inline-block" />
          </div>
        </div>

        {/* Desktop & Tablet Unified Tree + Two Root Paths Composition */}
        <div className="relative mt-8 lg:mt-10">
          {/* Central Realistic Tree */}
          <div
            ref={treeRef}
            className="relative mx-auto w-full max-w-[660px]"
          >
            <div className="relative aspect-[16/11] w-full overflow-hidden">
              <Image
                src="/images/vision-tree.webp"
                alt="ShashiGopal — One Vision, Two Paths of Care"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 660px"
                className="object-contain"
              />
              {/* Soft Ivory Edge Blend */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 75% 75% at 50% 50%, transparent 62%, #F7F6EF 100%)',
                }}
              />
            </div>

            {/* Interactive SVG Root Paths Dividing Left & Right (Desktop) */}
            <svg
              viewBox="0 0 800 180"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none -mt-10 hidden h-28 w-full lg:block"
            >
              {/* Left Root Path -> ChildCare (Teal Glow on Hover) */}
              <path
                ref={leftRootRef}
                d="M395 10 C340 55, 250 110, 80 155"
                stroke={hoveredSide === 'childcare' ? '#0F766E' : '#4E8078'}
                strokeOpacity={hoveredSide === 'childcare' ? 0.95 : 0.45}
                strokeWidth={hoveredSide === 'childcare' ? 4.5 : 2.5}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
              {/* Right Root Path -> Foundation (Green Glow on Hover) */}
              <path
                ref={rightRootRef}
                d="M405 10 C460 55, 550 110, 720 155"
                stroke={hoveredSide === 'foundation' ? '#2D6A4F' : '#588157'}
                strokeOpacity={hoveredSide === 'foundation' ? 0.95 : 0.45}
                strokeWidth={hoveredSide === 'foundation' ? 4.5 : 2.5}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
            </svg>
          </div>

          {/* Two Interactive Leaf-Framed Paths (Left: ChildCare | Right: Foundation) */}
          <div className="mt-6 grid gap-10 lg:-mt-28 lg:grid-cols-2 lg:gap-24">
            {/* LEFT — ShashiGopal ChildCare */}
            <div
              ref={leftLeafRef}
              onMouseEnter={() => setHoveredSide('childcare')}
              onMouseLeave={() => setHoveredSide(null)}
              onClick={() => handleNavigate('/childcare')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleNavigate('/childcare');
                }
              }}
              className={cn(
                'group flex cursor-pointer flex-col items-center rounded-sm p-6 text-center transition-all duration-300 lg:items-start lg:text-left',
                hoveredSide === 'childcare'
                  ? 'bg-[#E6F4F3]/75'
                  : 'bg-[#E6F4F3]/35 hover:bg-[#E6F4F3]/65'
              )}
            >
              {/* Organic Leaf-Shaped Photo Frame */}
              <div className="relative mb-5 h-44 w-64 overflow-hidden rounded-tl-[68%] rounded-br-[68%] rounded-tr-[14%] rounded-bl-[14%] border border-[#0F5C5B]/20 bg-paper shadow-sm transition-transform duration-300 group-hover:scale-[1.02]">
                {hasDoctorPhoto ? (
                  <Image
                    src="/images/dr-shukla-hero.webp"
                    alt={childcareTitle}
                    fill
                    sizes="260px"
                    className="object-cover object-top"
                  />
                ) : null}
              </div>

              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-navy sm:text-3xl">
                {childcareTitle}
              </h2>
              <p className="mt-1.5 text-sm italic text-ink-muted sm:text-base">
                {childcareSubtitle}
              </p>
              <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0F5C5B] px-5 py-2.5 text-sm font-medium text-ivory transition-colors group-hover:bg-[#0B4645]">
                <span>{childcareCta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>

            {/* RIGHT — ShashiGopal Navdhara Foundation */}
            <div
              ref={rightLeafRef}
              onMouseEnter={() => setHoveredSide('foundation')}
              onMouseLeave={() => setHoveredSide(null)}
              onClick={() => handleNavigate('/foundation')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleNavigate('/foundation');
                }
              }}
              className={cn(
                'group flex cursor-pointer flex-col items-center rounded-sm p-6 text-center transition-all duration-300 lg:items-end lg:text-right',
                hoveredSide === 'foundation'
                  ? 'bg-[#EAF4E6]/85'
                  : 'bg-[#EAF4E6]/45 hover:bg-[#EAF4E6]/75'
              )}
            >
              {/* Organic Leaf-Shaped Photo Frame (Mirrored) */}
              <div className="relative mb-5 h-44 w-64 overflow-hidden rounded-tr-[68%] rounded-bl-[68%] rounded-tl-[14%] rounded-br-[14%] border border-[#2D6A4F]/20 bg-paper shadow-sm transition-transform duration-300 group-hover:scale-[1.02]">
                <Image
                  src="/images/foundation-community.webp"
                  alt={foundationTitle}
                  fill
                  sizes="260px"
                  className="object-cover"
                />
              </div>

              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-navy sm:text-3xl">
                {foundationTitle}
              </h2>
              <p className="mt-1.5 text-sm italic text-ink-muted sm:text-base">
                {foundationSubtitle}
              </p>
              <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#2D6A4F] px-5 py-2.5 text-sm font-medium text-ivory transition-colors group-hover:bg-[#214E3A]">
                <span>{foundationCta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
