'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import type { FoundationStoryItem } from './RootScrollJourney';

interface LeafProgramNodeProps {
  item: FoundationStoryItem;
  index: number;
  isMinimal: boolean;
  registerRef: (el: HTMLElement | null) => void;
}

/**
 * Scroll-driven 3D botanical leaf that unfolds from its central midrib
 * using lightweight overflow-hidden halves (zero clip-path, zero blur filters)
 * for locked 60fps performance in both scroll directions.
 */
export function LeafProgramNode({
  item,
  index,
  isMinimal,
  registerRef,
}: LeafProgramNodeProps) {
  const rowRef = useRef<HTMLElement | null>(null);
  const stemOnLeft = index % 2 === 0;

  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start 96%', 'end 6%'],
  });

  // Two-half midrib hinge angles: Folded -> Unfolding -> Fully Open -> Folding
  const upperRotateX = useTransform(
    scrollYProgress,
    [0, 0.2, 0.4, 0.6, 0.8, 1],
    [68, 18, 0, 0, 18, 68]
  );
  const lowerRotateX = useTransform(
    scrollYProgress,
    [0, 0.2, 0.4, 0.6, 0.8, 1],
    [-68, -18, 0, 0, -18, -68]
  );
  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.22, 0.38, 0.62, 0.78, 0.96],
    [0, 0.45, 1, 1, 0.45, 0]
  );

  return (
    <article
      ref={(el) => {
        rowRef.current = el;
        registerRef(el);
      }}
      className="relative z-10 py-10 md:py-14"
    >
      <div
        className={`flex w-full ${
          stemOnLeft
            ? 'justify-start pl-5 md:pl-[11%]'
            : 'justify-start pl-5 md:justify-end md:pr-[11%] md:pl-0'
        }`}
      >
        <div
          style={{ perspective: '1000px' }}
          className="relative w-full max-w-[900px]"
        >
          {/* Two-Half Split-Midrib Botanical Leaf (no clip-path, no preserve-3d, no blur) */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative aspect-[16/10] w-full md:aspect-[16/9]"
          >
            {/* Upper Blade hinged at bottom edge (central midrib) */}
            <motion.div
              style={
                isMinimal
                  ? undefined
                  : {
                      rotateX: upperRotateX,
                      transformOrigin: '50% 100%',
                      willChange: 'transform',
                    }
              }
              className="h-1/2 w-full overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/foundation-leaf.webp"
                alt=""
                loading="eager"
                decoding="async"
                className={`h-[200%] w-full max-w-none object-contain ${
                  stemOnLeft ? '' : '-scale-x-100'
                }`}
              />
            </motion.div>

            {/* Lower Blade hinged at top edge (central midrib) */}
            <motion.div
              style={
                isMinimal
                  ? undefined
                  : {
                      rotateX: lowerRotateX,
                      transformOrigin: '50% 0%',
                      willChange: 'transform',
                    }
              }
              className="h-1/2 w-full overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/foundation-leaf.webp"
                alt=""
                loading="eager"
                decoding="async"
                className={`h-[200%] w-full max-w-none -translate-y-1/2 object-contain ${
                  stemOnLeft ? '' : '-scale-x-100'
                }`}
              />
            </motion.div>
          </div>

          {/* Integrated Accessible HTML Content & Organic Photo Directly on the Green Leaf */}
          <motion.div
            style={
              isMinimal
                ? undefined
                : {
                    opacity: contentOpacity,
                    willChange: 'opacity',
                  }
            }
            className="relative -mt-[56%] flex min-h-[280px] items-center px-6 py-8 sm:-mt-[54%] sm:px-12 md:absolute md:inset-0 md:mt-0 md:px-[16%] md:py-[12%]"
          >
            <div className="grid w-full items-center gap-5 md:grid-cols-12 md:gap-7">
              {/* Organic-Masked Program Photograph */}
              <div
                className={`md:col-span-5 ${
                  stemOnLeft ? 'md:order-2' : 'md:order-1'
                }`}
              >
                <div
                  style={{
                    borderRadius: '54% 46% 48% 52% / 46% 52% 48% 54%',
                  }}
                  className="relative mx-auto aspect-[4/3] w-full max-w-[250px] overflow-hidden border-2 border-[#F7F6EF]/45 shadow-md md:max-w-none"
                >
                  <Image
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 768px) 70vw, 270px"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Program Title, Description & CTA directly on the leaf */}
              <div
                className={`space-y-2.5 rounded-2xl bg-[#1A3822]/28 px-4 py-3 text-center md:col-span-7 md:bg-[#1A3822]/22 md:px-5 md:py-4 md:text-left ${
                  stemOnLeft ? 'md:order-1' : 'md:order-2'
                }`}
              >
                <h2
                  style={{ textShadow: '0 1px 6px rgba(14, 34, 18, 0.55)' }}
                  className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#FAF8F2] sm:text-3xl"
                >
                  {item.title}
                </h2>
                <p
                  style={{ textShadow: '0 1px 4px rgba(14, 34, 18, 0.5)' }}
                  className="text-sm leading-relaxed text-[#EEF4EA] sm:text-[15px]"
                >
                  {item.description}
                </p>
                <div className="pt-1">
                  <Link
                    href={`/foundation/${item.slug}`}
                    style={
                      item.isConclusion
                        ? undefined
                        : { textShadow: '0 1px 4px rgba(14, 34, 18, 0.5)' }
                    }
                    className={
                      item.isConclusion
                        ? 'inline-flex items-center gap-2 rounded-sm bg-[#F7F6EF] px-5 py-2.5 text-sm font-semibold text-[#1B4D3E] shadow-sm transition-colors hover:bg-[#E7EEDF]'
                        : 'inline-flex items-center gap-1.5 text-sm font-semibold text-[#FAF8F2] underline decoration-[#FAF8F2]/60 underline-offset-4 transition-colors hover:text-[#DDE8D8]'
                    }
                  >
                    <span>{item.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </article>
  );
}
