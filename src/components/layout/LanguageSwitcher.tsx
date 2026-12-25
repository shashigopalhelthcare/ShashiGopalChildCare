'use client';

import { useLocale, useTranslations } from 'next-intl';
import { motion } from 'motion/react';
import { usePathname, useRouter } from '@/i18n/routing';
import { DURATION, EASE_EDITORIAL } from '@/lib/motion';
import { cn } from '@/lib/utils';

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('Nav');

  const switchTo = (nextLocale: 'en' | 'hi') => {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <div
      role="group"
      aria-label={t('languageSwitch')}
      className="relative inline-flex items-center rounded-sm border border-border bg-paper p-0.5"
    >
      {(['en', 'hi'] as const).map((lang) => {
        const isActive = locale === lang;
        return (
          <button
            key={lang}
            type="button"
            onClick={() => switchTo(lang)}
            aria-pressed={isActive}
            className={cn(
              'relative z-10 min-h-9 min-w-10 cursor-pointer px-2.5 py-1 text-xs font-semibold transition-colors',
              isActive ? 'text-ivory' : 'text-navy hover:text-purple'
            )}
          >
            {isActive ? (
              <motion.span
                layoutId="lang-pill"
                transition={{ duration: DURATION.fast, ease: EASE_EDITORIAL }}
                className="absolute inset-0 -z-10 rounded-[3px] bg-purple"
              />
            ) : null}
            {lang === 'en' ? 'EN' : 'हिं'}
          </button>
        );
      })}
    </div>
  );
}
