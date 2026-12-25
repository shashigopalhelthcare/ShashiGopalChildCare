import { redirect } from '@/i18n/routing';
import { getLocale } from 'next-intl/server';

export default async function Mission2040RedirectPage() {
  const locale = await getLocale();
  redirect({ href: '/foundation/mission-navdhara-2040', locale });
}
