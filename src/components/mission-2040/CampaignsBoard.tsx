'use client';

import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

type CampaignFilter = 'all' | 'upcoming' | 'completed';

interface CampaignsBoardProps {
  filterAll: string;
  filterUpcoming: string;
  filterCompleted: string;
  pendingNote: string;
}

export function CampaignsBoard({
  filterAll,
  filterUpcoming,
  filterCompleted,
  pendingNote,
}: CampaignsBoardProps) {
  const [filter, setFilter] = useState<CampaignFilter>('all');

  const tabs: { key: CampaignFilter; label: string }[] = [
    { key: 'all', label: filterAll },
    { key: 'upcoming', label: filterUpcoming },
    { key: 'completed', label: filterCompleted },
  ];

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Campaign phase filter"
        className="flex flex-wrap gap-2 border-b border-border pb-4"
      >
        {tabs.map((tab) => {
          const isSelected = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setFilter(tab.key)}
              className={cn(
                'cursor-pointer rounded-sm px-4 py-2 text-sm font-medium transition-colors',
                isSelected
                  ? 'bg-green text-ivory'
                  : 'bg-paper text-navy hover:bg-sage/60'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-start gap-3 rounded-sm border border-border bg-paper p-6">
        <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-green" />
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-green">
            {tabs.find((t) => t.key === filter)?.label}
          </p>
          <p className="text-sm leading-relaxed text-ink-muted">{pendingNote}</p>
        </div>
      </div>
    </div>
  );
}
