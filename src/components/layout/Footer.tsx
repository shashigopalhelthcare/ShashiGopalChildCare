import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import NextLink from 'next/link';
import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Container } from '@/components/ui/Section';
import { MotionPreferenceToggle } from './MotionPreferenceToggle';

export function Footer() {
  const nav = useTranslations('Nav');
  const common = useTranslations('Common');
  const t = useTranslations('Footer');
  const hasLogo = fs.existsSync(path.join(process.cwd(), 'public/images/logo.png'));

  return (
    <footer className="border-t border-border bg-navy text-ivory">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              {hasLogo ? (
                <Image
                  src="/images/logo.png"
                  alt={common('siteName')}
                  width={60}
                  height={60}
                  className="h-14 w-14 shrink-0 object-contain sm:h-[60px] sm:w-[60px]"
                />
              ) : null}
              <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-ivory">
                {common('siteName')}
              </p>
            </div>
            <p className="text-sm text-ivory/80">{common('location')}</p>
            <div className="space-y-1.5 pt-1 text-xs text-ivory/80">
              <div>
                <a href="tel:+918839774707" className="hover:text-gold">
                  +91 88397 74707
                </a>
              </div>
              <div>
                <a
                  href="mailto:shashigopalnavdharafoundation@gmail.com"
                  className="break-all hover:text-gold"
                >
                  shashigopalnavdharafoundation@gmail.com
                </a>
              </div>
              <div>
                <a
                  href="https://maps.app.goo.gl/vTvLDm6ZnxQ3Fkeq6"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-ivory/40 underline-offset-2 hover:text-gold"
                >
                  Google Maps
                </a>
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gold">
              {t('initiativesTitle')}
            </h2>
            <ul className="space-y-2 text-sm text-ivory/85">
              <li>
                <Link href="/childcare" className="hover:text-gold">
                  {nav('childcare')}
                </Link>
              </li>
              <li>
                <Link href="/foundation" className="hover:text-gold">
                  {nav('foundation')}
                </Link>
              </li>
              <li>
                <Link href="/foundation/animal-welfare" className="hover:text-gold">
                  {nav('akshyaPatra')}
                </Link>
              </li>
              <li>
                <Link href="/foundation/mission-navdhara-2040" className="hover:text-gold">
                  {nav('mission2040')}
                </Link>
              </li>
              <li>
                <Link href="/donate" className="hover:text-gold">
                  {nav('donate')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gold">
              {t('resourcesTitle')}
            </h2>
            <ul className="space-y-2 text-sm text-ivory/85">
              <li>
                <Link href="/health-articles" className="hover:text-gold">
                  {nav('articles')}
                </Link>
              </li>
              <li>
                <Link href="/announcements" className="hover:text-gold">
                  {nav('announcements')}
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-gold">
                  {nav('gallery')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold">
                  {nav('contact')}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-gold">
                  {t('disclaimerTitle')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gold">
              {t('disclaimerTitle')}
            </h2>
            <p className="text-xs leading-relaxed text-ivory/80">
              {common('informationalNotice')}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-ivory/15 pt-6 text-xs text-ivory/65">
          <span>© {new Date().getFullYear()} {t('copyright')}</span>
          <div className="flex flex-wrap items-center gap-4">
            <MotionPreferenceToggle />
            <NextLink
              href="/admin"
              className="group inline-flex items-center gap-1.5 text-xs text-ivory/65 transition-colors duration-200 hover:text-gold focus-visible:text-gold"
            >
              <Lock
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
              <span>Admin Login</span>
            </NextLink>
          </div>
        </div>
      </Container>
    </footer>
  );
}
