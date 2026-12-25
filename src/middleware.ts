import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import createIntlMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

const intlMiddleware = createIntlMiddleware(routing);

const PUBLIC_ADMIN_PATHS = new Set([
  '/admin/login',
  '/admin/forgot-password',
  '/admin/reset-password',
  '/admin/auth/callback',
]);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin')) {
    const isPublicAdminRoute = PUBLIC_ADMIN_PATHS.has(pathname);
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-admin-pathname', pathname);

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      if (!isPublicAdminRoute) {
        return NextResponse.redirect(new URL('/admin/login', request.url));
      }
      return NextResponse.next({ request: { headers: requestHeaders } });
    }

    let response = NextResponse.next({ request: { headers: requestHeaders } });

    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request: { headers: requestHeaders } });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user && !isPublicAdminRoute) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    return response;
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/admin/:path*', '/', '/(hi|en)/:path*', '/((?!_next|_vercel|api|.*\\..*).*)'],
};
