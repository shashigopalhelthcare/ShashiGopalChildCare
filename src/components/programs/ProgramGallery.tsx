'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import type { ProgramGalleryPhoto } from '@/lib/programs-data';

interface ProgramGalleryProps {
  photos: ProgramGalleryPhoto[];
  isHi: boolean;
  heading: string;
}

export function ProgramGallery({ photos, isHi, heading }: ProgramGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (photos.length === 0) return null;

  const active = photos[activeIdx] ?? photos[0];
  const alt = isHi && active.altHi ? active.altHi : active.altEn;

  return (
    <div className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#29233D]/70">
        {heading}
      </h4>
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#FAF8F5]">
        <OptimizedImage
          src={active.src}
          alt={alt}
          fill
          deliveryWidth={1200}
          sizes="(max-width: 768px) 100vw, 720px"
          className="object-contain"
        />
        {photos.length > 1 ? (
          <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() =>
                setActiveIdx((i) => (i - 1 + photos.length) % photos.length)
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#29233D] shadow-sm transition-colors hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => setActiveIdx((i) => (i + 1) % photos.length)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#29233D] shadow-sm transition-colors hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>

      {photos.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((photo, idx) => (
            <button
              key={`${photo.src}-${idx}`}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-md border-2 transition-opacity ${
                idx === activeIdx
                  ? 'border-[#8C2038] opacity-100'
                  : 'border-transparent opacity-65 hover:opacity-100'
              }`}
            >
              <OptimizedImage
                src={photo.src}
                alt={isHi && photo.altHi ? photo.altHi : photo.altEn}
                fill
                deliveryWidth={240}
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
