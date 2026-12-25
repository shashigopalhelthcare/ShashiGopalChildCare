'use client';

import { useMemo, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Form';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { isUpcomingOrOngoing, type DateClassification } from '@/lib/event-classification';
import { PROGRAM_SLUG_TO_INITIATIVE } from '@/lib/media/initiatives';
import type { FoundationSlug } from '@/lib/foundation-data';
import type { FoundationProgram } from '@/lib/programs-data';
import type { MediaAsset, SignedUploadParams } from '@/lib/media/types';

interface EventPhotoItem {
  id: string;
  mediaAssetId?: string;
  src: string;
  altEn: string;
  altHi: string;
  file?: File;
  previewUrl?: string;
}

interface InitiativeEventsManagerProps {
  initiativeSlug: FoundationSlug;
  initiativeTitleEn: string;
  initiativeTitleHi: string;
  initialEvents: FoundationProgram[];
}

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

async function prepareEventImage(
  file: File
): Promise<{ blob: Blob; hasAlpha: boolean; mime: string }> {
  const isAlpha = file.type === 'image/png' || file.type === 'image/webp';
  const targetMime = isAlpha ? 'image/webp' : 'image/jpeg';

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

const CLASSIFICATION_BADGES: Record<DateClassification, { label: string; cls: string }> = {
  today: { label: 'Today', cls: 'bg-purple/10 text-purple border-purple/25' },
  ongoing: { label: 'Ongoing', cls: 'bg-sage/60 text-green border-green/25' },
  upcoming: { label: 'Upcoming', cls: 'bg-gold/20 text-navy border-gold/40' },
  past: { label: 'Past', cls: 'bg-ivory text-ink-muted border-border' },
};

export function InitiativeEventsManager({
  initiativeSlug,
  initiativeTitleEn,
  initiativeTitleHi,
  initialEvents,
}: InitiativeEventsManagerProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [formOpen, setFormOpen] = useState(false);
  const [langTab, setLangTab] = useState<'en' | 'hi'>('en');

  // Form fields
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [titleEn, setTitleEn] = useState('');
  const [titleHi, setTitleHi] = useState('');
  const [shortDescEn, setShortDescEn] = useState('');
  const [shortDescHi, setShortDescHi] = useState('');
  const [fullDescEn, setFullDescEn] = useState('');
  const [fullDescHi, setFullDescHi] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [timeEn, setTimeEn] = useState('');
  const [timeHi, setTimeHi] = useState('');
  const [locationEn, setLocationEn] = useState('');
  const [locationHi, setLocationHi] = useState('');
  const [photos, setPhotos] = useState<EventPhotoItem[]>([]);
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [noPhiConfirmed, setNoPhiConfirmed] = useState(false);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FoundationProgram | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { upcomingEvents, pastEvents } = useMemo(() => {
    const up = initialEvents
      .filter((e) => isUpcomingOrOngoing(e.dateClassification))
      .sort((a, b) => a.dateIso.localeCompare(b.dateIso));
    const past = initialEvents
      .filter((e) => !isUpcomingOrOngoing(e.dateClassification))
      .sort((a, b) => b.dateIso.localeCompare(a.dateIso));
    return { upcomingEvents: up, pastEvents: past };
  }, [initialEvents]);

  const visibleEvents = tab === 'upcoming' ? upcomingEvents : pastEvents;

  const resetForm = () => {
    for (const p of photos) {
      if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
    }
    setEditingId(undefined);
    setTitleEn('');
    setTitleHi('');
    setShortDescEn('');
    setShortDescHi('');
    setFullDescEn('');
    setFullDescHi('');
    setStartDate('');
    setEndDate('');
    setTimeEn('');
    setTimeHi('');
    setLocationEn('');
    setLocationHi('');
    setPhotos([]);
    setConsentConfirmed(false);
    setNoPhiConfirmed(false);
    setFormError('');
    setLangTab('en');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openAddForm = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEditForm = (ev: FoundationProgram) => {
    resetForm();
    setEditingId(ev.id);
    setTitleEn(ev.titleEn);
    setTitleHi(ev.titleHi);
    setShortDescEn(ev.shortDescEn);
    setShortDescHi(ev.shortDescHi);
    setFullDescEn(ev.fullDescEn);
    setFullDescHi(ev.fullDescHi);
    setStartDate(ev.dateIso);
    setEndDate(ev.endDateIso ?? '');
    setTimeEn(ev.timeLabelEn);
    setTimeHi(ev.timeLabelHi);
    setLocationEn(ev.locationEn);
    setLocationHi(ev.locationHi);
    setPhotos(
      ev.gallery.map((g, i) => ({
        id: `existing-${i}-${g.src}`,
        src: g.src,
        altEn: g.altEn,
        altHi: g.altHi,
      }))
    );
    setFormOpen(true);
  };

  const handleFilesSelected = (files: FileList | null) => {
    if (!files) return;
    setFormError('');
    const added: EventPhotoItem[] = [];
    for (const file of Array.from(files)) {
      if (!ALLOWED_TYPES.has(file.type)) {
        setFormError(`Unsupported image format: ${file.name}`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setFormError(`${file.name} exceeds 5 MB limit.`);
        continue;
      }
      added.push({
        id: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        src: '',
        altEn: '',
        altHi: '',
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }
    if (added.length > 0) {
      setPhotos((prev) => [...prev, ...added]);
    }
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const uploadQueuedPhoto = async (
    item: EventPhotoItem,
    index: number
  ): Promise<{ mediaAssetId: string; src: string; altEn: string; altHi: string }> => {
    if (!item.file) {
      throw new Error('Missing file');
    }

    const { blob, hasAlpha, mime } = await prepareEventImage(item.file);
    const mediaInitiative = PROGRAM_SLUG_TO_INITIATIVE[initiativeSlug] ?? 'general';

    const signRes = await fetch('/api/admin/media/sign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        initiative: mediaInitiative,
        entityType: 'program',
        mimeType: mime,
        fileSize: blob.size,
        consentConfirmed: true,
        noPatientPhiConfirmed: true,
      }),
    });

    const signData = (await signRes.json()) as SignedUploadParams & { error?: string };
    if (!signRes.ok || !signData.signature) {
      throw new Error(signData.error ?? 'Failed to sign upload.');
    }

    const fd = new FormData();
    fd.append('file', blob, item.file.name);
    fd.append('api_key', signData.apiKey);
    fd.append('timestamp', String(signData.timestamp));
    fd.append('signature', signData.signature);
    fd.append('folder', signData.folder);

    const cloudRes = await fetch(signData.uploadUrl, { method: 'POST', body: fd });
    if (!cloudRes.ok) {
      throw new Error(`Cloudinary upload failed (${cloudRes.status})`);
    }

    const cloudJson = (await cloudRes.json()) as {
      public_id: string;
      version: number;
      signature: string;
      secure_url: string;
      format: string;
      width: number;
      height: number;
      bytes: number;
    };

    const verifyRes = await fetch('/api/admin/media/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        publicId: cloudJson.public_id,
        version: cloudJson.version,
        signature: cloudJson.signature,
        secureUrl: cloudJson.secure_url,
        format: cloudJson.format,
        width: cloudJson.width,
        height: cloudJson.height,
        bytes: cloudJson.bytes,
        hasAlpha,
        initiative: mediaInitiative,
        entityType: 'program',
        campaignHeadingEn: titleEn.trim(),
        campaignHeadingHi: titleHi.trim(),
        altEn: `${titleEn.trim()} — Photo ${index + 1}`,
        altHi: titleHi.trim() ? `${titleHi.trim()} — फोटो ${index + 1}` : '',
        captionEn: shortDescEn.trim(),
        captionHi: shortDescHi.trim(),
        sortOrder: index * 10,
        status: 'published',
        consentConfirmed: true,
        noPatientPhiConfirmed: true,
      }),
    });

    const verifyJson = (await verifyRes.json()) as {
      asset?: MediaAsset;
      error?: string;
    };
    if (!verifyRes.ok || !verifyJson.asset) {
      throw new Error(verifyJson.error ?? 'Failed to save uploaded photograph.');
    }

    return {
      mediaAssetId: verifyJson.asset.id,
      src: verifyJson.asset.secure_url,
      altEn: verifyJson.asset.alt_en,
      altHi: verifyJson.asset.alt_hi,
    };
  };

  const handleSave = async (
    e: FormEvent,
    publishStatus: 'published' | 'draft' = 'published'
  ) => {
    e.preventDefault();
    if (saving) return;
    setFormError('');

    if (!titleEn.trim()) {
      setLangTab('en');
      setFormError('Event name is required.');
      return;
    }
    if (!startDate) {
      setFormError('Start date is required.');
      return;
    }
    if (endDate && endDate < startDate) {
      setFormError('End date cannot be earlier than start date.');
      return;
    }

    const hasNewFiles = photos.some((p) => Boolean(p.file));
    if (hasNewFiles && (!consentConfirmed || !noPhiConfirmed)) {
      setFormError(
        'Please confirm publication consent and patient privacy for the selected photographs.'
      );
      return;
    }

    setSaving(true);
    try {
      const finalPhotos: Array<{
        mediaAssetId?: string;
        src: string;
        altEn: string;
        altHi: string;
      }> = [];

      for (let i = 0; i < photos.length; i++) {
        const item = photos[i];
        if (item.file) {
          const uploaded = await uploadQueuedPhoto(item, i);
          finalPhotos.push(uploaded);
        } else if (item.src) {
          finalPhotos.push({
            mediaAssetId: item.mediaAssetId,
            src: item.src,
            altEn: item.altEn || titleEn.trim(),
            altHi: item.altHi || titleHi.trim(),
          });
        }
      }

      const res = await fetch('/api/admin/foundation-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId,
          initiativeSlug,
          titleEn: titleEn.trim(),
          titleHi: titleHi.trim(),
          shortDescEn: shortDescEn.trim(),
          shortDescHi: shortDescHi.trim(),
          fullDescEn: fullDescEn.trim(),
          fullDescHi: fullDescHi.trim(),
          startDate,
          endDate,
          timeEn: timeEn.trim(),
          timeHi: timeHi.trim(),
          locationEn: locationEn.trim(),
          locationHi: locationHi.trim(),
          publishStatus,
          photos: finalPhotos,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFormError(payload.error ?? 'Could not save event.');
        return;
      }

      const wasEditing = Boolean(editingId);
      resetForm();
      setFormOpen(false);
      setSuccessMessage(
        wasEditing
          ? 'Event updated successfully.'
          : publishStatus === 'published'
            ? 'Event published successfully.'
            : 'Event saved as draft.'
      );
      router.refresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save event.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (ev: FoundationProgram) => {
    setBusyId(ev.id);
    try {
      const nextStatus = ev.published ? 'draft' : 'published';
      const res = await fetch('/api/admin/foundation-events', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: ev.id,
          initiativeSlug,
          publishStatus: nextStatus,
        }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/foundation-events?id=${encodeURIComponent(
          deleteTarget.id
        )}&slug=${encodeURIComponent(initiativeSlug)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        setDeleteTarget(null);
        router.refresh();
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Initiative Header + Add Event CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-green">
            Navdhara Foundation
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold text-navy">
            {initiativeTitleEn}
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">{initiativeTitleHi}</p>
        </div>

        <Button
          type="button"
          onClick={() => (formOpen ? setFormOpen(false) : openAddForm())}
          className="gap-2"
        >
          {formOpen ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Close Form</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Event</span>
            </>
          )}
        </Button>
      </div>

      {/* Add / Edit Event Form */}
      {formOpen ? (
        <form
          onSubmit={(e) => void handleSave(e, 'published')}
          className="space-y-5 rounded-sm border border-border bg-paper p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-navy">
              {editingId ? 'Edit Event' : `Add Event — ${initiativeTitleEn}`}
            </h2>

            <div className="inline-flex rounded-sm border border-border bg-ivory p-0.5">
              <button
                type="button"
                onClick={() => setLangTab('en')}
                className={`cursor-pointer rounded-[2px] px-2.5 py-1 text-xs font-semibold ${
                  langTab === 'en' ? 'bg-purple text-ivory' : 'text-navy'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLangTab('hi')}
                className={`cursor-pointer rounded-[2px] px-2.5 py-1 text-xs font-semibold ${
                  langTab === 'hi' ? 'bg-purple text-ivory' : 'text-navy'
                }`}
              >
                हिं
              </button>
            </div>
          </div>

          {langTab === 'en' ? (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  Event Name <span className="text-error">*</span>
                </label>
                <Input
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="e.g. Voluntary Blood Donation Camp"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  Short Description
                </label>
                <Input
                  value={shortDescEn}
                  onChange={(e) => setShortDescEn(e.target.value)}
                  placeholder="Concise summary shown on event cards"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  Detailed Event Information
                </label>
                <Textarea
                  rows={4}
                  value={fullDescEn}
                  onChange={(e) => setFullDescEn(e.target.value)}
                  placeholder="Complete details, purpose, and participation notes"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-navy">
                    Location
                  </label>
                  <Input
                    value={locationEn}
                    onChange={(e) => setLocationEn(e.target.value)}
                    placeholder="e.g. Bilaspur, Chhattisgarh"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-navy">
                    Time <span className="text-ink-muted">(Optional)</span>
                  </label>
                  <Input
                    value={timeEn}
                    onChange={(e) => setTimeEn(e.target.value)}
                    placeholder="e.g. 9:00 AM – 2:00 PM"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  कार्यक्रम का नाम (Hindi Event Name)
                </label>
                <Input
                  value={titleHi}
                  onChange={(e) => setTitleHi(e.target.value)}
                  placeholder="उदा. स्वैच्छिक रक्तदान शिविर"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  संक्षिप्त विवरण (Hindi Short Description)
                </label>
                <Input
                  value={shortDescHi}
                  onChange={(e) => setShortDescHi(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  विस्तृत जानकारी (Hindi Detailed Information)
                </label>
                <Textarea
                  rows={4}
                  value={fullDescHi}
                  onChange={(e) => setFullDescHi(e.target.value)}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-navy">
                    स्थान (Hindi Location)
                  </label>
                  <Input
                    value={locationHi}
                    onChange={(e) => setLocationHi(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-navy">
                    समय (Hindi Time, Optional)
                  </label>
                  <Input
                    value={timeHi}
                    onChange={(e) => setTimeHi(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Shared Dates (Supports Future & Historical Dates) */}
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">
                Start Date <span className="text-error">*</span>
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">
                End Date <span className="text-ink-muted">(Optional)</span>
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {/* Multiple Photographs */}
          <div className="space-y-3">
            <label className="block text-xs font-medium text-navy">
              Event Photographs <span className="text-ink-muted">(Multiple allowed; first photo is used as cover)</span>
            </label>
            <div className="flex flex-wrap items-center gap-3 rounded-sm border border-dashed border-border bg-ivory/60 p-4">
              <Upload className="h-5 w-5 text-purple" aria-hidden="true" />
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(e) => handleFilesSelected(e.target.files)}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                Select Photographs
              </Button>
              <span className="text-xs text-ink-muted">
                JPEG, PNG, WebP, or AVIF · Original proportions preserved
              </span>
            </div>

            {photos.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {photos.map((p, idx) => (
                  <div
                    key={p.id}
                    className="relative overflow-hidden rounded-sm border border-border bg-ivory p-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => removePhoto(p.id)}
                      aria-label="Remove photograph"
                      className="absolute right-1 top-1 z-10 rounded-full bg-paper/90 p-1 text-error shadow"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.previewUrl || p.src}
                      alt={p.altEn || 'Event photograph'}
                      className="h-24 w-full rounded-sm bg-paper object-contain"
                    />
                    {idx === 0 ? (
                      <span className="mt-1 block text-center text-[10px] font-semibold text-purple">
                        Cover Photo
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}

            {photos.some((p) => Boolean(p.file)) ? (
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
            ) : null}
          </div>

          {formError ? (
            <p role="alert" className="text-xs font-medium text-error">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={saving}
              onClick={(e) => void handleSave(e, 'draft')}
            >
              Save Draft
            </Button>
            <Button type="submit" size="sm" disabled={saving} className="gap-2">
              {saving ? (
                <>
                  <BrandedLoader variant="compact" />
                  <span>Publishing...</span>
                </>
              ) : (
                <span>{editingId ? 'Update & Publish' : 'Publish Event'}</span>
              )}
            </Button>
          </div>
        </form>
      ) : null}

      {/* Upcoming / Past Tabs */}
      <div className="space-y-4">
        <div
          role="tablist"
          aria-label="Event classification tabs"
          className="inline-flex rounded-sm border border-border bg-paper p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'upcoming'}
            onClick={() => setTab('upcoming')}
            className={`cursor-pointer rounded-[2px] px-4 py-1.5 text-sm font-medium transition-colors ${
              tab === 'upcoming' ? 'bg-purple text-ivory' : 'text-navy hover:text-purple'
            }`}
          >
            Upcoming Events ({upcomingEvents.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'past'}
            onClick={() => setTab('past')}
            className={`cursor-pointer rounded-[2px] px-4 py-1.5 text-sm font-medium transition-colors ${
              tab === 'past' ? 'bg-navy text-ivory' : 'text-navy hover:text-purple'
            }`}
          >
            Past Events ({pastEvents.length})
          </button>
        </div>

        {visibleEvents.length === 0 ? (
          <div className="rounded-sm border border-border bg-paper p-8 text-center text-sm text-ink-muted">
            {tab === 'upcoming'
              ? 'No upcoming or ongoing events scheduled yet.'
              : 'No past events recorded yet.'}
          </div>
        ) : (
          <div className="space-y-3">
            {visibleEvents.map((ev) => {
              const badge = CLASSIFICATION_BADGES[ev.dateClassification];
              const isBusy = busyId === ev.id;
              return (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between gap-4 rounded-sm border border-border bg-paper p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-4">
                    <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-sm border border-border bg-ivory">
                      <OptimizedImage
                        src={ev.coverImage}
                        alt={ev.titleEn}
                        fill
                        deliveryWidth={320}
                        sizes="112px"
                        className="object-contain"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            ev.published
                              ? 'bg-sage/50 text-green'
                              : 'bg-ivory text-ink-muted'
                          }`}
                        >
                          {ev.published ? 'Published' : 'Draft'}
                        </span>
                      </div>

                      <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy">
                        {ev.titleEn}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {ev.dateLabelEn}
                        </span>
                        {ev.timeLabelEn ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {ev.timeLabelEn}
                          </span>
                        ) : null}
                        {ev.locationEn ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {ev.locationEn}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isBusy ? <BrandedLoader variant="compact" /> : null}
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => openEditForm(ev)}
                      className="gap-1"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={isBusy}
                      onClick={() => void handleTogglePublish(ev)}
                    >
                      {ev.published ? 'Unpublish' : 'Publish'}
                    </Button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setDeleteTarget(ev)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-error/30 px-2.5 py-1.5 text-xs font-medium text-error hover:bg-error/10 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {successMessage ? (
          <motion.div
            key="event-success-modal"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
            onClick={() => setSuccessMessage('')}
          >
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm space-y-4 rounded-md border border-border bg-paper p-6 text-center shadow-xl"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage/50 text-green">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy">
                {successMessage}
              </p>
              <Button
                type="button"
                size="sm"
                className="w-full"
                onClick={() => setSuccessMessage('')}
              >
                Done
              </Button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
        >
          <div className="w-full max-w-md space-y-4 rounded-md border border-border bg-ivory p-6 shadow-xl">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy">
              Confirm Event Deletion
            </h3>
            <p className="text-sm text-ink-muted">
              Are you sure you want to delete{' '}
              <strong className="text-navy">{deleteTarget.titleEn}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="gap-2 bg-error text-white hover:bg-error/90"
              >
                {deleting ? (
                  <>
                    <BrandedLoader variant="compact" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Event</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
