'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import enMessages from '@/messages/en.json';
import hiMessages from '@/messages/hi.json';
import { cn } from '@/lib/utils';

export type AdminLocale = 'en' | 'hi';
export type AdminAuthMessages = typeof enMessages.AdminAuth;

const STORAGE_KEY = 'sg-admin-locale';

interface AdminAuthShellProps {
  children: (ctx: { locale: AdminLocale; t: AdminAuthMessages }) => ReactNode;
}

export function AdminAuthShell({ children }: AdminAuthShellProps) {
  const [locale, setLocale] = useState<AdminLocale>('en');
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'hi') {
        setLocale(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleLocaleChange = (next: AdminLocale) => {
    setLocale(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  };

  const t = locale === 'hi' ? hiMessages.AdminAuth : enMessages.AdminAuth;

  return (
    <div
      lang={locale}
      className="flex min-h-screen items-center justify-center bg-ivory px-4 py-10"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-md border border-border bg-paper p-6 shadow-sm sm:p-8"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-12 w-12 shrink-0"
            >
              <Image
                src="/images/logo.png"
                alt={t.brandName}
                fill
                sizes="48px"
                priority
                className="object-contain"
              />
            </motion.div>
            <p className="text-xs font-semibold uppercase tracking-wider text-purple">
              {t.brandName}
            </p>
          </div>

          <div
            role="group"
            aria-label="Language"
            className="inline-flex shrink-0 items-center rounded-sm border border-border bg-ivory p-0.5"
          >
            {(['en', 'hi'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handleLocaleChange(code)}
                aria-pressed={locale === code}
                className={cn(
                  'cursor-pointer rounded-[2px] px-2 py-1 text-[11px] font-semibold transition-colors',
                  locale === code
                    ? 'bg-purple text-ivory'
                    : 'text-navy hover:text-purple'
                )}
              >
                {code === 'en' ? 'EN' : 'हिं'}
              </button>
            ))}
          </div>
        </div>

        {children({ locale, t })}
      </motion.div>
    </div>
  );
}
