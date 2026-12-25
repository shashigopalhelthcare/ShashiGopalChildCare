'use client';

import { useLocale } from 'next-intl';
import { useAdaptiveMotion } from '@/lib/adaptive-motion';
import { cn } from '@/lib/utils';

export function MotionPreferenceToggle() {
  const locale = useLocale();
  const isHi = locale === 'hi';
  const { preference, setPreference } = useAdaptiveMotion();

  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-ivory/70">
        {isHi ? 'एनीमेशन:' : 'Motion:'}
      </span>
      <div
        role="group"
        aria-label={isHi ? 'एनीमेशन प्राथमिकता' : 'Animation preference'}
        className="inline-flex rounded-sm border border-ivory/25 p-0.5"
      >
        <button
          type="button"
          onClick={() => setPreference('auto')}
          aria-pressed={preference === 'auto'}
          className={cn(
            'cursor-pointer rounded-[2px] px-2 py-0.5 transition-colors',
            preference === 'auto'
              ? 'bg-gold text-navy font-semibold'
              : 'text-ivory/80 hover:text-ivory'
          )}
        >
          {isHi ? 'स्वतः' : 'Auto'}
        </button>
        <button
          type="button"
          onClick={() => setPreference('minimal')}
          aria-pressed={preference === 'minimal'}
          className={cn(
            'cursor-pointer rounded-[2px] px-2 py-0.5 transition-colors',
            preference === 'minimal'
              ? 'bg-gold text-navy font-semibold'
              : 'text-ivory/80 hover:text-ivory'
          )}
        >
          {isHi ? 'कम' : 'Reduced'}
        </button>
      </div>
    </div>
  );
}
