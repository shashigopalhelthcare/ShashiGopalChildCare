import type { MetadataRoute } from 'next';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shashigopalhealthcare.in';

const routes = [
  '',
  '/childcare',
  '/foundation',
  '/foundation/blood-donation',
  '/foundation/animal-welfare',
  '/foundation/green-mission',
  '/foundation/health-camps',
  '/foundation/cleanliness-drives',
  '/foundation/community-welfare',
  '/foundation/mission-navdhara-2040',
  '/health-articles',
  '/announcements',
  '/gallery',
  '/contact',
  '/donate',
  '/privacy',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return routes.map((route) => ({
    url: `${baseUrl}${route || '/'}`,
    lastModified: now,
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : 0.8,
    alternates: {
      languages: {
        en: `${baseUrl}${route || '/'}`,
        hi: `${baseUrl}/hi${route}`,
      },
    },
  }));
}
