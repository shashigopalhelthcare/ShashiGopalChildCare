import type { ReactNode } from 'react';
import { Inter, Playfair_Display, Noto_Sans_Devanagari } from 'next/font/google';
import { headers } from 'next/headers';
import { getAdminUser } from '@/lib/supabase/auth';
import { signOutAdmin } from './actions';
import { NavigationLoader } from '@/components/ui/NavigationLoader';
import { AdminMainNavigationLoader } from '@/components/admin/AdminMainNavigationLoader';
import { AdminSidebarNav } from '@/components/admin/AdminSidebarNav';
import { AdminSignOutButton } from '@/components/admin/AdminSubmitButton';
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

const adminSections = [
  {
    group: 'Overview',
    items: [{ href: '/admin', label: 'Dashboard' }],
  },
  {
    group: 'Navdhara Foundation',
    items: [
      { href: '/admin/foundation/blood-donation', label: 'Blood Donation' },
      { href: '/admin/foundation/animal-welfare', label: 'Animal Welfare & Akshya Patra' },
      { href: '/admin/foundation/green-mission', label: 'Green Mission' },
      { href: '/admin/foundation/health-camps', label: 'Health Camps' },
      { href: '/admin/foundation/cleanliness-drives', label: 'Cleanliness Drives' },
      { href: '/admin/foundation/community-welfare', label: 'Community Welfare Programs' },
      { href: '/admin/foundation/mission-navdhara-2040', label: 'Mission Navdhara 2040' },
    ],
  },
  {
    group: 'Content Management',
    items: [
      { href: '/admin/gallery', label: 'Gallery' },
      { href: '/admin/health-articles', label: 'Health Articles' },
    ],
  },
  {
    group: 'Community',
    items: [
      { href: '/admin/volunteers', label: 'Volunteers' },
      { href: '/admin/enquiries', label: 'Enquiries' },
    ],
  },
];

const AUTH_STANDALONE_PATHS = new Set([
  '/admin/login',
  '/admin/forgot-password',
  '/admin/reset-password',
]);

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const hdrs = await headers();
  const pathname = hdrs.get('x-admin-pathname') ?? hdrs.get('x-invoke-path') ?? '';
  const isAuthStandalone = AUTH_STANDALONE_PATHS.has(pathname);
  const admin = isAuthStandalone ? null : await getAdminUser();

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} ${notoDevanagari.variable}`}
    >
      <body className="min-h-screen bg-ivory text-ink">
        {!admin || isAuthStandalone ? (
          <>
            <NavigationLoader />
            {children}
          </>
        ) : (
          <div className="flex min-h-screen flex-col lg:flex-row">
            <aside className="w-full shrink-0 border-b border-border bg-navy text-ivory lg:w-64 lg:border-b-0 lg:border-r">
              <div className="border-b border-ivory/15 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                  Admin CMS
                </p>
                <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold">
                  Shashi Gopal Health Care
                </p>
                <p className="mt-1 text-xs text-ivory/75">
                  {admin.email} ({admin.role})
                </p>
              </div>

              <AdminSidebarNav sections={adminSections} />

              <div className="border-t border-ivory/15 p-4">
                <form action={signOutAdmin}>
                  <AdminSignOutButton />
                </form>
              </div>
            </aside>

            <main className="relative flex-1 p-6 sm:p-8 lg:p-10">
              <AdminMainNavigationLoader />
              {children}
            </main>
          </div>
        )}
      </body>
    </html>
  );
}
