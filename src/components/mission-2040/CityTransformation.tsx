'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Droplets, Leaf, Sparkles } from 'lucide-react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { cn } from '@/lib/utils';

type StageMode = 'all' | 'cleanest' | 'greenest' | 'purest';

interface CityTransformationProps {
  disclaimer: string;
  labels: {
    all: string;
    cleanest: string;
    greenest: string;
    purest: string;
    cleanDesc: string;
    greenDesc: string;
    pureDesc: string;
  };
}

export function CityTransformation({
  disclaimer,
  labels,
}: CityTransformationProps) {
  const [mode, setMode] = useState<StageMode>('all');
  const { tier } = useAdaptiveMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const wasteRef = useRef<SVGGElement | null>(null);
  const sweepRef = useRef<SVGRectElement | null>(null);
  const treesRef = useRef<SVGGElement | null>(null);
  const riverRef = useRef<SVGPathElement | null>(null);
  const ripplesRef = useRef<SVGGElement | null>(null);
  const sunRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || tier === 'minimal') return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const showClean = mode === 'all' || mode === 'cleanest';
      const showGreen = mode === 'all' || mode === 'greenest';
      const showPure = mode === 'all' || mode === 'purest';

      const tl = gsap.timeline({
        scrollTrigger: mode === 'all'
          ? { trigger: root, start: 'top 78%', once: true }
          : undefined,
      });

      // Reset baseline
      if (wasteRef.current) {
        gsap.set(wasteRef.current, { opacity: 1, y: 0, x: 0 });
      }
      if (sweepRef.current) {
        gsap.set(sweepRef.current, { x: -640, opacity: 0.35 });
      }
      if (treesRef.current) {
        gsap.set(treesRef.current, {
          scaleY: showGreen ? 0.15 : 0.15,
          opacity: showGreen ? 0.2 : 0.15,
          transformOrigin: 'bottom center',
        });
      }
      if (riverRef.current) {
        gsap.set(riverRef.current, {
          fill: '#8E9AA0',
        });
      }
      if (ripplesRef.current) {
        gsap.set(ripplesRef.current, { opacity: 0 });
      }
      if (sunRef.current) {
        gsap.set(sunRef.current, { opacity: 0.35, scale: 0.85, transformOrigin: 'center' });
      }

      if (showClean) {
        if (sweepRef.current) {
          tl.to(sweepRef.current, {
            x: 640,
            opacity: 0,
            duration: 1.0,
            ease: 'power2.inOut',
          });
        }
        if (wasteRef.current) {
          tl.to(
            wasteRef.current,
            {
              x: 42,
              y: -8,
              opacity: 0,
              duration: 0.7,
              ease: 'power2.in',
            },
            '<'
          );
        }
      }

      if (showGreen && treesRef.current) {
        tl.to(
          treesRef.current,
          {
            scaleY: 1,
            opacity: 1,
            duration: 0.95,
            ease: 'power2.out',
          },
          mode === 'all' ? '-=0.25' : 0
        );
      }

      if (showPure) {
        if (riverRef.current) {
          tl.to(
            riverRef.current,
            {
              fill: '#4C8B7A',
              duration: 0.9,
              ease: 'power1.inOut',
            },
            mode === 'all' ? '-=0.2' : 0
          );
        }
        if (ripplesRef.current) {
          tl.to(
            ripplesRef.current,
            {
              opacity: 1,
              duration: 0.7,
            },
            '<'
          );
        }
        if (sunRef.current) {
          tl.to(
            sunRef.current,
            {
              opacity: 0.95,
              scale: 1,
              duration: 0.8,
              ease: 'power2.out',
            },
            '<'
          );
        }
      }
    });

    return () => mm.revert();
  }, [mode, tier]);

  const buttons: { key: StageMode; label: string; icon?: typeof Sparkles }[] = [
    { key: 'all', label: labels.all },
    { key: 'cleanest', label: labels.cleanest, icon: Sparkles },
    { key: 'greenest', label: labels.greenest, icon: Leaf },
    { key: 'purest', label: labels.purest, icon: Droplets },
  ];

  const activeDescription =
    mode === 'cleanest'
      ? labels.cleanDesc
      : mode === 'greenest'
      ? labels.greenDesc
      : mode === 'purest'
      ? labels.pureDesc
      : `${labels.cleanDesc} ${labels.greenDesc} ${labels.pureDesc}`;

  return (
    <div
      ref={rootRef}
      className="overflow-hidden rounded-md border border-border bg-paper"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-ivory px-4 py-3 sm:px-6">
        <div
          role="tablist"
          aria-label="City transformation stages"
          className="flex flex-wrap gap-1.5"
        >
          {buttons.map((btn) => {
            const isSelected = mode === btn.key;
            const Icon = btn.icon;
            return (
              <button
                key={btn.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setMode(btn.key)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors',
                  isSelected
                    ? 'bg-green text-ivory'
                    : 'bg-paper text-navy hover:bg-sage/60'
                )}
              >
                {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-ivory">
        <svg
          viewBox="0 0 640 280"
          role="img"
          aria-label={disclaimer}
          className="h-auto w-full"
        >
          {/* Sky */}
          <rect width="640" height="280" fill="#F7F6EF" />
          <circle ref={sunRef} cx="540" cy="48" r="24" fill="#D6A55D" opacity="0.85" />

          {/* Civic Skyline inspired by Bilaspur */}
          <rect x="48" y="106" width="44" height="78" fill="#243746" opacity="0.85" />
          <rect x="100" y="88" width="52" height="96" fill="#4E2A5E" opacity="0.75" />
          <rect x="160" y="114" width="38" height="70" fill="#243746" opacity="0.75" />
          <rect x="424" y="96" width="48" height="88" fill="#243746" opacity="0.8" />
          <rect x="480" y="112" width="40" height="72" fill="#4E2A5E" opacity="0.7" />

          {/* Public Park / Street Band */}
          <rect y="184" width="640" height="44" fill="#DDE8D8" />
          <line x1="0" y1="206" x2="640" y2="206" stroke="#F7F6EF" strokeWidth="2" strokeDasharray="12 10" />

          {/* Segregated Collection Bins */}
          <g>
            <rect x="242" y="164" width="16" height="20" rx="2" fill="#2D6A4F" />
            <rect x="262" y="164" width="16" height="20" rx="2" fill="#243746" />
          </g>

          {/* Scattered Waste (Animates into bins & disappears in Cleanest) */}
          <g ref={wasteRef}>
            <circle cx="192" cy="198" r="4" fill="#B33939" opacity="0.8" />
            <rect x="212" y="192" width="9" height="6" rx="1" fill="#8C6D46" />
            <circle cx="228" cy="200" r="3.5" fill="#52626E" />
          </g>

          {/* Sweeping Cleanliness Reveal */}
          <rect
            ref={sweepRef}
            x="0"
            y="184"
            width="120"
            height="44"
            fill="#FFFFFF"
            opacity="0"
          />

          {/* Saplings & Trees (Grow in Greenest) */}
          <g ref={treesRef}>
            <line x1="322" y1="154" x2="322" y2="188" stroke="#243746" strokeWidth="3.5" />
            <circle cx="322" cy="138" r="20" fill="#2D6A4F" />
            <line x1="368" y1="146" x2="368" y2="188" stroke="#243746" strokeWidth="4" />
            <circle cx="368" cy="126" r="24" fill="#2D6A4F" opacity="0.9" />
            <line x1="556" y1="156" x2="556" y2="188" stroke="#243746" strokeWidth="3" />
            <circle cx="556" cy="142" r="18" fill="#2D6A4F" />
          </g>

          {/* River / Water Channel (Clears in Purest) */}
          <path
            ref={riverRef}
            d="M0 228 Q160 220 320 228 T640 224 V280 H0 Z"
            fill="#4C8B7A"
          />

          {/* Gentle Water Ripples */}
          <g ref={ripplesRef}>
            <path
              d="M72 248 Q130 242 188 248"
              stroke="#F7F6EF"
              strokeWidth="1.5"
              strokeLinecap="round"
              fill="none"
              opacity="0.7"
            />
            <path
              d="M280 258 Q350 252 420 258"
              stroke="#F7F6EF"
              strokeWidth="1.5"
              strokeLinecap="round"
              fill="none"
              opacity="0.6"
            />
            <path
              d="M480 246 Q530 241 580 246"
              stroke="#F7F6EF"
              strokeWidth="1.5"
              strokeLinecap="round"
              fill="none"
              opacity="0.65"
            />
          </g>
        </svg>
      </div>

      <div className="space-y-1 border-t border-border bg-paper px-4 py-4 sm:px-6">
        <p className="text-sm font-medium text-navy">{activeDescription}</p>
        <p className="text-xs text-ink-muted">{disclaimer}</p>
      </div>
    </div>
  );
}
