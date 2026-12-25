'use client';

import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { Calendar } from 'lucide-react';
import { Container } from '@/components/ui/Section';
import { LinkButton } from '@/components/ui/Button';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import {
  MaskedTextReveal,
  RevealContainer,
  StaggerReveal,
} from '@/components/motion/MaskedReveal';
import { RotatingRupeeCoin } from './RotatingRupeeCoin';

interface SundayInitiativeBannerProps {
  badgeText: string;
  headlineLine1: string;
  headlineLine2: string;
  subheading: string;
  description: string;
  disclaimer: string;
  contactLabel: string;
  articlesLabel: string;
  coinAltFront: string;
  coinAltBack: string;
}

const GOLDEN_PARTICLES = [
  { top: '14%', left: '16%', size: 4, duration: 6.5, delay: 0 },
  { top: '22%', left: '82%', size: 3, duration: 7.4, delay: 0.8 },
  { top: '42%', left: '10%', size: 3, duration: 8.1, delay: 1.4 },
  { top: '68%', left: '86%', size: 4, duration: 6.8, delay: 0.4 },
  { top: '78%', left: '20%', size: 3, duration: 7.9, delay: 1.1 },
  { top: '12%', left: '54%', size: 2.5, duration: 8.6, delay: 1.8 },
  { top: '84%', left: '62%', size: 3, duration: 7.2, delay: 0.6 },
];

export function SundayInitiativeBanner({
  badgeText,
  headlineLine1,
  headlineLine2,
  subheading,
  description,
  disclaimer,
  contactLabel,
  articlesLabel,
  coinAltFront,
  coinAltBack,
}: SundayInitiativeBannerProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { once: false, amount: 0.1 });

  return (
    <section
      ref={sectionRef}
      id="one-rupee-checkup"
      data-theme="childcare"
      className="relative z-10 overflow-hidden bg-gradient-to-br from-[#3B1B4E] via-[#4F2564] to-[#291038] py-12 text-white md:py-16"
    >
      {/* Subtle atmospheric ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 55% 65% at 78% 50%, rgba(214, 165, 93, 0.16), transparent 70%), radial-gradient(ellipse 45% 55% at 15% 20%, rgba(183, 134, 212, 0.12), transparent 68%)',
        }}
      />

      <Container className="relative z-10">
        <div className="grid items-center gap-10 md:grid-cols-12 md:gap-8">
          {/* Left Column: Editorial Campaign Copy & Actions */}
          <div className="order-2 space-y-4 text-center md:order-1 md:col-span-7 md:text-left">
            {/* Prominent Every Sunday Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D6A55D]/50 bg-[#D6A55D]/18 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#F7D794]">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{badgeText}</span>
            </div>

            {/* Headline: "A Little Coin. A Greater Purpose." */}
            <h2
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-3xl font-normal leading-[1.14] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]"
            >
              <MaskedTextReveal as="div" lines={[headlineLine1]} />
              <MaskedTextReveal
                as="div"
                delay={0.08}
                lines={[headlineLine2]}
                className="text-[#F3CE84]"
              />
            </h2>

            {/* Subheading & Verified Description */}
            <div className="space-y-1.5 pt-1">
              <MaskedTextReveal
                as="p"
                delay={0.12}
                className="text-base font-semibold tracking-wide text-[#F3CE84] sm:text-lg"
              >
                {subheading}
              </MaskedTextReveal>
              <MaskedTextReveal
                as="p"
                delay={0.16}
                className="mx-auto max-w-[48ch] text-sm leading-relaxed text-white/90 sm:text-base md:mx-0"
              >
                {description}
              </MaskedTextReveal>
            </div>

            {/* Action Buttons */}
            <RevealContainer
              className="flex flex-wrap items-center justify-center gap-3 pt-2 md:justify-start"
              stagger={0.08}
            >
              <StaggerReveal>
                <LinkButton href="/contact" variant="gold" size="sm">
                  {contactLabel}
                </LinkButton>
              </StaggerReveal>
              <StaggerReveal>
                <LinkButton
                  href="/health-articles"
                  variant="secondary"
                  size="sm"
                  className="border-white/35 bg-white/10 text-white hover:border-[#D6A55D] hover:bg-white/15 hover:text-[#F7D794]"
                >
                  {articlesLabel}
                </LinkButton>
              </StaggerReveal>
            </RevealContainer>

            {/* Secondary Informational Disclaimer */}
            <p className="mx-auto max-w-[54ch] pt-2 text-[11px] leading-relaxed text-white/60 md:mx-0">
              {disclaimer}
            </p>
          </div>

          {/* Right Column: Radial Spotlight, Concentric Rings, Golden Particles & Large 3D Coin */}
          <div className="relative order-1 flex items-center justify-center py-4 md:order-2 md:col-span-5">
            {/* Radial Spotlight Behind the Coin */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-72 w-72 rounded-full sm:h-80 sm:w-80"
              style={{
                background:
                  'radial-gradient(circle, rgba(214, 165, 93, 0.25) 0%, rgba(164, 108, 200, 0.16) 44%, transparent 72%)',
              }}
            />

            {/* Slow Concentric Rings */}
            <motion.div
              aria-hidden="true"
              animate={
                isMinimal || !isInView
                  ? undefined
                  : { rotate: 360, scale: [1, 1.03, 1] }
              }
              transition={{
                rotate: { duration: 48, repeat: Infinity, ease: 'linear' },
                scale: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="pointer-events-none absolute h-64 w-64 rounded-full border border-dashed border-[#D6A55D]/25 sm:h-72 sm:w-72"
            />
            <motion.div
              aria-hidden="true"
              animate={
                isMinimal || !isInView
                  ? undefined
                  : { rotate: -360 }
              }
              transition={{
                duration: 64,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="pointer-events-none absolute h-80 w-80 rounded-full border border-white/10 sm:h-[22rem] sm:w-[22rem]"
            />

            {/* Extremely Subtle Golden Floating Particles */}
            {!isMinimal && isInView
              ? GOLDEN_PARTICLES.map((p, idx) => (
                  <motion.span
                    key={idx}
                    aria-hidden="true"
                    style={{
                      top: p.top,
                      left: p.left,
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                    }}
                    animate={{
                      y: [-6, 6, -6],
                      opacity: [0.25, 0.6, 0.25],
                    }}
                    transition={{
                      duration: p.duration,
                      delay: p.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute rounded-full bg-[#F3CE84]"
                  />
                ))
              : null}

            {/* Large Floating 3D Silver ₹1 Coin */}
            <div className="relative z-10">
              <RotatingRupeeCoin
                size="lg"
                shadowTone="dark"
                altFront={coinAltFront}
                altBack={coinAltBack}
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
