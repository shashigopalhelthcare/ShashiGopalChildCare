'use client';

import { motion } from 'motion/react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { DURATION, EASE_EDITORIAL } from '@/lib/motion';
import type { FoundationSlug } from '@/lib/foundation-data';

export function FoundationMotif({ slug }: { slug: FoundationSlug }) {
  const { tier } = useAdaptiveMotion();
  const animate = tier !== 'minimal';

  if (slug === 'blood-donation') {
    return (
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true" className="h-20 w-20">
        <motion.path
          d="M48 14 C48 14, 24 44, 24 60 C24 73.2 34.7 84 48 84 C61.3 84 72 73.2 72 60 C72 44 48 14 48 14 Z"
          stroke="#B33939"
          strokeWidth="2.5"
          fill="#B33939"
          fillOpacity="0.12"
          initial={animate ? { scale: 0.9, opacity: 0.4 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: DURATION.slow, ease: EASE_EDITORIAL }}
        />
        <motion.path
          d="M34 58 H42 L45 50 L49 66 L53 54 L56 58 H62"
          stroke="#B33939"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={animate ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, delay: 0.2 }}
        />
      </svg>
    );
  }

  if (slug === 'green-mission') {
    return (
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true" className="h-20 w-20">
        <motion.path
          d="M48 80 V34"
          stroke="#2D6A4F"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={animate ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7 }}
        />
        <motion.path
          d="M48 52 C34 52, 26 40, 30 30 C40 30, 48 40, 48 52 Z"
          fill="#2D6A4F"
          fillOpacity="0.22"
          stroke="#2D6A4F"
          strokeWidth="2"
          initial={animate ? { scale: 0.6, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        />
        <motion.path
          d="M48 42 C62 42, 70 30, 66 20 C56 20, 48 30, 48 42 Z"
          fill="#2D6A4F"
          fillOpacity="0.3"
          stroke="#2D6A4F"
          strokeWidth="2"
          initial={animate ? { scale: 0.6, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.35 }}
        />
      </svg>
    );
  }

  if (slug === 'health-camps') {
    return (
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true" className="h-20 w-20">
        <circle cx="48" cy="48" r="34" stroke="#4E2A5E" strokeWidth="2" strokeOpacity="0.3" />
        <motion.path
          d="M48 28 V68 M28 48 H68"
          stroke="#4E2A5E"
          strokeWidth="4"
          strokeLinecap="round"
          initial={animate ? { scale: 0.8, opacity: 0.3 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: DURATION.base, ease: EASE_EDITORIAL }}
        />
      </svg>
    );
  }

  if (slug === 'cleanliness-drives') {
    return (
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true" className="h-20 w-20">
        <motion.path
          d="M18 64 Q48 28 78 64"
          stroke="#2D6A4F"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={animate ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, ease: EASE_EDITORIAL }}
        />
        <circle cx="48" cy="34" r="5" fill="#D6A55D" />
      </svg>
    );
  }

  // community-welfare
  return (
    <svg viewBox="0 0 96 96" fill="none" aria-hidden="true" className="h-20 w-20">
      <motion.circle
        cx="38"
        cy="48"
        r="20"
        stroke="#2D6A4F"
        strokeWidth="2"
        initial={animate ? { x: -6, opacity: 0.3 } : false}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: DURATION.base }}
      />
      <motion.circle
        cx="58"
        cy="48"
        r="20"
        stroke="#D6A55D"
        strokeWidth="2"
        initial={animate ? { x: 6, opacity: 0.3 } : false}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: DURATION.base }}
      />
    </svg>
  );
}
