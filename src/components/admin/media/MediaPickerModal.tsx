'use client';

import { useEffect, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { Input } from '@/components/ui/Form';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import type { MediaAsset } from '@/lib/media/types';

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
  title?: string;
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  title = 'Select Media Asset',
}: MediaPickerModalProps) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/admin/media?q=${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((d: { assets?: MediaAsset[] }) => {
        if (!cancelled) setAssets(d.assets ?? []);
      })
      .catch(() => {
        if (!cancelled) setAssets([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
    >
      <div className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-md border border-border bg-ivory shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-navy">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="rounded p-1 text-ink-muted hover:text-navy"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-border bg-paper px-6 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by alt text, caption, or campaign heading..."
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <BrandedLoader variant="section" className="bg-transparent py-10" />
          ) : assets.length === 0 ? (
            <p className="text-sm text-ink-muted">
              No media assets found. Upload images in Media Library first.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {assets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect(asset);
                    onClose();
                  }}
                  className="group relative overflow-hidden rounded-sm border border-border bg-paper text-left transition-colors hover:border-green"
                >
                  <div className="relative aspect-[4/3] w-full bg-ivory">
                    <OptimizedImage
                      src={asset.secure_url}
                      alt={asset.alt_en}
                      deliveryWidth={480}
                      preserveAlpha={asset.has_alpha}
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                    <span className="absolute right-2 top-2 hidden rounded-full bg-green p-1 text-white group-hover:block">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-navy">
                      {asset.caption_en || asset.alt_en}
                    </p>
                    <p className="truncate text-[10px] text-ink-muted">
                      {asset.campaign_heading_en || asset.initiative}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
