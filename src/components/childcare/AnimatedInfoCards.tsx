'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Baby,
  BookOpen,
  ChevronDown,
  Clock,
  Coins,
  FileText,
  Globe,
  GraduationCap,
  HeartHandshake,
  MapPin,
  Stethoscope,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import type {
  InfoCardIconKey,
  InfoCardItem,
} from '@/lib/childcare-info-cards';

const ICON_MAP: Record<InfoCardIconKey, LucideIcon> = {
  stethoscope: Stethoscope,
  baby: Baby,
  award: Award,
  bookOpen: BookOpen,
  globe: Globe,
  fileText: FileText,
  graduationCap: GraduationCap,
  users: Users,
  heartHandshake: HeartHandshake,
  coins: Coins,
  clock: Clock,
  mapPin: MapPin,
};

interface AnimatedInfoCardsProps {
  label: string;
  cards: InfoCardItem[];
  align?: 'left' | 'right';
  onOpenChange?: (open: boolean) => void;
}

const CARD_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
};

function canHoverPointer(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    window.matchMedia('(min-width: 1024px)').matches
  );
}

export function AnimatedInfoCards({
  label,
  cards,
  align = 'left',
  onOpenChange,
}: AnimatedInfoCardsProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';
  const panelId = useId();
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  const isOpen = isHovered || isPinned;

  useEffect(() => {
    onOpenChange?.(isOpen);
  }, [isOpen, onOpenChange]);

  // Close pinned cards when clicking outside or pressing Escape
  useEffect(() => {
    if (!isPinned) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsPinned(false);
        setIsHovered(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPinned(false);
        setIsHovered(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPinned]);

  const handleMouseEnter = () => {
    if (!canHoverPointer()) return;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    if (!canHoverPointer()) return;
    setIsHovered(false);
  };

  const handleToggleClick = () => {
    if (isPinned) {
      setIsPinned(false);
      setIsHovered(false);
    } else {
      setIsPinned(true);
    }
  };

  const visibleCards = cards.slice(0, 3);

  const renderCard = (card: InfoCardItem, idx: number) => {
    const Icon = ICON_MAP[card.icon];
    const tiltY = idx === 0 ? -3.5 : idx === 2 ? 3.5 : 0;

    return (
      <motion.div
        key={card.id}
        initial={
          isMinimal
            ? { opacity: 1 }
            : {
                opacity: 0,
                y: 22,
                rotateX: 10,
                rotateY: (idx - 1) * 4,
                scale: 0.94,
              }
        }
        animate={{
          opacity: 1,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
        }}
        exit={
          isMinimal
            ? { opacity: 0, transition: { duration: 0.1 } }
            : {
                opacity: 0,
                y: 12,
                rotateX: 8,
                scale: 0.95,
                transition: { duration: 0.2 },
              }
        }
        transition={
          isMinimal
            ? { duration: 0.01 }
            : {
                ...CARD_SPRING,
                delay: idx * 0.08,
              }
        }
        whileHover={
          isMinimal
            ? undefined
            : {
                y: -10,
                rotateX: 3.5,
                rotateY: tiltY,
                transition: { type: 'spring', stiffness: 300, damping: 24 },
              }
        }
        style={
          isMinimal
            ? undefined
            : {
                transformStyle: 'preserve-3d',
                willChange: 'transform, opacity',
              }
        }
        className="group/card flex h-full flex-col justify-between rounded-xl border border-[#602D91]/18 bg-gradient-to-br from-[#FAF8F5] via-[#FAF8F5] to-[#F2ECF8] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_14px_28px_-10px_rgba(96,45,145,0.18),0_4px_12px_-4px_rgba(78,42,94,0.1)]"
      >
        <div className="space-y-2">
          <div
            style={isMinimal ? undefined : { transform: 'translateZ(16px)' }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#E5DCF0] text-[#602D91] transition-transform duration-200 group-hover/card:-translate-y-0.5"
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>

          <div
            style={isMinimal ? undefined : { transform: 'translateZ(12px)' }}
            className="space-y-1 transition-transform duration-200 group-hover/card:-translate-y-0.5"
          >
            <h3 className="text-sm font-semibold leading-snug text-[#243746]">
              {card.title}
            </h3>
            <p className="text-xs leading-relaxed text-[#5E5A66]">
              {card.description}
            </p>
          </div>
        </div>

        <div
          style={isMinimal ? undefined : { transform: 'translateZ(10px)' }}
          className="mt-3 border-t border-[#602D91]/10 pt-2.5"
        >
          <p className="text-[11px] font-medium text-[#602D91]/85">
            {card.detail}
          </p>
          {card.ctaHref && card.ctaLabel ? (
            <Link
              href={card.ctaHref}
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#602D91] hover:underline"
            >
              <span>{card.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </motion.div>
    );
  };

  return (
    <div
      ref={wrapperRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative mt-4 inline-block w-full lg:w-auto"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={handleToggleClick}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#602D91]/25 bg-[#F2ECF8]/80 px-4 py-1.5 text-sm font-medium text-[#602D91] transition-colors hover:border-[#602D91]/50 hover:bg-[#E5DCF0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#602D91]"
      >
        <span>{label}</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Desktop: Floating 3D Horizontal Card Deck with seamless hover bridge */}
      <AnimatePresence>
        {isOpen ? (
          <div
            id={panelId}
            role="region"
            aria-label={label}
            style={{ perspective: '1000px' }}
            className={`pt-3 lg:absolute lg:top-full lg:z-40 lg:w-[min(660px,84vw)] ${
              align === 'right' ? 'lg:right-0' : 'lg:left-0'
            }`}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {visibleCards.map((card, idx) => renderCard(card, idx))}
            </div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
