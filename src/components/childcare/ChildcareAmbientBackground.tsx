'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';

function TinyStar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M10 1 L11.8 8.2 L19 10 L11.8 11.8 L10 19 L8.2 11.8 L1 10 L8.2 8.2 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ChildcareAmbientBackground() {
  const { tier } = useAdaptiveMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const driftRef = useRef<HTMLDivElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || tier === 'minimal') return;

    let inViewport = true;

    const updatePlayState = () => {
      setIsPaused(!inViewport || document.hidden);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewport = entry?.isIntersecting ?? true;
        updatePlayState();
      },
      { threshold: 0.01 }
    );
    observer.observe(root);

    document.addEventListener('visibilitychange', updatePlayState);

    let ctx: gsap.Context | null = null;
    if (tier === 'enhanced' && driftRef.current) {
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        ctx = gsap.context(() => {
          gsap.to(driftRef.current, {
            yPercent: -6,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          });
        }, root);
      });
    }

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', updatePlayState);
      ctx?.revert();
    };
  }, [tier]);

  const animate = tier !== 'minimal';
  const playState = animate && !isPaused ? 'running' : 'paused';

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div ref={driftRef} className="relative h-full w-full">
        {/* Soft Translucent Lavender Organic Shapes (No heavy blur filters) */}
        <div
          style={
            animate
              ? {
                  animation: 'ambient-breathe-slow 18s ease-in-out infinite',
                  animationPlayState: playState,
                }
              : undefined
          }
          className="absolute -left-24 top-[14%] h-72 w-72 rounded-[48%_52%_54%_46%/50%_46%_54%_50%] bg-[#ECE4F5] opacity-35 sm:h-96 sm:w-96"
        />

        <div
          style={
            animate
              ? {
                  animation: 'ambient-float-slow 16s ease-in-out infinite',
                  animationPlayState: playState,
                }
              : undefined
          }
          className="hidden md:block absolute -right-20 top-[42%] h-80 w-80 rounded-[52%_48%_44%_56%/46%_54%_46%_54%] bg-[#EFE8F6] opacity-30"
        />

        <div
          style={
            animate
              ? {
                  animation: 'ambient-breathe-slow 20s ease-in-out 2s infinite',
                  animationPlayState: playState,
                }
              : undefined
          }
          className="hidden md:block absolute left-[12%] bottom-[8%] h-64 w-64 rounded-[44%_56%_52%_48%/54%_46%_54%_46%] bg-[#ECE4F5] opacity-25"
        />

        {/* Thin Circular Outlines */}
        <div
          style={
            animate
              ? {
                  animation: 'ambient-float-slow 15s ease-in-out 1s infinite',
                  animationPlayState: playState,
                }
              : undefined
          }
          className="absolute right-[10%] top-[18%] h-24 w-24 rounded-full border border-[#602D91]/10 sm:h-32 sm:w-32"
        />

        <div
          style={
            animate
              ? {
                  animation: 'ambient-float-slow 19s ease-in-out 3s infinite',
                  animationPlayState: playState,
                }
              : undefined
          }
          className="hidden md:block absolute left-[8%] top-[64%] h-20 w-20 rounded-full border border-[#602D91]/10"
        />

        {/* Occasional Tiny Childhood-Inspired Stars */}
        <div
          style={
            animate
              ? {
                  animation: 'ambient-twinkle-slow 14s ease-in-out infinite',
                  animationPlayState: playState,
                }
              : undefined
          }
          className="absolute left-[18%] top-[24%] text-[#D6A55D] opacity-25"
        >
          <TinyStar className="h-3.5 w-3.5" />
        </div>

        <div
          style={
            animate
              ? {
                  animation: 'ambient-twinkle-slow 17s ease-in-out 2.5s infinite',
                  animationPlayState: playState,
                }
              : undefined
          }
          className="hidden md:block absolute right-[20%] top-[68%] text-[#602D91] opacity-20"
        >
          <TinyStar className="h-3 w-3" />
        </div>

        <div
          style={
            animate
              ? {
                  animation: 'ambient-twinkle-slow 15s ease-in-out 4s infinite',
                  animationPlayState: playState,
                }
              : undefined
          }
          className="absolute right-[14%] bottom-[16%] text-[#D6A55D] opacity-25"
        >
          <TinyStar className="h-3.5 w-3.5" />
        </div>
      </div>
    </div>
  );
}
