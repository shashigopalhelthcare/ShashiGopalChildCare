'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, RefreshCw, Upload, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import type { MediaAsset, SignedUploadParams } from '@/lib/media/types';

interface QueuedFile {
  id: string;
  file: File;
  previewUrl: string;
  altText: string;
  progress: number;
  status: 'pending' | 'uploading' | 'verifying' | 'done' | 'error' | 'cancelled';
  error?: string;
  xhr?: XMLHttpRequest;
}

export interface AlbumPrefill {
  albumId?: string;
  headingEn: string;
  headingHi: string;
  subheadingEn: string;
  subheadingHi: string;
}

interface MediaUploaderProps {
  prefillAlbum?: AlbumPrefill | null;
  onClearPrefill?: () => void;
  onUploaded?: (asset: MediaAsset) => void;
  onBatchSuccess?: (uploadedCount: number) => void;
}

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const MAX_CONCURRENT_UPLOADS = 2;

async function prepareImageForUpload(
  file: File
): Promise<{ blob: Blob; hasAlpha: boolean; mime: string }> {
  const isAlpha = file.type === 'image/png' || file.type === 'image/webp';
  const targetMime = isAlpha ? 'image/webp' : 'image/jpeg';

  // Draw through Canvas to strip EXIF/GPS metadata while preserving original aspect ratio
  const bitmap = await createImageBitmap(file);
  const { width: srcW, height: srcH } = bitmap;

  const maxDim = 2000;
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const dw = Math.max(1, Math.round(srcW * scale));
  const dh = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = dw;
  canvas.height = dh;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return { blob: file, hasAlpha: isAlpha, mime: file.type };
  }
  ctx.drawImage(bitmap, 0, 0, dw, dh);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Image encoding failed'))),
      targetMime,
      0.88
    );
  });

  return { blob, hasAlpha: isAlpha, mime: targetMime };
}

