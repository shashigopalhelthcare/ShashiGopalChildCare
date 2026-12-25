'use client';

import { useEffect, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { MASKED_EASE } from '@/components/motion/MaskedReveal';

const EDGE_SLICES = [-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6];

interface RotatingRupeeCoinProps {
  altFront?: string;
  altBack?: string;
  size?: 'sm' | 'md' | 'lg';
  shadowTone?: 'dark' | 'light';
}

/**
 * 3D silver metallic Indian ₹1 coin with authentic obverse/reverse faces,
 * layered metallic edge thickness, subtle floating motion, and viewport-aware
 * 360° rotation that pauses when off-screen or tab-hidden.
 */
export function RotatingRupeeCoin({
  altFront = 'Indian 1 Rupee coin front',
  altBack = 'Indian 1 Rupee coin obverse',
  size = 'md',
  shadowTone = 'dark',
}: RotatingRupeeCoinProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';

  const containerRef = useRef<HTMLDivElement | null>(null);
  const coinRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const frontSheenRef = useRef<HTMLDivElement | null>(null);
  const backSheenRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef, { once: false, amount: 0.1 });

  useEffect(() => {
    if (isMinimal || !isInView) return;

    let rafId = 0;
    let angle = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (document.visibilityState === 'visible' && coinRef.current) {
        elapsed += dt;
        // Slow, elegant 360° rotation (~40 deg/s => 9s per full revolution)
        angle = (angle + dt * 40) % 360;
        const floatY = Math.sin(elapsed * 1.6) * 5;
        const sheenShift = Math.sin((angle * Math.PI) / 180) * 35;

        coinRef.current.style.transform = `translate3d(0, ${floatY.toFixed(2)}px, 0) rotateY(${angle.toFixed(2)}deg) rotateX(6deg)`;

        if (frontSheenRef.current) {
          frontSheenRef.current.style.transform = `translate3d(${sheenShift.toFixed(1)}%, 0, 0) rotate(24deg)`;
        }
        if (backSheenRef.current) {
          backSheenRef.current.style.transform = `translate3d(${(-sheenShift).toFixed(1)}%, 0, 0) rotate(24deg)`;
        }
        if (shadowRef.current) {
          const shadowScale = 1 - (floatY + 5) * 0.012;
          shadowRef.current.style.transform = `scaleX(${shadowScale.toFixed(3)})`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, isMinimal]);

  return (
    <motion.div
      ref={containerRef}
      initial={isMinimal ? false : { opacity: 0, scale: 0.86 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.78, ease: MASKED_EASE }}
      className="relative flex flex-col items-center justify-center select-none"
    >
      <div
        style={{ perspective: '900px' }}
        className={`relative flex items-center justify-center ${
          size === 'sm'
            ? 'h-28 w-28 sm:h-36 sm:w-36'
            : size === 'lg'
              ? 'h-48 w-48 sm:h-56 sm:w-56 md:h-64 md:w-64'
              : 'h-36 w-36 sm:h-44 sm:w-44'
        }`}
      >
        <div
          ref={coinRef}
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateY(0deg) rotateX(6deg)',
            willChange: 'transform',
          }}
          className="relative h-full w-full"
        >
          {/* Metallic Thickness Edge Slices */}
          {EDGE_SLICES.map((z) => (
            <div
              key={z}
              aria-hidden="true"
              style={{
                transform: `translateZ(${z}px)`,
                background:
                  'linear-gradient(135deg, #D8DFE6 0%, #8F98A2 48%, #636B73 100%)',
              }}
              className="absolute inset-[1px] rounded-full border border-[#B9C1CA]/60"
            />
          ))}

          {/* Front Face (₹1 Reverse) */}
          <div
            style={{
              transform: 'translateZ(4.5px)',
              backfaceVisibility: 'hidden',
            }}
            className="absolute inset-0 overflow-hidden rounded-full shadow-[inset_0_2px_8px_rgba(255,255,255,0.45)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/rupee-coin-front.webp"
              alt={altFront}
              className="h-full w-full object-contain"
            />
            {/* Animated metallic specular reflection sweep */}
            <div
              ref={frontSheenRef}
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(90deg, transparent 20%, rgba(255,255,255,0.28) 50%, transparent 80%)',
              }}
              className="pointer-events-none absolute -inset-6"
            />
          </div>

          {/* Back Face (Ashoka Emblem Obverse) */}
          <div
            style={{
              transform: 'rotateY(180deg) translateZ(4.5px)',
              backfaceVisibility: 'hidden',
            }}
            className="absolute inset-0 overflow-hidden rounded-full shadow-[inset_0_2px_8px_rgba(255,255,255,0.45)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/rupee-coin-back.webp"
              alt={altBack}
              className="h-full w-full object-contain"
            />
            <div
              ref={backSheenRef}
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(90deg, transparent 20%, rgba(255,255,255,0.28) 50%, transparent 80%)',
              }}
              className="pointer-events-none absolute -inset-6"
            />
          </div>
        </div>
      </div>

      {/* Soft grounded shadow beneath the floating coin */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        style={{
          background:
            shadowTone === 'light'
              ? 'radial-gradient(ellipse at center, rgba(78, 42, 94, 0.22) 0%, rgba(78, 42, 94, 0.08) 52%, transparent 75%)'
              : 'radial-gradient(ellipse at center, rgba(16, 8, 24, 0.45) 0%, rgba(16, 8, 24, 0.16) 50%, transparent 75%)',
        }}
        className={`mt-2 h-3.5 ${
          size === 'sm' ? 'w-24 sm:w-28' : size === 'lg' ? 'w-36 sm:w-44' : 'w-28 sm:w-32'
        }`}
      />
    </motion.div>
  );
}
