'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Form';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { BilingualStatusBadge } from '@/components/admin/BilingualStatusBadge';

export interface AdminArticleItem {
  id: string;
  slug: string;
  category: string;
  title_en: string;
  title_hi: string;
  excerpt_en: string;
  excerpt_hi: string;
  body_en: string;
  body_hi: string;
  status: 'draft' | 'published';
}

export function HealthArticlesManager({
  initialArticles,
}: {
  initialArticles: AdminArticleItem[];
}) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [formOpen, setFormOpen] = useState(false);
  const [langTab, setLangTab] = useState<'en' | 'hi'>('en');
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [category, setCategory] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleHi, setTitleHi] = useState('');
  const [excerptEn, setExcerptEn] = useState('');
  const [excerptHi, setExcerptHi] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [bodyHi, setBodyHi] = useState('');

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminArticleItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const resetForm = () => {
    setEditingId(undefined);
    setCategory('');
    setTitleEn('');
    setTitleHi('');
    setExcerptEn('');
    setExcerptHi('');
    setBodyEn('');
    setBodyHi('');
    setFormError('');
    setLangTab('en');
  };

  const openAdd = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (art: AdminArticleItem) => {
    resetForm();
    setEditingId(art.id);
    setCategory(art.category);
    setTitleEn(art.title_en);
    setTitleHi(art.title_hi || '');
    setExcerptEn(art.excerpt_en || '');
    setExcerptHi(art.excerpt_hi || '');
    setBodyEn(art.body_en);
    setBodyHi(art.body_hi || '');
    setFormOpen(true);
  };

  const handleSave = async (
    e: FormEvent,
    status: 'published' | 'draft' = 'published'
  ) => {
    e.preventDefault();
    if (saving) return;
    setFormError('');

    if (!titleEn.trim() || !category.trim() || bodyEn.trim().length < 10) {
      setLangTab('en');
      setFormError(
        'Please enter a category, English title, and article body (at least 10 characters).'
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/health-articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId,
          category: category.trim(),
          titleEn: titleEn.trim(),
          titleHi: titleHi.trim(),
          excerptEn: excerptEn.trim(),
          excerptHi: excerptHi.trim(),
          bodyEn: bodyEn.trim(),
          bodyHi: bodyHi.trim(),
          status,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFormError(data.error ?? 'Could not save article.');
        return;
      }

      const wasEditing = Boolean(editingId);
      resetForm();
      setFormOpen(false);
      setSuccessMessage(
        wasEditing
          ? 'Health article updated successfully.'
          : status === 'published'
            ? 'Health article published successfully.'
            : 'Health article saved as draft.'
      );
      router.refresh();
    } catch {
      setFormError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (art: AdminArticleItem) => {
    setBusyId(art.id);
    try {
      const nextStatus = art.status === 'published' ? 'draft' : 'published';
      const res = await fetch('/api/admin/health-articles', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: art.id, status: nextStatus }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/health-articles?id=${encodeURIComponent(deleteTarget.id)}`,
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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-navy">
            Health Articles
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Create, edit, and publish bilingual child health awareness articles.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => (formOpen ? setFormOpen(false) : openAdd())}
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
              <span>New Article</span>
            </>
          )}
        </Button>
      </div>

      {formOpen ? (
        <form
          onSubmit={(e) => void handleSave(e, 'published')}
          className="space-y-4 rounded-sm border border-border bg-paper p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-navy">
              {editingId ? 'Edit Health Article' : 'New Health Article'}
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

          <div>
            <label className="mb-1 block text-xs font-medium text-navy">
              Category <span className="text-error">*</span>
            </label>
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Nutrition, Immunization, Newborn Care"
              required
            />
          </div>

          {langTab === 'en' ? (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  Title (English) <span className="text-error">*</span>
                </label>
                <Input
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="Article title"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  Short Summary (English)
                </label>
                <Input
                  value={excerptEn}
                  onChange={(e) => setExcerptEn(e.target.value)}
                  placeholder="Brief 1-2 line summary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  Article Content (English) <span className="text-error">*</span>
                </label>
                <Textarea
                  rows={6}
                  value={bodyEn}
                  onChange={(e) => setBodyEn(e.target.value)}
                  placeholder="Write the health awareness article..."
                  required
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  शीर्षक (Hindi Title)
                </label>
                <Input
                  value={titleHi}
                  onChange={(e) => setTitleHi(e.target.value)}
                  placeholder="लेख का शीर्षक"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  संक्षिप्त सारांश (Hindi Summary)
                </label>
                <Input
                  value={excerptHi}
                  onChange={(e) => setExcerptHi(e.target.value)}
                  placeholder="संक्षिप्त सारांश"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-navy">
                  लेख सामग्री (Hindi Content)
                </label>
                <Textarea
                  rows={6}
                  value={bodyHi}
                  onChange={(e) => setBodyHi(e.target.value)}
                  placeholder="स्वास्थ्य जागरूकता लेख लिखें..."
                />
              </div>
            </div>
          )}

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
                <span>{editingId ? 'Update & Publish' : 'Publish Article'}</span>
              )}
            </Button>
          </div>
        </form>
      ) : null}

      {/* Articles List */}
      <div className="divide-y divide-border rounded-sm border border-border bg-paper">
        {initialArticles.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-muted">
            No health articles yet. Click &ldquo;New Article&rdquo; to create one.
          </p>
        ) : (
          initialArticles.map((art) => {
            const isBusy = busyId === art.id;
            return (
              <div
                key={art.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-purple">
                      {art.category}
                    </span>
                    <BilingualStatusBadge
                      status={art.status}
                      hasHi={Boolean(art.title_hi && art.body_hi)}
                    />
                  </div>
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy">
                    {art.title_en}
                  </h3>
                  {art.excerpt_en ? (
                    <p className="text-xs text-ink-muted">{art.excerpt_en}</p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isBusy ? <BrandedLoader variant="compact" /> : null}
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => openEdit(art)}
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
                    onClick={() => void handleToggleStatus(art)}
                  >
                    {art.status === 'published' ? 'Unpublish' : 'Publish'}
                  </Button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setDeleteTarget(art)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-error/30 px-2.5 py-1.5 text-xs font-medium text-error hover:bg-error/10 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {successMessage ? (
          <motion.div
            key="article-success-modal"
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
              Confirm Article Deletion
            </h3>
            <p className="text-sm text-ink-muted">
              Are you sure you want to delete{' '}
              <strong className="text-navy">{deleteTarget.title_en}</strong>?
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
                onClick={() => void handleDelete()}
                className="gap-2 bg-error text-white hover:bg-error/90"
              >
                {deleting ? (
                  <>
                    <BrandedLoader variant="compact" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Article</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