export function MediaUploader({
  prefillAlbum,
  onClearPrefill,
  onUploaded,
  onBatchSuccess,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const doneButtonRef = useRef<HTMLButtonElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [isDragging, setIsDragging] = useState(false);
  const [langTab, setLangTab] = useState<'en' | 'hi'>('en');
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [successCount, setSuccessCount] = useState<number | null>(null);

  const [batchAlbumId, setBatchAlbumId] = useState<string>(() =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-0000-4000-8000-000000000000`
  );
  const [headingEn, setHeadingEn] = useState('');
  const [headingHi, setHeadingHi] = useState('');
  const [subheadingEn, setSubheadingEn] = useState('');
  const [subheadingHi, setSubheadingHi] = useState('');
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [noPhiConfirmed, setNoPhiConfirmed] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [batchUploading, setBatchUploading] = useState(false);

  useEffect(() => {
    if (!prefillAlbum) return;
    if (prefillAlbum.albumId) {
      setBatchAlbumId(prefillAlbum.albumId);
    }
    setHeadingEn(prefillAlbum.headingEn);
    setHeadingHi(prefillAlbum.headingHi);
    setSubheadingEn(prefillAlbum.subheadingEn);
    setSubheadingHi(prefillAlbum.subheadingHi);
    setGlobalError('');
  }, [prefillAlbum]);

  useEffect(() => {
    if (successCount === null) return;
    doneButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSuccessCount(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [successCount]);

  const resetUploadForm = (itemsToRelease: QueuedFile[]) => {
    for (const item of itemsToRelease) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setQueue([]);
    setHeadingEn('');
    setHeadingHi('');
    setSubheadingEn('');
    setSubheadingHi('');
    setConsentConfirmed(false);
    setNoPhiConfirmed(false);
    setGlobalError('');
    setLangTab('en');
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    onClearPrefill?.();
    setBatchAlbumId(
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-0000-4000-8000-000000000000`
    );
  };

  const addFiles = (files: FileList | File[]) => {
    setGlobalError('');
    const next: QueuedFile[] = [];
    for (const file of Array.from(files)) {
      if (!ALLOWED_TYPES.has(file.type)) {
        setGlobalError(`Unsupported format: ${file.name}. Use JPEG, PNG, WebP, or AVIF.`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setGlobalError(`${file.name} exceeds the 5 MB limit.`);
        continue;
      }
      const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      next.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        altText: baseName || 'Gallery photograph',
        progress: 0,
        status: 'pending',
      });
    }
    if (next.length > 0) {
      setQueue((prev) => [...prev, ...next]);
    }
  };

  const updateItem = (id: string, patch: Partial<QueuedFile>) => {
    setQueue((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  };

  const removeItem = (id: string) => {
    setQueue((prev) => {
      const target = prev.find((q) => q.id === id);
      if (target) {
        target.xhr?.abort();
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((q) => q.id !== id);
    });
  };

  const uploadSingle = async (item: QueuedFile, indexInQueue: number): Promise<boolean> => {
    updateItem(item.id, { status: 'uploading', progress: 5, error: undefined });

    try {
      const { blob, hasAlpha, mime } = await prepareImageForUpload(item.file);

      const signRes = await fetch('/api/admin/media/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          initiative: 'general',
          entityType: 'gallery',
          mimeType: mime,
          fileSize: blob.size,
          consentConfirmed: true,
          noPatientPhiConfirmed: true,
        }),
      });

      const signData = (await signRes.json()) as SignedUploadParams & { error?: string };
      if (!signRes.ok || !signData.signature) {
        updateItem(item.id, {
          status: 'error',
          error: signData.error ?? 'Could not prepare upload.',
        });
        return false;
      }

      const cloudRes = await new Promise<{
        public_id: string;
        version: number;
        signature: string;
        secure_url: string;
        format: string;
        width: number;
        height: number;
        bytes: number;
      }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        updateItem(item.id, { xhr });

        const fd = new FormData();
        fd.append('file', blob, item.file.name);
        fd.append('api_key', signData.apiKey);
        fd.append('timestamp', String(signData.timestamp));
        fd.append('signature', signData.signature);
        fd.append('folder', signData.folder);

        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            const pct = Math.min(95, Math.round((ev.loaded / ev.total) * 90) + 5);
            updateItem(item.id, { progress: pct });
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(JSON.parse(xhr.responseText));
          } else {
            reject(new Error(`Upload failed (${xhr.status})`));
          }
        };

        xhr.onerror = () => reject(new Error('Network error during upload'));
        xhr.onabort = () => reject(new Error('CANCELLED'));
        xhr.open('POST', signData.uploadUrl);
        xhr.send(fd);
      });

      updateItem(item.id, { status: 'verifying', progress: 98, xhr: undefined });

      const cleanHeadingEn = headingEn.trim();
      const cleanHeadingHi = headingHi.trim();
      const cleanSubEn = subheadingEn.trim();
      const cleanSubHi = subheadingHi.trim();

      const verifyRes = await fetch('/api/admin/media/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publicId: cloudRes.public_id,
          version: cloudRes.version,
          signature: cloudRes.signature,
          secureUrl: cloudRes.secure_url,
          format: cloudRes.format,
          width: cloudRes.width,
          height: cloudRes.height,
          bytes: cloudRes.bytes,
          hasAlpha,
          initiative: 'general',
          entityType: 'gallery',
          albumId: batchAlbumId,
          campaignHeadingEn: cleanHeadingEn,
          campaignHeadingHi: cleanHeadingHi,
          altEn: `${cleanHeadingEn} — ${item.altText}`.slice(0, 220),
          altHi: cleanHeadingHi ? `${cleanHeadingHi} — ${item.altText}`.slice(0, 220) : '',
          captionEn: cleanSubEn,
          captionHi: cleanSubHi,
          sortOrder: indexInQueue * 10,
          status: 'published',
          consentConfirmed: true,
          noPatientPhiConfirmed: true,
        }),
      });

      const verifyData = (await verifyRes.json()) as {
        asset?: MediaAsset;
        error?: string;
      };

      if (!verifyRes.ok || !verifyData.asset) {
        updateItem(item.id, {
          status: 'error',
          error: verifyData.error ?? 'Could not save photograph.',
        });
        return false;
      }

      updateItem(item.id, { status: 'done', progress: 100 });
      onUploaded?.(verifyData.asset);
      return true;
    } catch (err) {
      if (err instanceof Error && err.message === 'CANCELLED') {
        updateItem(item.id, { status: 'cancelled', progress: 0, xhr: undefined });
      } else {
        updateItem(item.id, {
          status: 'error',
          xhr: undefined,
          error: err instanceof Error ? err.message : 'Upload failed.',
        });
      }
      return false;
    }
  };

  const handleRetrySingle = async (item: QueuedFile, indexInQueue: number) => {
    if (!headingEn.trim() || !consentConfirmed || !noPhiConfirmed) {
      setGlobalError(
        'Please ensure the heading and both consent confirmations are checked before retrying.'
      );
      return;
    }
    setGlobalError('');
    const ok = await uploadSingle(item, indexInQueue);
    if (ok) {
      const remainingUnfinished = queue.filter(
        (q) => q.id !== item.id && q.status !== 'done'
      );
      if (remainingUnfinished.length === 0) {
        const total = queue.length;
        resetUploadForm(queue);
        setSuccessCount(total);
        onBatchSuccess?.(total);
      }
    }
  };

  const handleUploadAndPublish = async () => {
    setGlobalError('');
    if (!headingEn.trim()) {
      setLangTab('en');
      setGlobalError('Please enter an album heading before uploading.');
      return;
    }
    if (!consentConfirmed || !noPhiConfirmed) {
      setGlobalError(
        'Please confirm both publication consent and patient privacy before uploading.'
      );
      return;
    }

    const targets = queue
      .map((item, idx) => ({ item, idx }))
      .filter(
        ({ item }) =>
          item.status === 'pending' ||
          item.status === 'error' ||
          item.status === 'cancelled'
      );

    if (targets.length === 0) return;

    setBatchUploading(true);
    let failureCount = 0;
    let successInBatch = 0;
    try {
      let cursor = 0;
      const runWorker = async () => {
        while (cursor < targets.length) {
          const current = targets[cursor++];
          const ok = await uploadSingle(current.item, current.idx);
          if (ok) successInBatch += 1;
          else failureCount += 1;
        }
      };

      const workers = Array.from(
        { length: Math.min(MAX_CONCURRENT_UPLOADS, targets.length) },
        () => runWorker()
      );
      await Promise.all(workers);

      if (failureCount === 0 && successInBatch > 0) {
        const totalUploaded = queue.length;
        resetUploadForm(queue);
        setSuccessCount(totalUploaded);
        onBatchSuccess?.(totalUploaded);
      } else if (failureCount > 0) {
        setGlobalError(
          `${failureCount} photograph(s) failed to upload. You can retry the failed items below without re-uploading completed ones.`
        );
      }
    } finally {
      setBatchUploading(false);
    }
  };

  const uploadableCount = queue.filter(
    (q) => q.status === 'pending' || q.status === 'error' || q.status === 'cancelled'
  ).length;

  return (
    <div className="space-y-5 rounded-sm border border-border bg-paper p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-navy">
            {prefillAlbum ? `Add Photos to "${prefillAlbum.headingEn}"` : 'Create Photo Album'}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Enter a heading, optional subheading, and select multiple photographs to publish together.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {prefillAlbum && onClearPrefill ? (
            <button
              type="button"
              onClick={() => {
                onClearPrefill();
                setBatchAlbumId(crypto.randomUUID());
                setHeadingEn('');
                setHeadingHi('');
                setSubheadingEn('');
                setSubheadingHi('');
              }}
              className="text-xs font-medium text-ink-muted underline hover:text-navy"
            >
              New Album
            </button>
          ) : null}

          <div
            role="group"
            aria-label="Album language"
            className="inline-flex rounded-sm border border-border bg-ivory p-0.5"
          >
            <button
              type="button"
              onClick={() => setLangTab('en')}
              className={`cursor-pointer rounded-[2px] px-2.5 py-1 text-xs font-semibold transition-colors ${
                langTab === 'en' ? 'bg-purple text-ivory' : 'text-navy hover:text-purple'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLangTab('hi')}
              className={`cursor-pointer rounded-[2px] px-2.5 py-1 text-xs font-semibold transition-colors ${
                langTab === 'hi' ? 'bg-purple text-ivory' : 'text-navy hover:text-purple'
              }`}
            >
              हिं
            </button>
          </div>
        </div>
      </div>

      {/* Heading & Subheading */}
      {langTab === 'en' ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-navy">
              Heading <span className="text-error">*</span>
            </label>
            <Input
              value={headingEn}
              onChange={(e) => setHeadingEn(e.target.value)}
              placeholder="e.g. Free Children Health Camp 2026"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-navy">
              Subheading <span className="text-ink-muted">(Optional)</span>
            </label>
            <Input
              value={subheadingEn}
              onChange={(e) => setSubheadingEn(e.target.value)}
              placeholder="e.g. Pediatric checkup & wellness camp in Bilaspur"
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-navy">
              शीर्षक (Hindi Heading)
            </label>
            <Input
              value={headingHi}
              onChange={(e) => setHeadingHi(e.target.value)}
              placeholder="उदा. निःशुल्क बाल स्वास्थ्य शिविर 2026"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-navy">
              उपशीर्षक (Hindi Subheading, Optional)
            </label>
            <Input
              value={subheadingHi}
              onChange={(e) => setSubheadingHi(e.target.value)}
              placeholder="उदा. बिलासपुर में बाल स्वास्थ्य जांच शिविर"
            />
          </div>
        </div>
      )}

      {/* Multiple Image Selection */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center rounded-sm border-2 border-dashed p-7 text-center transition-colors ${
          isDragging ? 'border-purple bg-purple/5' : 'border-border bg-ivory/50'
        }`}
      >
        <Upload className="mb-2 h-6 w-6 text-purple" aria-hidden="true" />
        <p className="text-sm font-medium text-navy">
          Drag and drop photographs here, or select multiple images
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          JPEG, PNG, WebP, or AVIF · Max 5 MB per photo · Original proportions preserved
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-3"
          onClick={() => inputRef.current?.click()}
        >
          Select Photographs
        </Button>
      </div>

      {/* Selected Image Previews & Overall Progress */}
      {queue.length > 0 ? (
        <div className="space-y-3">
          {(batchUploading || queue.some((q) => q.progress > 0)) ? (
            <div className="space-y-1.5 rounded-sm border border-border bg-ivory/70 p-3">
              <div className="flex items-center justify-between text-xs font-medium text-navy">
                <span>
                  {(() => {
                    const doneCount = queue.filter((q) => q.status === 'done').length;
                    return doneCount === queue.length
                      ? `All ${queue.length} image(s) uploaded`
                      : `Uploading ${doneCount} of ${queue.length} image(s)`;
                  })()}
                </span>
                <span>
                  {Math.round(
                    queue.reduce((acc, q) => acc + q.progress, 0) / queue.length
                  )}
                  %
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-full bg-purple transition-all"
                  style={{
                    width: `${Math.round(
                      queue.reduce((acc, q) => acc + q.progress, 0) / queue.length
                    )}%`,
                  }}
                />
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {queue.map((item, idx) => (
            <div
              key={item.id}
              className="relative overflow-hidden rounded-sm border border-border bg-ivory p-2"
            >
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                aria-label={`Remove ${item.file.name}`}
                className="absolute right-1.5 top-1.5 z-10 rounded-full bg-paper/90 p-1 text-ink-muted shadow-sm hover:text-error"
              >
                <X className="h-3.5 w-3.5" />
              </button>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.previewUrl}
                alt={item.altText}
                className="h-28 w-full rounded-sm bg-paper object-contain"
              />

              <div className="mt-2 space-y-1">
                <div className="h-1 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className={`h-full transition-all ${
                      item.status === 'error'
                        ? 'bg-error'
                        : item.status === 'done'
                          ? 'bg-green'
                          : 'bg-purple'
                    }`}
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-1 text-[11px]">
                  <span className="truncate text-ink-muted">
                    {item.status === 'done'
                      ? 'Published'
                      : item.status === 'uploading' || item.status === 'verifying'
                        ? `${item.progress}%`
                        : item.status === 'error'
                          ? 'Failed'
                          : 'Ready'}
                  </span>
                  {item.status === 'done' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green" />
                  ) : item.status === 'error' || item.status === 'cancelled' ? (
                    <button
                      type="button"
                      onClick={() => void handleRetrySingle(item, idx)}
                      className="inline-flex items-center gap-0.5 font-medium text-purple hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Retry
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
          </div>
        </div>
      ) : null}

      {/* Compact Consent & Privacy Confirmation */}
      <div className="flex flex-col gap-1.5 rounded-sm border border-border bg-ivory/70 px-4 py-3 text-xs text-navy sm:flex-row sm:flex-wrap sm:gap-x-6">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={consentConfirmed}
            onChange={(e) => setConsentConfirmed(e.target.checked)}
          />
          <span>Publication consent confirmed</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={noPhiConfirmed}
            onChange={(e) => setNoPhiConfirmed(e.target.checked)}
          />
          <span>No sensitive patient medical information</span>
        </label>
      </div>

      {globalError ? (
        <p role="alert" className="text-xs font-medium text-error">
          {globalError}
        </p>
      ) : null}

      {/* Upload & Publish Button */}
      <div className="flex justify-end">
        <Button
          type="button"
          disabled={batchUploading || uploadableCount === 0}
          onClick={() => void handleUploadAndPublish()}
          className="gap-2"
        >
          {batchUploading ? (
            <>
              <BrandedLoader variant="compact" />
              <span>Uploading All Images...</span>
            </>
          ) : (
            <span>Upload All Images</span>
          )}
        </Button>
      </div>

      {/* Upload Success Modal */}
      <AnimatePresence>
        {successCount !== null ? (
          <motion.div
            key="upload-success-modal"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-success-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
            onClick={() => setSuccessCount(null)}
          >
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm space-y-4 rounded-md border border-border bg-paper p-6 text-center shadow-xl"
            >
              <motion.div
                initial={shouldReduceMotion ? false : { scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage/50 text-green"
              >
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </motion.div>

              <div className="space-y-1.5">
                <h3
                  id="upload-success-title"
                  className="font-[family-name:var(--font-display)] text-xl font-semibold text-navy"
                >
                  Upload Successful!
                </h3>
                <p className="text-sm text-ink-muted">
                  {successCount}{' '}
                  {successCount === 1 ? 'photograph' : 'photographs'} uploaded and published to the public Gallery.
                </p>
              </div>

              <div className="pt-1">
                <button
                  ref={doneButtonRef}
                  type="button"
                  onClick={() => setSuccessCount(null)}
                  className="w-full cursor-pointer rounded-sm bg-purple px-4 py-2 text-sm font-medium text-ivory transition-colors hover:bg-purple/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple focus-visible:ring-offset-2"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
