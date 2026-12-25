'use client';

import { ArrowDown } from 'lucide-react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';

interface QuickEventLinksProps {
  sectionId?: string;
  upcomingLabel: string;
  pastLabel: string;
  accentHex?: string;
}

export function QuickEventLinks({
  sectionId = 'initiative-programs',
  upcomingLabel,
  pastLabel,
  accentHex = '#245B42',
}: QuickEventLinksProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';

  const handleJump = (tab: 'upcoming' | 'past') => {
    window.dispatchEvent(
      new CustomEvent('initiative-event-tab', { detail: { sectionId, tab } })
    );
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({
        behavior: isMinimal ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3 pt-1">
      <button
        type="button"
        onClick={() => handleJump('upcoming')}
        style={{ backgroundColor: accentHex }}
        className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] shadow-sm transition-opacity hover:opacity-90 sm:text-sm"
      >
        <span>{upcomingLabel}</span>
        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => handleJump('past')}
        style={{ color: accentHex, borderColor: `${accentHex}40` }}
        className="inline-flex items-center gap-1.5 rounded-full border bg-white/75 px-5 py-2.5 text-xs font-semibold transition-colors hover:bg-white sm:text-sm"
      >
        <span>{pastLabel}</span>
        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
