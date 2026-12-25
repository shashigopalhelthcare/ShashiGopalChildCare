'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { DURATION, EASE_EDITORIAL } from '@/lib/motion';

export default function LocaleTemplate({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.fast, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}
