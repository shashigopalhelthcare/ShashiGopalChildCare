'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Archive,
  ExternalLink,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Form';
import { BilingualStatusBadge } from '@/components/admin/BilingualStatusBadge';
import {
  AdminInlineSubmitButton,
  AdminSubmitButton,
} from '@/components/admin/AdminSubmitButton';
import { MediaPickerModal } from '@/components/admin/media/MediaPickerModal';
import type { FoundationProgram, ProgramGalleryPhoto } from '@/lib/programs-data';
import {
  archiveProgramAction,
  deleteProgramPermanentlyAction,
  restoreProgramAction,
  saveFoundationProgramAction,
  toggleProgramPublishAction,
} from '@/app/admin/actions';

interface ProgramManagerProps {
  programs: FoundationProgram[];
}

const INITIATIVES = [
  { slug: 'blood-donation', label: 'Blood Donation' },
  { slug: 'animal-welfare', label: 'Animal Welfare' },
  { slug: 'green-mission', label: 'Green Mission' },
  { slug: 'health-camps', label: 'Health Camps' },
  { slug: 'cleanliness-drives', label: 'Cleanliness Drives' },
  { slug: 'community-welfare', label: 'Community Welfare' },
] as const;

export function ProgramManager({ programs }: ProgramManagerProps) {
  const [filterInitiative, setFilterInitiative] = useState<string>('all');
  const [viewArchive, setViewArchive] = useState(false);

  const [editing, setEditing] = useState<FoundationProgram | null>(null);
  const [coverUrl, setCoverUrl] = useState('');
  const [gallery, setGallery] = useState<ProgramGalleryPhoto[]>([]);
  const [newPhotoSrc, setNewPhotoSrc] = useState('');
  const [newPhotoAltEn, setNewPhotoAltEn] = useState('');
  const [newPhotoAltHi, setNewPhotoAltHi] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [selectedSlug, setSelectedSlug] = useState<string>('blood-donation');
  const [relatedSlugs, setRelatedSlugs] = useState<string[]>([]);
  const [mission2040Linked, setMission2040Linked] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('upcoming');
  const [confirmPermanentId, setConfirmPermanentId] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'cover' | 'gallery' | null>(null);

  const startNew = () => {
    setEditing(null);
    setCoverUrl('');
    setGallery([]);
    setSelectedSlug('blood-donation');
    setRelatedSlugs([]);
    setMission2040Linked(false);
    setSelectedStatus('upcoming');
    setUploadError('');
  };

  const loadForEdit = (prog: FoundationProgram) => {
    setEditing(prog);
    setCoverUrl(prog.coverImage);
    setGallery(prog.gallery);
    setSelectedSlug(prog.initiativeSlug);
    setRelatedSlugs(prog.relatedInitiatives);
    setMission2040Linked(prog.mission2040Linked);
    setSelectedStatus(prog.status);
    setUploadError('');
  };

  const toggleRelatedSlug = (slug: string) => {
    setRelatedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const uploadImageFile = async (
    file: File,
    onSuccess: (url: string) => void,
    setBusy: (busy: boolean) => void
  ) => {
    setUploadError('');
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('initiative', selectedSlug);
      const res = await fetch('/api/admin/program-media', {
        method: 'POST',
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadError(data.error ?? 'Upload failed.');
        return;
      }
      onSuccess(data.url);
    } catch {
      setUploadError('Network error during upload.');
    } finally {
      setBusy(false);
    }
  };

  const moveGalleryItem = (idx: number, dir: -1 | 1) => {
    const next = [...gallery];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setGallery(next);
  };

  const removeGalleryItem = (idx: number) => {
    setGallery((prev) => prev.filter((_, i) => i !== idx));
  };

  const addGalleryPhoto = () => {
    if (!newPhotoSrc.trim()) return;
    setGallery((prev) => [
      ...prev,
      {
        src: newPhotoSrc.trim(),
        altEn: newPhotoAltEn.trim(),
        altHi: newPhotoAltHi.trim(),
      },
    ]);
    setNewPhotoSrc('');
    setNewPhotoAltEn('');
    setNewPhotoAltHi('');
  };

  const visiblePrograms = programs.filter((p) => {
    const isArchived = Boolean(p.archivedAt);
    if (isArchived !== viewArchive) return false;
    if (filterInitiative !== 'all' && p.initiativeSlug !== filterInitiative) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-8 border-t border-border pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-navy">
            Centralized Program Management
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Create, edit, publish, preview, archive, and restore bilingual Foundation camps & programs. Changes sync automatically to public pages.
          </p>
        </div>
        <Button type="button" size="sm" variant="secondary" onClick={startNew}>
          <Plus className="mr-1.5 h-4 w-4" />
          New Program
        </Button>
      </div>

      {/* Add / Edit Program Form */}
      <form
        key={editing?.id ?? 'new'}
        action={saveFoundationProgramAction}
        className="space-y-5 rounded-sm border border-border bg-paper p-6"
      >
        {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
        <input type="hidden" name="gallery_json" value={JSON.stringify(gallery)} />
        <input
          type="hidden"
          name="related_initiatives_json"
          value={JSON.stringify(relatedSlugs)}
        />

        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy">
            {editing ? `Editing: ${editing.titleEn}` : 'Create New Foundation Program'}
          </h3>
          {editing ? (
            <button
              type="button"
              onClick={startNew}
              className="text-xs font-medium text-purple hover:underline"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <Select
            name="initiative_slug"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
          >
            {INITIATIVES.map((init) => (
              <option key={init.slug} value={init.slug}>
                {init.label}
              </option>
            ))}
          </Select>

          <Select
            name="program_status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
            <option value="postponed">Postponed</option>
            <option value="cancelled">Cancelled</option>
          </Select>

          <Select
            name="publish_status"
            defaultValue={editing?.published ? 'published' : 'draft'}
          >
            <option value="draft">Draft (Hidden)</option>
            <option value="published">Published (Live)</option>
          </Select>
        </div>

        {/* Multi-Initiative Assignment & Mission Navdhara 2040 Association */}
        <div className="space-y-2 rounded-sm border border-border bg-ivory p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy">
              Also Display Under Initiatives & Mission Navdhara 2040
            </p>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-green">
              <input
                type="checkbox"
                name="mission_2040_linked"
                checked={mission2040Linked}
                onChange={(e) => setMission2040Linked(e.target.checked)}
              />
              <span>Associate with Mission Navdhara 2040</span>
            </label>
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            {INITIATIVES.filter((i) => i.slug !== selectedSlug).map((init) => (
              <label
                key={init.slug}
                className="inline-flex items-center gap-1.5 text-xs text-ink-muted"
              >
                <input
                  type="checkbox"
                  checked={relatedSlugs.includes(init.slug)}
                  onChange={() => toggleRelatedSlug(init.slug)}
                />
                <span>{init.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <Input
            name="title_en"
            defaultValue={editing?.titleEn ?? ''}
            placeholder="Program Name (EN) *"
            required
          />
          <Input
            name="title_hi"
            defaultValue={editing?.titleHi ?? ''}
            placeholder="Program Name (HI)"
          />
          <Input
            name="program_date"
            type="date"
            defaultValue={editing?.dateIso ?? ''}
            aria-label="Start Date"
            required
          />
          <Input
            name="end_date"
            type="date"
            defaultValue={editing?.endDateIso ?? ''}
            aria-label="End Date (optional)"
          />
          <Input
            name="time_label_en"
            defaultValue={editing?.timeLabelEn ?? ''}
            placeholder="Time (EN, e.g. 9:00 AM – 2:00 PM)"
          />
          <Input
            name="time_label_hi"
            defaultValue={editing?.timeLabelHi ?? ''}
            placeholder="Time (HI)"
          />
          <Input
            name="venue_en"
            defaultValue={editing?.venueEn ?? ''}
            placeholder="Venue Name (EN)"
          />
          <Input
            name="venue_hi"
            defaultValue={editing?.venueHi ?? ''}
            placeholder="Venue Name (HI)"
          />
          <Input
            name="location_en"
            defaultValue={editing?.locationEn ?? ''}
            placeholder="Location / City (EN)"
          />
          <Input
            name="location_hi"
            defaultValue={editing?.locationHi ?? ''}
            placeholder="Location / City (HI)"
          />
          <Input
            name="directions_url"
            defaultValue={editing?.directionsUrl ?? ''}
            placeholder="Google Maps Directions URL (optional)"
          />
        </div>

        {/* Cover Photograph Upload + URL */}
        <div className="space-y-2 rounded-sm border border-border bg-ivory p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy">
            Cover Photograph
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[240px] flex-1">
              <Input
                name="cover_image_url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="Cover Photo URL or upload below"
              />
            </div>
            <button
              type="button"
              onClick={() => setPickerTarget('cover')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-green/35 bg-sage/30 px-3 py-2 text-xs font-medium text-green hover:bg-sage/50"
            >
              Choose from Media Library
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-paper px-3 py-2 text-xs font-medium text-navy hover:bg-sage/40">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingCover ? 'Uploading...' : 'Upload Cover'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    void uploadImageFile(file, setCoverUrl, setUploadingCover);
                  }
                }}
              />
            </label>
            {coverUrl ? (
              <button
                type="button"
                onClick={() => setCoverUrl('')}
                className="text-xs text-error hover:underline"
              >
                Remove
              </button>
            ) : null}
          </div>
        </div>

        {/* Additional Gallery Photos Manager */}
        <div className="space-y-3 rounded-sm border border-border bg-ivory p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy">
            Additional Photo Gallery ({gallery.length})
          </p>
          <div className="grid gap-2 md:grid-cols-4">
            <Input
              value={newPhotoSrc}
              onChange={(e) => setNewPhotoSrc(e.target.value)}
              placeholder="Gallery Photo URL"
            />
            <Input
              value={newPhotoAltEn}
              onChange={(e) => setNewPhotoAltEn(e.target.value)}
              placeholder="Alt Text (EN)"
            />
            <Input
              value={newPhotoAltHi}
              onChange={(e) => setNewPhotoAltHi(e.target.value)}
              placeholder="Alt Text (HI)"
            />
            <div className="flex items-center gap-2">
              <Button type="button" size="sm" variant="secondary" onClick={addGalleryPhoto}>
                Add Photo
              </Button>
              <button
                type="button"
                onClick={() => setPickerTarget('gallery')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-green/35 bg-sage/30 px-2.5 py-2 text-xs font-medium text-green hover:bg-sage/50"
              >
                Pick
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-border bg-paper px-2.5 py-2 text-xs font-medium text-navy">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingGallery ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void uploadImageFile(file, setNewPhotoSrc, setUploadingGallery);
                    }
                  }}
                />
              </label>
            </div>
          </div>

          {uploadError ? (
            <p className="text-xs font-medium text-error">{uploadError}</p>
          ) : null}

          {gallery.length > 0 ? (
            <div className="divide-y divide-border rounded-sm border border-border bg-paper px-3">
              {gallery.map((photo, idx) => (
                <div
                  key={`${photo.src}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs"
                >
                  <span className="truncate font-medium text-navy max-w-md">
                    {idx + 1}. {photo.altEn || photo.src}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => moveGalleryItem(idx, -1)}
                      aria-label="Move up"
                      className="rounded p-1 hover:bg-sage/40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveGalleryItem(idx, 1)}
                      aria-label="Move down"
                      className="rounded p-1 hover:bg-sage/40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeGalleryItem(idx)}
                      aria-label="Remove photo"
                      className="rounded p-1 text-error hover:bg-error/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Bilingual Descriptions & Lists */}
        <div className="grid gap-3 md:grid-cols-2">
          <Textarea
            name="short_desc_en"
            defaultValue={editing?.shortDescEn ?? ''}
            placeholder="Short Summary (EN)"
            rows={2}
          />
          <Textarea
            name="short_desc_hi"
            defaultValue={editing?.shortDescHi ?? ''}
            placeholder="Short Summary (HI)"
            rows={2}
          />
          <Textarea
            name="full_desc_en"
            defaultValue={editing?.fullDescEn ?? ''}
            placeholder="Detailed Description (EN)"
            rows={3}
          />
          <Textarea
            name="full_desc_hi"
            defaultValue={editing?.fullDescHi ?? ''}
            placeholder="Detailed Description (HI)"
            rows={3}
          />
          <Input
            name="organizers_en"
            defaultValue={editing?.organizersEn.join(', ') ?? ''}
            placeholder="Organizers & Collaborators (EN, comma-separated)"
          />
          <Input
            name="organizers_hi"
            defaultValue={editing?.organizersHi.join(', ') ?? ''}
            placeholder="Organizers & Collaborators (HI, comma-separated)"
          />
          <Textarea
            name="highlights_en"
            defaultValue={editing?.highlightsEn.join('\n') ?? ''}
            placeholder="Program Highlights (EN, one per line)"
            rows={2}
          />
          <Textarea
            name="highlights_hi"
            defaultValue={editing?.highlightsHi.join('\n') ?? ''}
            placeholder="Program Highlights (HI, one per line)"
            rows={2}
          />
          <Textarea
            name="instructions_en"
            defaultValue={editing?.instructionsEn?.join('\n') ?? ''}
            placeholder="Participation Instructions (EN, one per line)"
            rows={2}
          />
          <Textarea
            name="instructions_hi"
            defaultValue={editing?.instructionsHi?.join('\n') ?? ''}
            placeholder="Participation Instructions (HI, one per line)"
            rows={2}
          />
          <Textarea
            name="verified_results_en"
            defaultValue={editing?.verifiedResultsEn?.join('\n') ?? ''}
            placeholder="Verified Results & Impact (EN, one per line)"
            rows={2}
          />
          <Textarea
            name="verified_results_hi"
            defaultValue={editing?.verifiedResultsHi?.join('\n') ?? ''}
            placeholder="Verified Results & Impact (HI, one per line)"
            rows={2}
          />
        </div>

        {selectedStatus === 'completed' ? (
          <label className="flex items-center gap-2 rounded-sm border border-gold/40 bg-gold/10 p-3 text-xs font-medium text-navy">
            <input type="checkbox" name="confirm_completed" required />
            <span>
              I confirm that this program has concluded and any listed outcomes are verified.
            </span>
          </label>
        ) : null}

        <AdminSubmitButton
          size="sm"
          pendingLabel={editing ? 'Updating Program...' : 'Saving Program...'}
        >
          {editing ? 'Update Program' : 'Save Foundation Program'}
        </AdminSubmitButton>
      </form>

      {/* Filter Bar & Program List */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setViewArchive(false)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                !viewArchive ? 'bg-navy text-ivory' : 'bg-paper text-ink-muted'
              }`}
            >
              Active Programs
            </button>
            <button
              type="button"
              onClick={() => setViewArchive(true)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                viewArchive ? 'bg-navy text-ivory' : 'bg-paper text-ink-muted'
              }`}
            >
              Archived
            </button>
          </div>

          <Select
            value={filterInitiative}
            onChange={(e) => setFilterInitiative(e.target.value)}
            className="w-auto"
          >
            <option value="all">All Initiatives</option>
            {INITIATIVES.map((init) => (
              <option key={init.slug} value={init.slug}>
                {init.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="divide-y divide-border rounded-sm border border-border bg-paper px-6">
          {visiblePrograms.length === 0 ? (
            <p className="py-6 text-sm text-ink-muted">
              {viewArchive
                ? 'No archived programs.'
                : 'No active programs found for this filter yet.'}
            </p>
          ) : (
            visiblePrograms.map((prog) => (
              <div
                key={prog.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div className="space-y-1">
                  <p className="font-medium text-navy">{prog.titleEn}</p>
                  <p className="text-xs text-ink-muted">
                    {prog.initiativeSlug} · {prog.dateIso} · Status: {prog.status}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <BilingualStatusBadge
                    status={prog.published ? 'published' : 'draft'}
                    hasHi={Boolean(prog.titleHi)}
                  />

                  <a
                    href={`/foundation/${prog.initiativeSlug}?preview=${prog.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs text-navy hover:bg-ivory"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>Preview</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => loadForEdit(prog)}
                    className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs text-navy hover:bg-ivory"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>

                  {!viewArchive ? (
                    <>
                      <form action={toggleProgramPublishAction}>
                        <input type="hidden" name="id" value={prog.id} />
                        <input
                          type="hidden"
                          name="initiative_slug"
                          value={prog.initiativeSlug}
                        />
                        <input
                          type="hidden"
                          name="next_status"
                          value={prog.published ? 'draft' : 'published'}
                        />
                        <AdminInlineSubmitButton
                          pendingLabel={prog.published ? 'Unpublishing...' : 'Publishing...'}
                          className="rounded border border-green/30 px-2.5 py-1 text-xs font-medium text-green hover:bg-sage/40"
                        >
                          {prog.published ? 'Unpublish' : 'Publish'}
                        </AdminInlineSubmitButton>
                      </form>

                      <form action={archiveProgramAction}>
                        <input type="hidden" name="id" value={prog.id} />
                        <input
                          type="hidden"
                          name="initiative_slug"
                          value={prog.initiativeSlug}
                        />
                        <AdminInlineSubmitButton
                          pendingLabel="Archiving..."
                          className="rounded border border-border px-2.5 py-1 text-xs text-ink-muted hover:text-error"
                        >
                          <Archive className="h-3 w-3" />
                          <span>Archive</span>
                        </AdminInlineSubmitButton>
                      </form>
                    </>
                  ) : (
                    <>
                      <form action={restoreProgramAction}>
                        <input type="hidden" name="id" value={prog.id} />
                        <input
                          type="hidden"
                          name="initiative_slug"
                          value={prog.initiativeSlug}
                        />
                        <AdminInlineSubmitButton
                          pendingLabel="Restoring..."
                          className="rounded border border-green/30 px-2.5 py-1 text-xs font-medium text-green hover:bg-sage/40"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Restore</span>
                        </AdminInlineSubmitButton>
                      </form>

                      {confirmPermanentId === prog.id ? (
                        <form
                          action={deleteProgramPermanentlyAction}
                          className="flex items-center gap-2"
                        >
                          <input type="hidden" name="id" value={prog.id} />
                          <input
                            type="hidden"
                            name="initiative_slug"
                            value={prog.initiativeSlug}
                          />
                          <label className="flex items-center gap-1 text-[11px] text-error">
                            <input type="checkbox" name="confirm_delete" required />
                            <span>Confirm</span>
                          </label>
                          <AdminInlineSubmitButton
                            pendingLabel="Deleting..."
                            className="rounded bg-error px-2 py-1 text-xs font-medium text-white"
                          >
                            Delete Forever
                          </AdminInlineSubmitButton>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmPermanentId(prog.id)}
                          className="inline-flex items-center gap-1 rounded border border-error/30 px-2.5 py-1 text-xs text-error hover:bg-error/10"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <MediaPickerModal
        open={pickerTarget !== null}
        title={
          pickerTarget === 'cover'
            ? 'Select Program Cover Photograph'
            : 'Add Photo to Program Gallery'
        }
        onClose={() => setPickerTarget(null)}
        onSelect={(asset) => {
          if (pickerTarget === 'cover') {
            setCoverUrl(asset.secure_url);
          } else if (pickerTarget === 'gallery') {
            setGallery((prev) => [
              ...prev,
              {
                src: asset.secure_url,
                altEn: asset.alt_en,
                altHi: asset.alt_hi,
              },
            ]);
          }
        }}
      />
    </div>
  );
}
