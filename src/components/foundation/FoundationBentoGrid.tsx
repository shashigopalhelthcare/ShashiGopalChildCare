'use client';

import { useRef, type CSSProperties } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowRight, Sprout } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';

export interface FoundationProgramCard {
  slug: string;
  title: string;
  description: string;
  ctaLabel: string;
  imageSrc: string;
  imageAlt: string;
  isFeatured?: boolean;
}

interface FoundationBentoGridProps {
  items: FoundationProgramCard[];
}

function Tilt3DCard({
  item,
  index,
  isMinimal,
}: {
  item: FoundationProgramCard;
  index: number;
  isMinimal: boolean;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const isFeatured = Boolean(item.isFeatured);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (isMinimal || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const el = cardRef.current;
    el.style.setProperty('--rx', `${(-ny * 8).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(nx * 8).toFixed(2)}deg`);
    el.style.setProperty('--tx', `${(nx * 8).toFixed(1)}px`);
    el.style.setProperty('--ty', `${(ny * 6).toFixed(1)}px`);
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    const el = cardRef.current;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--tx', '0px');
    el.style.setProperty('--ty', '0px');
  };

  const cardVars = {
    '--rx': '0deg',
    '--ry': '0deg',
    '--tx': '0px',
    '--ty': '0px',
  } as CSSProperties;

  return (
    <motion.div
      initial={isMinimal ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.35,
        delay: isMinimal ? 0 : Math.min(index * 0.04, 0.2),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={isFeatured ? 'sm:col-span-2 lg:col-span-3' : ''}
    >
      <article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={cardVars}
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-[#FAF8F2]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_26px_-12px_rgba(27,77,62,0.14),0_4px_10px_-6px_rgba(92,66,43,0.08)] transition-[transform,border-color] duration-200 ease-out will-change-transform hover:border-[#1B4D3E]/30 ${
          isMinimal
            ? ''
            : '[transform:perspective(1000px)_rotateX(var(--rx))_rotateY(var(--ry))] hover:[transform:perspective(1000px)_rotateX(var(--rx))_rotateY(var(--ry))_translateY(-8px)]'
        } ${
          isFeatured
            ? 'border-[#1B4D3E]/20 md:grid md:grid-cols-12 md:items-center'
            : 'border-[#1B4D3E]/12'
        }`}
      >
        {/* Subtle edge highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/60"
        />

        {/* Photograph Layer */}
        <div
          className={
            isFeatured
              ? 'p-4 pb-0 md:col-span-5 md:p-6'
              : 'p-3.5 pb-0'
          }
        >
          <div
            className={`relative overflow-hidden rounded-xl border border-[#1B4D3E]/10 bg-[#EAE5D7] ${
              isFeatured ? 'aspect-[16/10] md:aspect-[4/3]' : 'aspect-[16/10]'
            }`}
          >
            <Image
              src={item.imageSrc}
              alt={item.imageAlt}
              fill
              sizes={
                isFeatured
                  ? '(max-width: 768px) 100vw, 40vw'
                  : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
              }
              className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          </div>
        </div>

        {/* Text & CTA Layer with subtle independent cursor parallax */}
        <div
          className={`flex flex-1 flex-col justify-between transition-transform duration-200 ease-out ${
            isMinimal
              ? ''
              : '[transform:translate3d(var(--tx),var(--ty),0)]'
          } ${isFeatured ? 'p-6 md:col-span-7 md:p-8 lg:p-10' : 'p-5'}`}
        >
          <div className="space-y-2.5">
            {isFeatured ? (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#1B4D3E]/15 bg-[#E7EFE4] px-3 py-1 text-xs font-semibold tracking-wide text-[#1B4D3E]">
                <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                <span>2040</span>
              </div>
            ) : null}

            <h2
              className={`font-[family-name:var(--font-display)] font-semibold tracking-tight text-[#1B4D3E] ${
                isFeatured ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
              }`}
            >
              {item.title}
            </h2>

            <p
              className={`leading-relaxed text-[#3B4A42] ${
                isFeatured ? 'max-w-2xl text-base' : 'text-sm'
              }`}
            >
              {item.description}
            </p>
          </div>

          <div className={isFeatured ? 'pt-6' : 'pt-4'}>
            <Link
              href={`/foundation/${item.slug}`}
              className={
                isFeatured
                  ? 'inline-flex items-center gap-2 rounded-lg bg-[#1B4D3E] px-5 py-2.5 text-sm font-semibold text-[#FAF8F2] shadow-sm transition-colors hover:bg-[#143A2F]'
                  : 'inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4D3E] transition-colors hover:text-[#2D6A4F]'
              }
            >
              <span>{item.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </article>
    </motion.div>
  );
}

export function FoundationBentoGrid({ items }: FoundationBentoGridProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';

  return (
    <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-2 sm:px-6 lg:px-8">
      {/* Subtle Static Background Root Thread (zero scroll overhead) */}
      <svg
        viewBox="0 0 1200 900"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-20"
      >
        <defs>
          <linearGradient id="bento-root-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6D4F34" />
            <stop offset="60%" stopColor="#7C5E41" />
            <stop offset="100%" stopColor="#4C7240" />
          </linearGradient>
        </defs>
        <path
          d="M 180 0 C 380 180, 960 220, 620 450 C 260 680, 780 760, 600 900"
          stroke="url(#bento-root-grad)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>

      {/* Responsive 3 -> 2 -> 1 Bento Grid with Full-Width Featured Mission Navdhara 2040 */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {items.map((item, idx) => (
          <Tilt3DCard
            key={item.slug}
            item={item}
            index={idx}
            isMinimal={isMinimal}
          />
        ))}
      </div>
    </div>
  );
}
