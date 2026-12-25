'use client';

import { motion } from 'motion/react';
import { DURATION, EASE_EDITORIAL } from '@/lib/motion';

export function CoinReveal() {
  return (
    <motion.div
      initial={{ opacity: 0, rotateY: -75, scale: 0.92 }}
      whileInView={{ opacity: 1, rotateY: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: DURATION.slow, ease: EASE_EDITORIAL }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.98 }}
      className="inline-flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-gold/15 text-gold shadow-none sm:h-28 sm:w-28"
      style={{ perspective: 800 }}
      aria-hidden="true"
    >
      <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border border-gold/60 sm:h-24 sm:w-24">
        <span className="font-[family-name:var(--font-display)] text-3xl font-bold leading-none text-gold sm:text-4xl">
          ₹1
        </span>
      </div>
    </motion.div>
  );
}
