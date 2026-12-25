'use client';

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import type { MediaAsset } from '@/lib/media/types';
import { MediaUploader, type AlbumPrefill } from './MediaUploader';

interface AlbumGroup {
  key: string;
  albumId?: string;
  headingEn: string;
  headingHi: string;
  subheadingEn: string;
  subheadingHi: string;
  isPublished: boolean;
  items: MediaAsset[];
}

interface MediaLibraryClientProps {
  initialAssets: MediaAsset[];
}

export function MediaLibraryClient({ initialAssets }: MediaLibraryClientProps) {
  const router = useRouter();
  const [assets, setAssets] = useState<MediaAsset[]>(initialAssets);
  const [prefillAlbum, setPrefillAlbum] = useState<AlbumPrefill | null>(null);
  const uploaderRef = useRef<HTMLDivElement | null>(null);

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);
  const [editingAlbum, setEditingAlbum] = useState<AlbumGroup | null>(null);
  const [editLang, setEditLang] = useState<'en' | 'hi'>('en');
  const [editHeadingEn, setEditHeadingEn] = useState('');
  const [editHeadingHi, setEditHeadingHi] = useState('');
  const [editSubEn, setEditSubEn] = useState('');
  const [editSubHi, setEditSubHi] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<{
    label: string;
    ids: string[];
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [needsForceConfirm, setNeedsForceConfirm] = useState(false);

  const refreshAssets = async () => {
    const res = await fetch('/api/admin/media?archived=false');
    if (res.ok) {
      const data = (await res.json()) as { assets?: MediaAsset[] };
      if (data.assets) setAssets(data.assets);
    }
  };

  const albums = useMemo<AlbumGroup[]>(() => {
    const map = new Map<string, AlbumGroup>();
    for (const asset of assets) {
      if (asset.archived_at) continue;
      if (asset.initiative === 'doctor_professional') continue;

      const headingEn = asset.campaign_heading_en?.trim() || 'General Photographs';
      const headingHi = asset.campaign_heading_hi?.trim() || '';
      const subheadingEn = asset.caption_en?.trim() || '';
      const subheadingHi = asset.caption_hi?.trim() || '';
      const albumId = asset.album_id?.trim() || undefined;
      const key = albumId ? `album:${albumId}` : `heading:${headingEn.toLowerCase()}`;

      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          key,
          albumId,
          headingEn,
          headingHi,
          subheadingEn,
          subheadingHi,
          isPublished: asset.status === 'published',
          items: [asset],
        });
      } else {
        existing.items.push(asset);
        if (asset.status === 'published') existing.isPublished = true;
        if (!existing.headingHi && headingHi) existing.headingHi = headingHi;
        if (!existing.subheadingEn && subheadingEn) existing.subheadingEn = subheadingEn;
        if (!existing.subheadingHi && subheadingHi) existing.subheadingHi = subheadingHi;
      }
    }
    return Array.from(map.values());
  }, [assets]);

  const handleToggleAlbumStatus = async (album: AlbumGroup) => {
    const nextStatus = album.isPublished ? 'draft' : 'published';
    setBusyKey(album.key);
    try {
      const ids = album.items.map((i) => i.id);
      const res = await fetch('/api/admin/media', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status: nextStatus }),
      });
      if (res.ok) {
        setAssets((prev) =>
          prev.map((a) => (ids.includes(a.id) ? { ...a, status: nextStatus } : a))
        );
      }
    } finally {
      setBusyKey(null);
    }
  };

  const openEditModal = (album: AlbumGroup) => {
    setEditingAlbum(album);
    setEditLang('en');
    setEditHeadingEn(
      album.headingEn === 'General Photographs' ? '' : album.headingEn
    );
    setEditHeadingHi(album.headingHi);
    setEditSubEn(album.subheadingEn);
    setEditSubHi(album.subheadingHi);
  };

  const handleSaveAlbumEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAlbum || savingEdit || !editHeadingEn.trim()) return;
    setSavingEdit(true);
    try {
      const ids = editingAlbum.items.map((i) => i.id);
      const res = await fetch('/api/admin/media', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ids,
          campaign_heading_en: editHeadingEn.trim(),
          campaign_heading_hi: editHeadingHi.trim(),
          caption_en: editSubEn.trim(),
          caption_hi: editSubHi.trim(),
        }),
      });
      if (res.ok) {
        await refreshAssets();
        setEditingAlbum(null);
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async (force: boolean) => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      const res = await fetch(
        `/api/admin/media?ids=${encodeURIComponent(deleteTarget.ids.join(','))}&force=${force}`,
        { method: 'DELETE' }
      );
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        referenced?: boolean;
      };
      if (res.status === 409 && data.referenced) {
        setNeedsForceConfirm(true);
        setDeleteError(data.error ?? 'Some photographs are used elsewhere on the site.');
        return;
      }
      if (!res.ok) {
        setDeleteError(data.error ?? 'Could not delete photographs.');
        return;
      }
      setAssets((prev) => prev.filter((a) => !deleteTarget.ids.includes(a.id)));
      setDeleteTarget(null);
      setNeedsForceConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-10">
      <div ref={uploaderRef}>
        <MediaUploader
          prefillAlbum={prefillAlbum}
          onClearPrefill={() => setPrefillAlbum(null)}
          onUploaded={(asset) => {
            setAssets((prev) => [asset, ...prev]);
          }}
          onBatchSuccess={() => {
            void refreshAssets();
            router.refresh();
          }}
        />
      </div>

      {/* Existing Albums */}
      <div className="space-y-6">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-navy">
          Gallery Albums ({albums.length})
        </h2>

        {albums.length === 0 ? (
          <div className="rounded-sm border border-border bg-paper p-8 text-center text-sm text-ink-muted">
            No photo albums uploaded yet. Use the form above to create your first album.
          </div>
        ) : (
          <div className="space-y-6">
            {albums.map((album) => {
              const isBusy = busyKey === album.key;
              return (
                <section
                  key={album.key}
                  className="space-y-4 rounded-sm border border-border bg-paper p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-navy">
                          {album.headingEn}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            album.isPublished
                              ? 'bg-sage/50 text-green'
                              : 'bg-ivory text-ink-muted'
                          }`}
                        >
                          {album.isPublished ? 'Published' : 'Unpublished'}
                        </span>
                        <span className="text-xs text-ink-muted">
                          {album.items.length}{' '}
                          {album.items.length === 1 ? 'photo' : 'photos'}
                        </span>
                      </div>
                      {album.subheadingEn ? (
                        <p className="text-sm text-ink-muted">{album.subheadingEn}</p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isBusy ? <BrandedLoader variant="compact" /> : null}
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setPrefillAlbum({
                            albumId: album.albumId,
                            headingEn:
                              album.headingEn === 'General Photographs'
                                ? ''
                                : album.headingEn,
                            headingHi: album.headingHi,
                            subheadingEn: album.subheadingEn,
                            subheadingHi: album.subheadingHi,
                          });
                          uploaderRef.current?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Photos</span>
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => openEditModal(album)}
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
                        onClick={() => void handleToggleAlbumStatus(album)}
                      >
                        {album.isPublished ? 'Unpublish' : 'Publish'}
                      </Button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setDeleteTarget({
                            label: `album "${album.headingEn}" (${album.items.length} photos)`,
                            ids: album.items.map((i) => i.id),
                          });
                          setDeleteError('');
                          setNeedsForceConfirm(false);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-error/30 px-2.5 py-1.5 text-xs font-medium text-error hover:bg-error/10 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete Album</span>
                      </button>
                    </div>
                  </div>

                  {/* Album Photographs (Original Aspect Ratio) */}
                  <div className="columns-2 gap-4 space-y-4 sm:columns-3 lg:columns-4">
                    {album.items.map((asset) => (
                      <div
                        key={asset.id}
                        className="group relative break-inside-avoid overflow-hidden rounded-sm border border-border bg-ivory"
                      >
                        <OptimizedImage
                          src={asset.secure_url}
                          alt={asset.alt_en}
                          width={asset.width > 0 ? asset.width : 800}
                          height={asset.height > 0 ? asset.height : 600}
                          deliveryWidth={640}
                          preserveAlpha={asset.has_alpha}
                          sizes="(max-width: 640px) 50vw, 25vw"
                          className="block h-auto w-full"
                        />
                        <div className="absolute right-1.5 top-1.5 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={() => setPreviewAsset(asset)}
                            aria-label="Preview photograph"
                            className="rounded-full bg-paper/90 p-1.5 text-navy shadow hover:text-purple"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteTarget({
                                label: 'this photograph',
                                ids: [asset.id],
                              });
                              setDeleteError('');
                              setNeedsForceConfirm(false);
                            }}
                            aria-label="Remove photograph"
                            className="rounded-full bg-paper/90 p-1.5 text-error shadow hover:bg-error hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewAsset ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/80 p-4"
          onClick={() => setPreviewAsset(null)}
        >
          <div
            className="relative max-w-4xl rounded-md bg-paper p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewAsset(null)}
              aria-label="Close preview"
              className="absolute right-3 top-3 z-10 rounded-full bg-paper p-1.5 text-navy shadow"
            >
              <X className="h-4 w-4" />
            </button>
            <OptimizedImage
              src={previewAsset.secure_url}
              alt={previewAsset.alt_en}
              width={previewAsset.width || 1200}
              height={previewAsset.height || 800}
              deliveryWidth={1600}
              preserveAlpha={previewAsset.has_alpha}
              className="max-h-[80vh] w-auto rounded-sm object-contain"
            />
          </div>
        </div>
      ) : null}

      {/* Edit Album Heading & Subheading Modal */}
      {editingAlbum ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
        >
          <form
            onSubmit={handleSaveAlbumEdit}
            className="w-full max-w-md space-y-4 rounded-md border border-border bg-ivory p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-navy">
                Edit Album Details
              </h3>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-sm border border-border bg-paper p-0.5">
                  <button
                    type="button"
                    onClick={() => setEditLang('en')}
                    className={`rounded-[2px] px-2 py-0.5 text-xs font-semibold ${
                      editLang === 'en' ? 'bg-purple text-ivory' : 'text-navy'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditLang('hi')}
                    className={`rounded-[2px] px-2 py-0.5 text-xs font-semibold ${
                      editLang === 'hi' ? 'bg-purple text-ivory' : 'text-navy'
                    }`}
                  >
                    हिं
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingAlbum(null)}
                  className="text-ink-muted hover:text-navy"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {editLang === 'en' ? (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-navy">
                    Heading *
                  </label>
                  <Input
                    value={editHeadingEn}
                    onChange={(e) => setEditHeadingEn(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-navy">
                    Subheading (Optional)
                  </label>
                  <Input
                    value={editSubEn}
                    onChange={(e) => setEditSubEn(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-navy">
                    शीर्षक (Hindi Heading)
                  </label>
                  <Input
                    value={editHeadingHi}
                    onChange={(e) => setEditHeadingHi(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-navy">
                    उपशीर्षक (Hindi Subheading)
                  </label>
                  <Input
                    value={editSubHi}
                    onChange={(e) => setEditSubHi(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setEditingAlbum(null)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={savingEdit} className="gap-2">
                {savingEdit ? (
                  <>
                    <BrandedLoader variant="compact" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Delete Confirmation Modal */}
      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
        >
          <div className="w-full max-w-md space-y-4 rounded-md border border-border bg-ivory p-6 shadow-xl">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy">
              Confirm Removal
            </h3>
            <p className="text-sm text-ink-muted">
              Are you sure you want to permanently remove {deleteTarget.label}?
            </p>
            {deleteError ? (
              <p className="rounded-sm bg-error/10 p-3 text-xs font-medium text-error">
                {deleteError}
              </p>
            ) : null}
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
                onClick={() => void handleConfirmDelete(needsForceConfirm)}
                className="gap-2 bg-error text-white hover:bg-error/90"
              >
                {deleting ? (
                  <>
                    <BrandedLoader variant="compact" />
                    <span>Removing...</span>
                  </>
                ) : (
                  <span>{needsForceConfirm ? 'Remove Anyway' : 'Remove'}</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
