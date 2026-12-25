'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Moon, Sun } from 'lucide-react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { cn } from '@/lib/utils';

interface CowFeedingSceneProps {
  dayLabel: string;
  nightLabel: string;
  fallbackCaption: string;
}

export function CowFeedingScene({
  dayLabel,
  nightLabel,
  fallbackCaption,
}: CowFeedingSceneProps) {
  const [timeOfDay, setTimeOfDay] = useState<'day' | 'night'>('day');
  const { tier } = useAdaptiveMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const earRef = useRef<SVGPathElement | null>(null);
  const tailRef = useRef<SVGPathElement | null>(null);
  const fodderRef = useRef<SVGGElement | null>(null);
  const grassRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || tier === 'minimal') return;

    gsap.registerPlugin(ScrollTrigger);

    let isInView = false;
    let ambientTl: gsap.core.Timeline | null = null;

    const syncPlayback = () => {
      if (!ambientTl) return;
      if (isInView && !document.hidden) {
        ambientTl.play();
      } else {
        ambientTl.pause();
      }
    };

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (fodderRef.current) {
        gsap.fromTo(
          fodderRef.current,
          { scaleY: 0.25, opacity: 0.6 },
          {
            scaleY: 1,
            opacity: 1,
            transformOrigin: 'bottom center',
            duration: tier === 'lightweight' ? 0.6 : 1.2,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: root,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }

      if (tier === 'lightweight') return;

      ambientTl = gsap.timeline({ paused: true });

      if (headRef.current) {
        ambientTl.to(
          headRef.current,
          {
            rotation: 2.5,
            transformOrigin: '85% 45%',
            duration: 3.2,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          },
          0
        );
      }

      if (earRef.current) {
        ambientTl.to(
          earRef.current,
          {
            rotation: -5,
            transformOrigin: '80% 20%',
            duration: 2.4,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          },
          0
        );
      }

      if (tailRef.current) {
        ambientTl.to(
          tailRef.current,
          {
            rotation: 4,
            transformOrigin: 'top center',
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          },
          0
        );
      }

      if (grassRef.current) {
        ambientTl.to(
          grassRef.current,
          {
            rotation: 2,
            transformOrigin: 'bottom center',
            duration: 3.6,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          },
          0
        );
      }

      ScrollTrigger.create({
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        onEnter: () => {
          isInView = true;
          syncPlayback();
        },
        onLeave: () => {
          isInView = false;
          syncPlayback();
        },
        onEnterBack: () => {
          isInView = true;
          syncPlayback();
        },
        onLeaveBack: () => {
          isInView = false;
          syncPlayback();
        },
      });
    });

    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      document.removeEventListener('visibilitychange', syncPlayback);
      mm.revert();
    };
  }, [tier]);

  const isNight = timeOfDay === 'night';

  return (
    <div
      ref={rootRef}
      className="overflow-hidden rounded-md border border-border bg-paper"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-ivory px-4 py-3 sm:px-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-navy">
          24×7 Care Cycle
        </span>
        <div
          role="group"
          aria-label="Day and night cycle preview"
          className="inline-flex rounded-sm border border-border bg-paper p-0.5"
        >
          <button
            type="button"
            onClick={() => setTimeOfDay('day')}
            aria-pressed={!isNight}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] px-3 py-1.5 text-xs font-medium transition-colors',
              !isNight ? 'bg-gold text-navy' : 'text-ink-muted hover:text-navy'
            )}
          >
            <Sun className="h-3.5 w-3.5" />
            <span>{dayLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => setTimeOfDay('night')}
            aria-pressed={isNight}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] px-3 py-1.5 text-xs font-medium transition-colors',
              isNight ? 'bg-navy text-ivory' : 'text-ink-muted hover:text-navy'
            )}
          >
            <Moon className="h-3.5 w-3.5" />
            <span>{nightLabel}</span>
          </button>
        </div>
      </div>

      <div
        className={cn(
          'transition-colors duration-700',
          isNight ? 'bg-navy' : 'bg-ivory'
        )}
      >
        <svg
          viewBox="0 0 640 270"
          role="img"
          aria-label={fallbackCaption}
          className="h-auto w-full"
        >
          {/* Sky & Horizon */}
          <rect
            width="640"
            height="270"
            fill={isNight ? '#243746' : '#F7F6EF'}
            className="transition-colors duration-700"
          />

          {/* Sun / Crescent Moon */}
          {isNight ? (
            <g>
              <path
                d="M526 42 A18 18 0 1 0 546 64 A14 14 0 1 1 526 42 Z"
                fill="#D6A55D"
              />
              <circle cx="470" cy="48" r="1.5" fill="#F7F6EF" opacity="0.6" />
              <circle cx="572" cy="72" r="1.5" fill="#F7F6EF" opacity="0.5" />
              <circle cx="420" cy="64" r="1.2" fill="#F7F6EF" opacity="0.4" />
            </g>
          ) : (
            <circle cx="536" cy="54" r="22" fill="#D6A55D" opacity="0.85" />
          )}

          {/* Soft Rolling Pasture */}
          <path
            d="M0 198 Q160 176 340 196 T640 190 V270 H0 Z"
            fill={isNight ? '#1D2D3A' : '#DDE8D8'}
            className="transition-colors duration-700"
          />
          <rect
            y="214"
            width="640"
            height="56"
            fill={isNight ? '#192631' : '#CEDCC8'}
            className="transition-colors duration-700"
          />

          {/* Shelter Post & Warm Lantern (24x7 motif) */}
          <rect
            x="104"
            y="84"
            width="8"
            height="132"
            fill={isNight ? '#3B4E5E' : '#8C6D46'}
          />
          <line
            x1="104"
            y1="92"
            x2="152"
            y2="92"
            stroke={isNight ? '#3B4E5E' : '#8C6D46'}
            strokeWidth="5"
          />
          <circle
            cx="148"
            cy="108"
            r={isNight ? 20 : 8}
            fill="#D6A55D"
            opacity={isNight ? 0.22 : 0}
          />
          <rect x="142" y="95" width="12" height="16" rx="2" fill="#D6A55D" />

          {/* Feeding Station / Trough */}
          <g>
            {/* Fresh Fodder Filling */}
            <g ref={fodderRef}>
              <path
                d="M150 194 Q174 166 202 174 Q226 164 250 194 Z"
                fill="#2D6A4F"
              />
              <path
                d="M164 192 Q188 174 212 182 Q232 174 242 192 Z"
                fill="#40916C"
                opacity="0.8"
              />
            </g>
            {/* Stone/Wood Trough Base */}
            <path
              d="M142 192 H258 L248 224 H152 Z"
              fill={isNight ? '#4A5B69' : '#B68952'}
              stroke={isNight ? '#243746' : '#8C6D46'}
              strokeWidth="2"
            />
          </g>

          {/* Peaceful Cow (Editorial Layered Illustration) */}
          <g>
            {/* Tail */}
            <path
              ref={tailRef}
              d="M446 138 Q466 154 460 192"
              stroke={isNight ? '#D9D4C7' : '#3C4A54'}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Back Legs */}
            <rect
              x="408"
              y="174"
              width="14"
              height="48"
              rx="4"
              fill={isNight ? '#CFC9BA' : '#E8E4D8'}
            />
            <rect
              x="386"
              y="176"
              width="13"
              height="46"
              rx="4"
              fill={isNight ? '#BDB6A5' : '#DDD7C8'}
            />
            {/* Front Legs */}
            <rect
              x="312"
              y="174"
              width="14"
              height="48"
              rx="4"
              fill={isNight ? '#CFC9BA' : '#E8E4D8'}
            />
            <rect
              x="292"
              y="176"
              width="13"
              height="46"
              rx="4"
              fill={isNight ? '#BDB6A5' : '#DDD7C8'}
            />

            {/* Cow Body */}
            <path
              d="M292 136 Q294 114 334 114 L416 116 Q448 118 448 148 Q448 180 412 182 L316 182 Q288 180 292 136 Z"
              fill={isNight ? '#EAE5D9' : '#FFFFFF'}
              stroke={isNight ? '#CFC9BA' : '#D5D0C3'}
              strokeWidth="2"
            />
            {/* Gentle Patch */}
            <path
              d="M352 115 Q386 116 392 142 Q370 154 348 138 Q340 124 352 115 Z"
              fill="#D6A55D"
              opacity="0.7"
            />

            {/* Cow Head & Neck (Animates Gently Toward Fodder) */}
            <g ref={headRef}>
              <path
                d="M298 132 L262 150 Q242 158 242 172 Q244 184 260 184 L288 172 L308 164 Z"
                fill={isNight ? '#EAE5D9' : '#FFFFFF'}
                stroke={isNight ? '#CFC9BA' : '#D5D0C3'}
                strokeWidth="2"
              />
              {/* Horn */}
              <path
                d="M276 142 Q282 128 292 126"
                stroke="#D6A55D"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
              {/* Ear */}
              <path
                ref={earRef}
                d="M284 146 Q298 140 302 152 Q290 156 284 146 Z"
                fill="#D6A55D"
              />
              {/* Calm Eye */}
              <circle cx="264" cy="160" r="2.2" fill="#243746" />
            </g>
          </g>

          {/* Subtle Foreground Grass */}
          <g ref={grassRef}>
            <path
              d="M72 224 Q68 206 62 198 M76 224 Q78 204 84 196 M276 226 Q272 212 266 206 M492 224 Q488 208 482 200 M498 224 Q502 206 508 198"
              stroke="#2D6A4F"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
