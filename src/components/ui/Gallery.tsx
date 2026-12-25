'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import { DURATION, EASE_EDITORIAL } from '@/lib/motion';

export interface GalleryPhoto {
  id: string;
  albumId?: string;
  src: string;
  width?: number;
  height?: number;
  hasAlpha?: boolean;
  alt: string;
  caption?: string;
  campaignHeading?: string;
  initiative: string;
  programId?: string;
  programTitle?: string;
  programDate?: string;
  programLocation?: string;
  mediaRole?: 'cover' | 'gallery';
}

interface AlbumSection {
  key: string;
  heading: string;
  subheading?: string;
  entries: { photo: GalleryPhoto; flatIdx: number }[];
}

interface EditorialGalleryProps {
  items: GalleryPhoto[];
  isHi?: boolean;
}

export function EditorialGallery({ items, isHi = false }: EditorialGalleryProps) {
  const t = useTranslations('Gallery');
  const shouldReduceMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const albums = useMemo<AlbumSection[]>(() => {
    const map = new Map<string, AlbumSection>();
    items.forEach((photo, flatIdx) => {
      const heading =
        photo.campaignHeading?.trim() ||
        photo.programTitle?.trim() ||
        (isHi ? 'सामुदायिक झलकियाँ' : 'Community Highlights');
      const key = photo.albumId
        ? `album:${photo.albumId}`
        : `heading:${heading.toLowerCase()}`;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          key,
          heading,
          subheading: photo.caption?.trim() || undefined,
          entries: [{ photo, flatIdx }],
        });
      } else {
        existing.entries.push({ photo, flatIdx });
        if (!existing.subheading && photo.caption?.trim()) {
          existing.subheading = photo.caption.trim();
        }
      }
    });
    return Array.from(map.values());
  }, [items, isHi]);

  const openLightbox = (index: number, triggerEl: HTMLElement) => {
    lastTriggerRef.current = triggerEl;
    setActiveIndex(index);
  };

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + items.length) % items.length
    );
  }, [items.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % items.length
    );
  }, [items.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  const activePhoto = activeIndex !== null ? items[activeIndex] : null;

  if (items.length === 0) {
    return (
      <div className="rounded-sm border border-border bg-paper p-10 text-center text-sm text-ink-muted">
        {isHi
          ? 'प्रकाशित फोटो एल्बम शीघ्र ही यहाँ दिखाई देंगे।'
          : 'Published photo albums will appear here.'}
      </div>
    );
  }

  return (
    <div className="space-y-14">
      {albums.map((album) => (
        <section key={album.key} className="space-y-5">
          <div className="space-y-1.5 border-b border-border/80 pb-3">
            <h2
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-2xl font-normal text-navy sm:text-3xl"
            >
              {album.heading}
            </h2>
            {album.subheading ? (
              <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
                {album.subheading}
              </p>
            ) : null}
          </div>

          <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3 xl:columns-4">
            {album.entries.map(({ photo, flatIdx }, idx) => {
              const w = photo.width && photo.width > 0 ? photo.width : 1200;
              const h = photo.height && photo.height > 0 ? photo.height : 900;

              return (
                <motion.figure
                  key={photo.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.38,
                    delay: Math.min((idx % 8) * 0.04, 0.24),
                    ease: EASE_EDITORIAL,
                  }}
                  className="group break-inside-avoid overflow-hidden rounded-lg border border-border/80 bg-paper shadow-[0_6px_20px_-14px_rgba(36,55,70,0.22)] transition-shadow duration-300 hover:shadow-[0_14px_30px_-14px_rgba(96,45,145,0.22)]"
                >
                  <button
                    type="button"
                    onClick={(e) => openLightbox(flatIdx, e.currentTarget)}
                    className="relative block w-full cursor-pointer overflow-hidden bg-[#FAF8F5] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-purple"
                    aria-label={photo.alt || album.heading}
                  >
                    <OptimizedImage
                      src={photo.src}
                      alt={photo.alt}
                      width={w}
                      height={h}
                      deliveryWidth={900}
                      preserveAlpha={photo.hasAlpha}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                      className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-2.5 top-2.5 rounded-full bg-navy/65 p-1.5 text-ivory opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </motion.figure>
              );
            })}
          </div>
        </section>
      ))}

      {/* Accessible Full-Screen Lightbox */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null ? (
          <motion.div
            key="gallery-lightbox"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.fast }}
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.alt || 'Image viewer'}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-navy/95 p-4 sm:p-6"
            onClick={closeLightbox}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(delta) > 48) {
                if (delta > 0) showPrev();
                else showNext();
              }
            }}
          >
            <div
              className="mb-3 flex w-full max-w-6xl items-center justify-between text-ivory"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="text-xs font-medium tracking-wider text-ivory/80">
                {activeIndex + 1} / {items.length}
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeLightbox}
                aria-label={t('closeLightbox')}
                className="cursor-pointer rounded-full border border-ivory/25 p-2 text-ivory transition-colors hover:bg-ivory/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className="relative flex w-full max-w-6xl flex-1 items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {items.length > 1 ? (
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label={t('previousImage')}
                  className="absolute left-0 z-10 cursor-pointer rounded-full border border-ivory/25 bg-navy/70 p-2.5 text-ivory transition-colors hover:bg-ivory/20 sm:left-2"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              ) : null}

              <motion.div
                key={activePhoto.id}
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                className="flex max-h-[76vh] max-w-full items-center justify-center px-10 sm:px-14"
              >
                <OptimizedImage
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  width={activePhoto.width && activePhoto.width > 0 ? activePhoto.width : 1600}
                  height={activePhoto.height && activePhoto.height > 0 ? activePhoto.height : 1200}
                  deliveryWidth={1920}
                  preserveAlpha={activePhoto.hasAlpha}
                  className="max-h-[76vh] w-auto max-w-full rounded-sm object-contain"
                />
              </motion.div>

              {items.length > 1 ? (
                <button
                  type="button"
                  onClick={showNext}
                  aria-label={t('nextImage')}
                  className="absolute right-0 z-10 cursor-pointer rounded-full border border-ivory/25 bg-navy/70 p-2.5 text-ivory transition-colors hover:bg-ivory/20 sm:right-2"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              ) : null}
            </div>

            {activePhoto.campaignHeading || activePhoto.caption ? (
              <div
                className="mt-4 max-w-3xl text-center text-ivory"
                onClick={(e) => e.stopPropagation()}
              >
                {activePhoto.campaignHeading ? (
                  <p className="text-sm font-medium text-ivory">
                    {activePhoto.campaignHeading}
                  </p>
                ) : null}
                {activePhoto.caption ? (
                  <p className="mt-0.5 text-xs text-ivory/75">
                    {activePhoto.caption}
                  </p>
                ) : null}
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
