import Image, { type ImageProps } from 'next/image';
import { getMediaDeliveryUrl, isCloudinaryUrl } from '@/lib/media/delivery';

interface OptimizedImageProps extends Omit<ImageProps, 'src'> {
  src: string;
  deliveryWidth?: number;
  preserveAlpha?: boolean;
}

/**
 * Reusable image renderer that prevents duplicate optimization:
 * - Cloudinary URLs use Cloudinary's responsive f_auto,q_auto transformations with unoptimized={true}.
 * - Local / Supabase URLs use standard Next.js Image optimization.
 */
export function OptimizedImage({
  src,
  deliveryWidth = 1200,
  preserveAlpha = false,
  alt,
  ...rest
}: OptimizedImageProps) {
  const isCloud = isCloudinaryUrl(src);
  const resolvedSrc = isCloud
    ? getMediaDeliveryUrl(src, { width: deliveryWidth, preserveAlpha })
    : src;

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      unoptimized={isCloud}
      {...rest}
    />
  );
}
