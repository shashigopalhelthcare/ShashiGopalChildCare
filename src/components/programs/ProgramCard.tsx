'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowRight, Calendar, Clock, MapPin } from 'lucide-react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import type { FoundationProgram, ProgramStatus } from '@/lib/programs-data';

interface ProgramCardProps {
  program: FoundationProgram;
  isHi: boolean;
  index: number;
  viewDetailsLabel: string;
  statusLabels: Record<ProgramStatus, string>;
  onSelect: (program: FoundationProgram) => void;
}

const STATUS_BADGE_STYLES: Record<ProgramStatus, string> = {
  upcoming: 'bg-[#F4E4E7] text-[#8C2038] border-[#8C2038]/20',
  completed: 'bg-[#E3EFE8] text-[#245B42] border-[#245B42]/20',
  postponed: 'bg-[#F7EFE0] text-[#7A5416] border-[#D6A55D]/35',
  cancelled: 'bg-[#EFECEF] text-[#5E5A66] border-[#29233D]/15',
};

export function ProgramCard({
  program,
  isHi,
  index,
  viewDetailsLabel,
  statusLabels,
  onSelect,
}: ProgramCardProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';

  const title = isHi && program.titleHi ? program.titleHi : program.titleEn;
  const desc = isHi && program.shortDescHi ? program.shortDescHi : program.shortDescEn;
  const dateLabel = isHi && program.dateLabelHi ? program.dateLabelHi : program.dateLabelEn;
  const timeLabel = isHi && program.timeLabelHi ? program.timeLabelHi : program.timeLabelEn;
  const location = isHi && program.locationHi ? program.locationHi : program.locationEn;

  const displayStatusLabel =
    program.status === 'postponed' || program.status === 'cancelled'
      ? statusLabels[program.status]
      : program.dateClassification === 'today'
        ? isHi
          ? 'आज'
          : 'Today'
        : program.dateClassification === 'ongoing'
          ? isHi
            ? 'जारी है'
            : 'Ongoing'
          : program.dateClassification === 'past'
            ? statusLabels.completed
            : statusLabels.upcoming;

  const badgeStyle =
    program.status === 'postponed' || program.status === 'cancelled'
      ? STATUS_BADGE_STYLES[program.status]
      : program.dateClassification === 'past'
        ? STATUS_BADGE_STYLES.completed
        : STATUS_BADGE_STYLES.upcoming;

  return (
    <motion.article
      initial={isMinimal ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.45,
        delay: isMinimal ? 0 : Math.min(index * 0.07, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={isMinimal ? undefined : { y: -5 }}
      className="h-full"
    >
      <button
        type="button"
        onClick={() => onSelect(program)}
        className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#29233D]/12 bg-white text-left shadow-[0_8px_24px_-12px_rgba(41,35,61,0.14)] transition-colors hover:border-[#8C2038]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C2038]"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4E4E7]">
          <Image
            src={program.coverImage}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <span
            className={`absolute left-3 top-3 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide ${badgeStyle}`}
          >
            {displayStatusLabel}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#8C2038]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dateLabel}</span>
              </span>
              {timeLabel ? (
                <span className="inline-flex items-center gap-1.5 text-[#29233D]/70">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{timeLabel}</span>
                </span>
              ) : null}
            </div>

            <h3
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-xl font-normal leading-snug text-[#29233D] transition-colors group-hover:text-[#8C2038]"
            >
              {title}
            </h3>

            {location ? (
              <p className="inline-flex items-center gap-1.5 text-xs text-[#29233D]/70">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#245B42]" aria-hidden="true" />
                <span>{location}</span>
              </p>
            ) : null}

            <p className="line-clamp-3 text-sm leading-relaxed text-[#5E5A66]">
              {desc}
            </p>
          </div>

          <div className="mt-5 flex items-center gap-1.5 border-t border-[#29233D]/8 pt-3.5 text-sm font-semibold text-[#8C2038]">
            <span>{viewDetailsLabel}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </div>
        </div>
      </button>
    </motion.article>
  );
}
