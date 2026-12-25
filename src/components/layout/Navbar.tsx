'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronDown, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { FOUNDATION_INITIATIVES } from '@/lib/foundation-data';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from './LanguageSwitcher';

const secondaryLinks = [
  { href: '/health-articles', key: 'articles' },
  { href: '/gallery', key: 'gallery' },
  { href: '/contact', key: 'contact' },
] as const;

export function Navbar({ hasLogo = false }: { hasLogo?: boolean }) {
  const locale = useLocale();
  const isHi = locale === 'hi';
  const t = useTranslations('Nav');
  const common = useTranslations('Common');
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [foundationOpen, setFoundationOpen] = useState(false);

  const isFoundationActive = pathname.startsWith('/foundation');

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-ivory">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-purple sm:text-xl"
        >
          {hasLogo ? (
            <Image
              src="/images/logo.png"
              alt={common('siteName')}
              width={56}
              height={56}
              priority
              className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
            />
          ) : null}
          <span>{common('siteName')}</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          <Link
            href="/childcare"
            className={cn(
              'border-b-2 py-1 text-sm font-medium transition-colors',
              pathname.startsWith('/childcare')
                ? 'border-purple text-purple'
                : 'border-transparent text-navy hover:text-purple'
            )}
          >
            {t('childcare')}
          </Link>

          {/* Centralized Foundation Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setFoundationOpen(true)}
            onMouseLeave={() => setFoundationOpen(false)}
          >
            <button
              type="button"
              aria-expanded={foundationOpen}
              onClick={() => setFoundationOpen((prev) => !prev)}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1 border-b-2 py-1 text-sm font-medium transition-colors',
                isFoundationActive
                  ? 'border-green text-green'
                  : 'border-transparent text-navy hover:text-green'
              )}
            >
              <span>{t('foundation')}</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {foundationOpen ? (
              <div className="absolute left-0 top-full z-50 w-72 pt-2">
                <div className="rounded-sm border border-border bg-paper p-2 shadow-sm">
                  <Link
                    href="/foundation"
                    onClick={() => setFoundationOpen(false)}
                    className="block rounded-sm px-3 py-2 text-sm font-semibold text-green hover:bg-sage/40"
                  >
                    {t('foundationOverview')}
                  </Link>
                  <div className="my-1 border-t border-border" />
                  {FOUNDATION_INITIATIVES.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/foundation/${item.slug}`}
                      onClick={() => setFoundationOpen(false)}
                      className="block rounded-sm px-3 py-1.5 text-sm text-navy hover:bg-ivory hover:text-green"
                    >
                      {isHi ? item.titleHi : item.titleEn}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {secondaryLinks.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.key}
                href={item.href}
                className={cn(
                  'border-b-2 py-1 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-purple text-purple'
                    : 'border-transparent text-navy hover:text-purple'
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}

          <Link
            href="/donate"
            className={cn(
              'rounded-sm border px-3.5 py-1.5 text-sm font-medium transition-colors',
              pathname === '/donate'
                ? 'border-navy bg-navy text-ivory'
                : 'border-gold text-navy hover:bg-gold/15'
            )}
          >
            {t('donate')}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t('menuClose') : t('menuOpen')}
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border border-border bg-paper text-navy lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            aria-label="Mobile navigation"
            className="overflow-hidden border-t border-border bg-paper lg:hidden"
          >
            <div className="flex flex-col space-y-1 px-4 py-4">
              <Link
                href="/childcare"
                onClick={() => setMobileOpen(false)}
                className="rounded-sm px-3 py-2.5 text-base font-medium text-navy hover:bg-ivory"
              >
                {t('childcare')}
              </Link>

              <div className="rounded-sm bg-ivory/70 px-3 py-2">
                <Link
                  href="/foundation"
                  onClick={() => setMobileOpen(false)}
                  className="block py-1 text-base font-semibold text-green"
                >
                  {t('foundation')}
                </Link>
                <div className="mt-1 space-y-1 border-l border-green/30 pl-3">
                  {FOUNDATION_INITIATIVES.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/foundation/${item.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="block py-1 text-sm text-navy hover:text-green"
                    >
                      {isHi ? item.titleHi : item.titleEn}
                    </Link>
                  ))}
                </div>
              </div>

              {secondaryLinks.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-sm px-3 py-2.5 text-base font-medium text-navy hover:bg-ivory"
                >
                  {t(item.key)}
                </Link>
              ))}

              <Link
                href="/donate"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-sm border border-gold px-3 py-2.5 text-center text-base font-medium text-navy"
              >
                {t('donate')}
              </Link>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
