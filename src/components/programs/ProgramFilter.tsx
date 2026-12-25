'use client';

import { motion } from 'motion/react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';

export type ProgramTab = 'upcoming' | 'past';

interface ProgramFilterProps {
  activeTab: ProgramTab;
  onChange: (tab: ProgramTab) => void;
  upcomingLabel: string;
  pastLabel: string;
  upcomingCount: number;
  pastCount: number;
  accentHex?: string;
}

export function ProgramFilter({
  activeTab,
  onChange,
  upcomingLabel,
  pastLabel,
  upcomingCount,
  pastCount,
  accentHex = '#8C2038',
}: ProgramFilterProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';

  const tabs: { id: ProgramTab; label: string; count: number }[] = [
    { id: 'upcoming', label: upcomingLabel, count: upcomingCount },
    { id: 'past', label: pastLabel, count: pastCount },
  ];

  return (
    <div
      role="tablist"
      aria-label={`${upcomingLabel} / ${pastLabel}`}
      className="inline-flex rounded-full border border-[#29233D]/12 bg-[#FAF8F5] p-1 shadow-xs"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative z-10 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C2038] sm:px-5 ${
              isActive ? 'text-[#FAF8F5]' : 'text-[#29233D]/75 hover:text-[#29233D]'
            }`}
          >
            {isActive ? (
              isMinimal ? (
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accentHex }}
                  className="absolute inset-0 -z-10 rounded-full"
                />
              ) : (
                <motion.span
                  layoutId="program-filter-pill"
                  transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                  style={{ backgroundColor: accentHex }}
                  className="absolute inset-0 -z-10 rounded-full"
                />
              )
            ) : null}
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                isActive
                  ? 'bg-white/20 text-white'
                  : 'bg-[#29233D]/8 text-[#29233D]/70'
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
