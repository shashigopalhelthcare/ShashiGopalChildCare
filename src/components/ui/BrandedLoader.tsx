import Image from 'next/image';
import { cn } from '@/lib/utils';

interface BrandedLoaderProps {
  variant?: 'fullscreen' | 'section' | 'compact';
  className?: string;
}

/**
 * Centralized, lightweight logo-based loader using the official Shashi Gopal
 * Health Care emblem with a subtle breathing animation and thin purple ECG
 * heartbeat line. Uses pure CSS/SVG (opacity & transform) and respects
 * prefers-reduced-motion with zero artificial delays.
 */
export function BrandedLoader({
  variant = 'fullscreen',
  className,
}: BrandedLoaderProps) {
  if (variant === 'compact') {
    return (
      <span
        aria-hidden="true"
        style={{ animation: 'sg-logo-breathe 1.8s ease-in-out infinite' }}
        className={cn(
          'relative inline-flex h-4 w-4 shrink-0 items-center justify-center will-change-transform',
          className
        )}
      >
        <Image
          src="/images/logo.png"
          alt=""
          fill
          sizes="16px"
          className="object-contain"
        />
      </span>
    );
  }

  const isFullscreen = variant === 'fullscreen';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className={cn(
        'flex flex-col items-center justify-center bg-[#FAF8F5]',
        isFullscreen
          ? 'min-h-[calc(100vh-5rem)] w-full px-6 py-16'
          : 'w-full px-4 py-14',
        className
      )}
    >
      <div className="flex flex-col items-center gap-4">
        <div
          style={{ animation: 'sg-logo-breathe 3.2s ease-in-out infinite' }}
          className={cn(
            'relative will-change-transform',
            isFullscreen
              ? 'h-24 w-24 sm:h-28 sm:w-28 md:h-32 md:w-32'
              : 'h-16 w-16 sm:h-20 sm:w-20'
          )}
        >
          <Image
            src="/images/logo.png"
            alt="Shashi Gopal Health Care"
            fill
            priority={isFullscreen}
            sizes={isFullscreen ? '128px' : '80px'}
            className="object-contain"
          />
        </div>

        {/* Thin, elegant purple ECG heartbeat line */}
        <svg
          viewBox="0 0 180 28"
          fill="none"
          aria-hidden="true"
          className={cn(
            'overflow-visible',
            isFullscreen ? 'h-6 w-36 sm:w-44' : 'h-5 w-28 sm:w-32'
          )}
        >
          {/* Subtle static baseline */}
          <path
            d="M4 15 L60 15 L70 15 L77 6 L86 24 L95 4 L103 19 L110 15 L176 15"
            stroke="#602D91"
            strokeOpacity="0.16"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Animated ECG pulse */}
          <path
            d="M4 15 L60 15 L70 15 L77 6 L86 24 L95 4 L103 19 L110 15 L176 15"
            stroke="#602D91"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="180"
            style={{ animation: 'sg-ecg-pulse 2.2s cubic-bezier(0.45, 0, 0.55, 1) infinite' }}
          />
        </svg>
      </div>
    </div>
  );
}
