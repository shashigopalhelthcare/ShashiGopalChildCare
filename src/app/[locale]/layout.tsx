import fs from 'node:fs';
import path from 'node:path';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { Inter, Noto_Sans_Devanagari, Playfair_Display } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MotionProvider } from '@/components/motion/Reveal';
import { NavigationLoader } from '@/components/ui/NavigationLoader';
import '../globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-devanagari',
  display: 'swap',
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Common' });

  return {
    title: `${t('siteName')} — ${t('location')}`,
    description: t('informationalNotice'),
    alternates: {
      languages: {
        en: '/',
        hi: '/hi',
      },
    },
    openGraph: {
      title: `${t('siteName')} — ${t('location')}`,
      description: t('informationalNotice'),
      locale: locale === 'hi' ? 'hi_IN' : 'en_IN',
      type: 'website',
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as 'en' | 'hi')) {
    notFound();
  }

  const messages = await getMessages();
  const common = await getTranslations({ locale, namespace: 'Common' });
  const hasLogo = fs.existsSync(path.join(process.cwd(), 'public/images/logo.png'));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    name: 'Shashi Gopal Health Care',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bilaspur',
      addressRegion: 'Chhattisgarh',
      addressCountry: 'IN',
    },
    physician: {
      '@type': 'Physician',
      name: 'Dr. Roshan Shukla',
      medicalSpecialty: 'Pediatric',
    },
  };

  return (
    <html
      lang={locale}
      className={`${playfair.variable} ${inter.variable} ${notoDevanagari.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-ivory text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-purple focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
        >
          {common('skipToContent')}
        </a>

        <NextIntlClientProvider messages={messages}>
          <MotionProvider>
            <NavigationLoader />
            <Navbar hasLogo={hasLogo} />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
