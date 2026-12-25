export function isCloudinaryUrl(url: string): boolean {
  return /^https:\/\/res\.cloudinary\.com\//i.test(url);
}

/**
 * Builds an optimized Cloudinary delivery URL with automatic format (f_auto),
 * automatic quality (q_auto), width cap (c_limit,w_{width}), and preserved
 * alpha transparency for PNG/WebP cutouts.
 * Returns non-Cloudinary URLs unchanged so storage provider stays isolated.
 */
export function getMediaDeliveryUrl(
  url: string,
  options: { width?: number; preserveAlpha?: boolean } = {}
): string {
  if (!url || !isCloudinaryUrl(url)) return url;

  const { width = 1200, preserveAlpha = false } = options;
  const marker = '/image/upload/';
  const idx = url.indexOf(marker);
  if (idx === -1) return url;

  const before = url.slice(0, idx + marker.length);
  const after = url.slice(idx + marker.length);

  // Avoid double-inserting transformations if already present
  if (after.startsWith('f_auto')) return url;

  const quality = preserveAlpha ? 'q_auto:good' : 'q_auto';
  const transform = `f_auto,${quality},c_limit,w_${Math.max(160, Math.min(2400, width))}`;
  return `${before}${transform}/${after}`;
}
