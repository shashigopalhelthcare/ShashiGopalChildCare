'use client';

import { Calendar, Droplets } from 'lucide-react';
import type { FoundationProgram, ProgramStatus } from '@/lib/programs-data';
import { ProgramCard } from './ProgramCard';

interface ProgramGridProps {
  programs: FoundationProgram[];
  isHi: boolean;
  viewDetailsLabel: string;
  statusLabels: Record<ProgramStatus, string>;
  emptyTitle: string;
  emptyBody: string;
  onSelect: (program: FoundationProgram) => void;
}

export function ProgramGrid({
  programs,
  isHi,
  viewDetailsLabel,
  statusLabels,
  emptyTitle,
  emptyBody,
  onSelect,
}: ProgramGridProps) {
  if (programs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[#8C2038]/15 bg-white/85 px-6 py-14 text-center shadow-[0_8px_24px_-14px_rgba(140,32,56,0.12)]">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#F4E4E7] text-[#8C2038]">
          <Droplets className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          className="text-2xl font-normal text-[#29233D]"
        >
          {emptyTitle}
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5E5A66]">
          {emptyBody}
        </p>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#245B42]/20 bg-[#EBF3EE] px-4 py-1.5 text-xs font-medium text-[#245B42]">
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {isHi
              ? 'प्रशासन पैनल से प्रकाशित होने पर शिविर विवरण यहाँ दिखेंगे'
              : 'Verified camp schedules appear here once published'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {programs.map((program, idx) => (
        <ProgramCard
          key={program.id}
          program={program}
          isHi={isHi}
          index={idx}
          viewDetailsLabel={viewDetailsLabel}
          statusLabels={statusLabels}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
