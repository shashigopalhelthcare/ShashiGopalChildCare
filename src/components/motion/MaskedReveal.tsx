'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useInView, type Variants } from 'motion/react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';

/** Editorial expo-like ease matching cubic-bezier(0.76, 0, 0.24, 1) */
export const MASKED_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

interface MaskedTextRevealProps {
  lines?: string[];
  children?: ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  lineClassName?: string;
  duration?: number;
  stagger?: number;
  delay?: number;
  style?: React.CSSProperties;
}

/**
 * Wraps text lines or block content inside overflow-hidden masks and rises
 * vertically from translateY(110%) to translateY(0%) with cubic-bezier(0.76, 0, 0.24, 1).
 * Includes extra bottom padding inside each mask so Hindi Devanagari matras and
 * English descenders are never clipped.
 */
export function MaskedTextReveal({
  lines,
  children,
  as = 'div',
  className = '',
  lineClassName = '',
  duration = 0.82,
  stagger = 0.08,
  delay = 0,
  style,
}: MaskedTextRevealProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';
  const outerRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(outerRef, { once: true, amount: 0.05 });
  const Tag = as;

  if (isMinimal) {
    if (lines && lines.length > 0) {
      return (
        <Tag className={className} style={style}>
          {lines.map((line, idx) => (
            <span key={idx} className={`block ${lineClassName}`}>
              {line}
            </span>
          ))}
        </Tag>
      );
    }
    return (
      <Tag className={className} style={style}>
        {children}
      </Tag>
    );
  }

  if (lines && lines.length > 0) {
    return (
      <div ref={outerRef}>
        <Tag className={className} style={style}>
          {lines.map((line, idx) => (
            <span
              key={idx}
              className={`block overflow-hidden pb-[0.1em] -mb-[0.1em] ${lineClassName}`}
            >
              <motion.span
                className="block"
                initial={{ y: '110%' }}
                animate={isInView ? { y: '0%' } : undefined}
                transition={{
                  duration,
                  delay: delay + idx * stagger,
                  ease: MASKED_EASE,
                }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </Tag>
      </div>
    );
  }

  return (
    <div ref={outerRef}>
      <Tag className={`overflow-hidden pb-[0.08em] -mb-[0.08em] ${className}`} style={style}>
        <motion.span
          className="block"
          initial={{ y: '110%' }}
          animate={isInView ? { y: '0%' } : undefined}
          transition={{
            duration,
            delay,
            ease: MASKED_EASE,
          }}
        >
          {children}
        </motion.span>
      </Tag>
    </div>
  );
}

interface MaskedImageRevealProps {
  children: ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
}

/**
 * Bottom-to-top clip-path reveal paired with subtle inner counter-parallax
 * (scale 1.08 -> 1, y 12px -> 0) for editorial photography.
 */
export function MaskedImageReveal({
  children,
  className = '',
  duration = 0.88,
  delay = 0.05,
}: MaskedImageRevealProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';

  if (isMinimal) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration, delay, ease: MASKED_EASE }}
      className={`overflow-hidden ${className}`}
    >
      <motion.div
        initial={{ scale: 1.08, y: 12 }}
        whileInView={{ scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: duration + 0.08, delay, ease: MASKED_EASE }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

interface RevealContainerProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
}

export function RevealContainer({
  children,
  className = '',
  stagger = 0.08,
}: RevealContainerProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';

  if (isMinimal) {
    return <div className={className}>{children}</div>;
  }

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerRevealProps {
  children: ReactNode;
  className?: string;
  duration?: number;
}

export function StaggerReveal({
  children,
  className = '',
  duration = 0.78,
}: StaggerRevealProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';

  if (isMinimal) {
    return <div className={className}>{children}</div>;
  }

  const itemVariants: Variants = {
    hidden: { y: '105%', opacity: 0 },
    visible: {
      y: '0%',
      opacity: 1,
      transition: {
        duration,
        ease: MASKED_EASE,
      },
    },
  };

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div variants={itemVariants} className="h-full">
        {children}
      </motion.div>
    </div>
  );
}
