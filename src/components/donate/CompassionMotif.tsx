'use client';

import { motion } from 'motion/react';

export function CompassionMotif() {
  return (
    <div
      className="inline-flex h-28 w-28 items-center justify-center rounded-full border border-gold/40 bg-paper/10"
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" fill="none" className="h-20 w-20">
        {/* Cupped Hands */}
        <motion.path
          d="M16 48 C22 58, 32 62, 40 62 C48 62, 58 58, 64 48"
          stroke="#D6A55D"
          strokeWidth="2.2"
          strokeLinecap="round"
          initial={{ pathLength: 0.2, opacity: 0.5 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        {/* Growing Stem & Leaves */}
        <motion.path
          d="M40 56 V26"
          stroke="#DDE8D8"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, delay: 0.25, ease: 'easeOut' }}
        />
        <motion.path
          d="M40 38 C32 38, 28 32, 30 26 C36 26, 40 32, 40 38 Z"
          fill="#DDE8D8"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.9 }}
          transition={{ duration: 0.5, delay: 0.55 }}
          style={{ transformOrigin: '40px 38px' }}
        />
        <motion.path
          d="M40 32 C48 32, 52 26, 50 20 C44 20, 40 26, 40 32 Z"
          fill="#D6A55D"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.95 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          style={{ transformOrigin: '40px 32px' }}
        />
      </svg>
    </div>
  );
}
