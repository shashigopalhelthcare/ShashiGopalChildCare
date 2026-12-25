'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import type { FoundationProgram, ProgramStatus } from '@/lib/programs-data';
import { ProgramFilter, type ProgramTab } from '@/components/programs/ProgramFilter';
import { ProgramGrid } from '@/components/programs/ProgramGrid';
import { ProgramDetailModal } from '@/components/programs/ProgramDetailModal';

interface InitiativeProgramShowcaseProps {
  sectionId?: string;
  upcoming: FoundationProgram[];
  past: FoundationProgram[];
  isHi: boolean;
  eyebrow?: string;
  heading: string;
  upcomingLabel: string;
  pastLabel: string;
  viewDetailsLabel: string;
  statusLabels: Record<ProgramStatus, string>;
  emptyUpcomingTitle: string;
  emptyUpcomingBody: string;
  emptyPastTitle: string;
  emptyPastBody: string;
  accentHex?: string;
  tintBgClass?: string;
}

export function InitiativeProgramShowcase({
  sectionId = 'initiative-programs',
  upcoming,
  past,
  isHi,
  heading,
  upcomingLabel,
  pastLabel,
  viewDetailsLabel,
  statusLabels,
  emptyUpcomingTitle,
  emptyUpcomingBody,
  emptyPastTitle,
  emptyPastBody,
  accentHex = '#245B42',
  tintBgClass = 'bg-[#FAF8F5]',
}: InitiativeProgramShowcaseProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';
  const [activeTab, setActiveTab] = useState<ProgramTab>('upcoming');
  const [selectedProgram, setSelectedProgram] = useState<FoundationProgram | null>(null);

  useEffect(() => {
    const onTabSwitch = (event: Event) => {
      const custom = event as CustomEvent<{ sectionId?: string; tab?: ProgramTab }>;
      if (custom.detail?.sectionId === sectionId && custom.detail?.tab) {
        setActiveTab(custom.detail.tab);
      }
    };
    window.addEventListener('initiative-event-tab', onTabSwitch);
    return () => window.removeEventListener('initiative-event-tab', onTabSwitch);
  }, [sectionId]);

  const visiblePrograms = activeTab === 'upcoming' ? upcoming : past;

  return (
    <section
      id={sectionId}
      className={`scroll-mt-24 border-t border-[#29233D]/10 py-12 md:py-16 ${tintBgClass}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-3xl font-normal text-[#29233D] sm:text-4xl"
            >
              {heading}
            </h2>
          </div>

          <ProgramFilter
            activeTab={activeTab}
            onChange={setActiveTab}
            upcomingLabel={upcomingLabel}
            pastLabel={pastLabel}
            upcomingCount={upcoming.length}
            pastCount={past.length}
            accentHex={accentHex}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={isMinimal ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={isMinimal ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProgramGrid
              programs={visiblePrograms}
              isHi={isHi}
              viewDetailsLabel={viewDetailsLabel}
              statusLabels={statusLabels}
              emptyTitle={
                activeTab === 'upcoming' ? emptyUpcomingTitle : emptyPastTitle
              }
              emptyBody={
                activeTab === 'upcoming' ? emptyUpcomingBody : emptyPastBody
              }
              onSelect={setSelectedProgram}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <ProgramDetailModal
        program={selectedProgram}
        isHi={isHi}
        statusLabels={statusLabels}
        onClose={() => setSelectedProgram(null)}
      />
    </section>
  );
}
