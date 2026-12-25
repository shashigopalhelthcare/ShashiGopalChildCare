'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Users,
  X,
} from 'lucide-react';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import type { FoundationProgram, ProgramStatus } from '@/lib/programs-data';
import { ProgramGallery } from './ProgramGallery';

interface ProgramDetailModalProps {
  program: FoundationProgram | null;
  isHi: boolean;
  statusLabels: Record<ProgramStatus, string>;
  onClose: () => void;
}

export function ProgramDetailModal({
  program,
  isHi,
  statusLabels,
  onClose,
}: ProgramDetailModalProps) {
  const { tier } = useAdaptiveMotion();
  const isMinimal = tier === 'minimal';
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!program) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    const scrollY = window.scrollY;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      window.scrollTo(0, scrollY);
      previousFocusRef.current?.focus?.();
    };
  }, [program, onClose]);

  const title = program
    ? isHi && program.titleHi
      ? program.titleHi
      : program.titleEn
    : '';
  const fullDesc = program
    ? isHi && program.fullDescHi
      ? program.fullDescHi
      : program.fullDescEn
    : '';
  const dateLabel = program
    ? isHi && program.dateLabelHi
      ? program.dateLabelHi
      : program.dateLabelEn
    : '';
  const timeLabel = program
    ? isHi && program.timeLabelHi
      ? program.timeLabelHi
      : program.timeLabelEn
    : '';
  const venue = program
    ? isHi && program.venueHi
      ? program.venueHi
      : program.venueEn
    : '';
  const location = program
    ? isHi && program.locationHi
      ? program.locationHi
      : program.locationEn
    : '';
  const organizers = program
    ? isHi && program.organizersHi.length > 0
      ? program.organizersHi
      : program.organizersEn
    : [];
  const highlights = program
    ? isHi && program.highlightsHi.length > 0
      ? program.highlightsHi
      : program.highlightsEn
    : [];
  const instructions = program
    ? isHi && (program.instructionsHi?.length ?? 0) > 0
      ? program.instructionsHi ?? []
      : program.instructionsEn ?? []
    : [];
  const verifiedResults = program
    ? isHi && (program.verifiedResultsHi?.length ?? 0) > 0
      ? program.verifiedResultsHi ?? []
      : program.verifiedResultsEn ?? []
    : [];

  return (
    <AnimatePresence>
      {program ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="program-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6"
        >
          {/* Dimmed Backdrop */}
          <motion.div
            initial={isMinimal ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-[#29233D]/60 backdrop-blur-[2px]"
          />

          {/* Modal Dialog */}
          <motion.div
            initial={
              isMinimal
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              isMinimal
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 8 }
            }
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#29233D]/15 bg-[#FAF8F5] shadow-2xl sm:max-h-[88vh]"
          >
            {/* Close Button */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={isHi ? 'बंद करें' : 'Close dialog'}
              className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/92 text-[#29233D] shadow-md transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C2038]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="overflow-y-auto">
              {/* Large Cover Photograph */}
              <div className="relative aspect-[16/9] w-full bg-[#F4E4E7]">
                <Image
                  src={program.coverImage}
                  alt={title}
                  fill
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-cover"
                />
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                {/* Status + Title + Meta */}
                <div className="space-y-3">
                  <span className="inline-block rounded-full border border-[#8C2038]/20 bg-[#F4E4E7] px-3 py-1 text-xs font-semibold text-[#8C2038]">
                    {statusLabels[program.status]}
                  </span>
                  <h3
                    id="program-modal-title"
                    style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                    className="text-2xl font-normal leading-snug text-[#29233D] sm:text-3xl"
                  >
                    {title}
                  </h3>

                  <div className="grid gap-3 border-y border-[#29233D]/10 py-4 text-sm text-[#29233D]/85 sm:grid-cols-2">
                    <div className="flex items-start gap-2.5">
                      <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#8C2038]" />
                      <div>
                        <p className="font-medium">{dateLabel}</p>
                        {timeLabel ? (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#5E5A66]">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{timeLabel}</span>
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#245B42]" />
                      <div>
                        {venue ? <p className="font-medium">{venue}</p> : null}
                        {location ? (
                          <p className="text-xs text-[#5E5A66]">{location}</p>
                        ) : null}
                        {program.directionsUrl ? (
                          <a
                            href={program.directionsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#8C2038] hover:underline"
                          >
                            <span>{isHi ? 'दिशा-निर्देश देखें' : 'Get Directions'}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Complete Description */}
                {fullDesc ? (
                  <p className="text-sm leading-relaxed text-[#29233D]/85 sm:text-base">
                    {fullDesc}
                  </p>
                ) : null}

                {/* Organizers & Collaborators */}
                {organizers.length > 0 ? (
                  <div className="space-y-2">
                    <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#29233D]/70">
                      <Users className="h-3.5 w-3.5 text-[#8C2038]" />
                      <span>
                        {isHi ? 'आयोजक एवं सहयोगी' : 'Organizers & Collaborators'}
                      </span>
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {organizers.map((org, idx) => (
                        <span
                          key={idx}
                          className="rounded-full border border-[#29233D]/12 bg-white px-3 py-1 text-xs font-medium text-[#29233D]"
                        >
                          {org}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Program Highlights */}
                {highlights.length > 0 ? (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#29233D]/70">
                      {isHi ? 'मुख्य बिंदु' : 'Program Highlights'}
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#29233D]/85">
                      {highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#245B42]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {/* Participation Instructions (Upcoming) */}
                {program.status === 'upcoming' && instructions.length > 0 ? (
                  <div className="rounded-xl border border-[#8C2038]/18 bg-[#F4E4E7]/55 p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C2038]">
                      {isHi ? 'सहभागिता निर्देश' : 'Participation Instructions'}
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-sm text-[#29233D]/85">
                      {instructions.map((step, idx) => (
                        <li key={idx}>• {step}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {/* Verified Results (Completed) */}
                {program.status === 'completed' && verifiedResults.length > 0 ? (
                  <div className="rounded-xl border border-[#245B42]/20 bg-[#EBF3EE]/70 p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#245B42]">
                      {isHi ? 'सत्यापित परिणाम' : 'Verified Program Outcomes'}
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-sm text-[#29233D]/85">
                      {verifiedResults.map((res, idx) => (
                        <li key={idx}>• {res}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {/* Additional Photographs Gallery */}
                <ProgramGallery
                  photos={program.gallery}
                  isHi={isHi}
                  heading={isHi ? 'कार्यक्रम गैलरी' : 'Additional Photographs'}
                />
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
