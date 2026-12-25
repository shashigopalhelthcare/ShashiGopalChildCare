'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { AdaptiveMotionProvider, useAdaptiveMotion } from '@/lib/adaptive-motion';
import { DURATION, EASE_EDITORIAL, VIEWPORT_ONCE } from '@/lib/motion';

export function MotionProvider({ children }: { children: ReactNode }) {
  return <AdaptiveMotionProvider>{children}</AdaptiveMotionProvider>;
}

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, className }: RevealProps) {
  const { tier } = useAdaptiveMotion();

  if (tier === 'minimal') {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: tier === 'lightweight' ? 8 : 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: tier === 'lightweight' ? DURATION.fast : DURATION.base,
        delay: tier === 'lightweight' ? 0 : delay,
        ease: EASE_EDITORIAL,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
