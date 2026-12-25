'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { DURATION, EASE_EDITORIAL, VIEWPORT_ONCE } from '@/lib/motion';

interface PillarRevealProps {
  variant: 'cleanest' | 'greenest' | 'purest';
  children: ReactNode;
}

export function PillarReveal({ variant, children }: PillarRevealProps) {
  if (variant === 'cleanest') {
    return (
      <motion.div
        initial={{ opacity: 0, clipPath: 'inset(0 12% 0 0)' }}
        whileInView={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: DURATION.slow, ease: EASE_EDITORIAL }}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === 'greenest') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16, scaleY: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scaleY: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: DURATION.base, ease: EASE_EDITORIAL }}
        style={{ transformOrigin: 'bottom center' }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.985 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: DURATION.slow, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}
