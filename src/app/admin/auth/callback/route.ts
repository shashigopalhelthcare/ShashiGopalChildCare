import { NextRequest, NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';

const ALLOWED_REDIRECT_PATHS = new Set(['/admin/reset-password', '/admin']);

function getSafeRedirectPath(rawNext: string | null): string {
  if (!rawNext) return '/admin/reset-password';
  // Only allow exact allowlisted internal paths (prevents open redirects)
  if (ALLOWED_REDIRECT_PATHS.has(rawNext)) {
    return rawNext;
  }
  return '/admin/reset-password';
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const code = searchParams.get('code');
  const nextPath = getSafeRedirectPath(searchParams.get('next'));

  const loginErrorUrl = new URL('/admin/reset-password?error=invalid_or_expired', request.url);

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(loginErrorUrl);
  }

  const supabase = await createSupabaseServerClient();
  let verified = false;

  // 1. Official token_hash recovery flow (works across browsers and devices)
  if (tokenHash && type === 'recovery') {
    const { error } = await supabase.auth.verifyOtp({
      type: 'recovery',
      token_hash: tokenHash,
    });
    verified = !error;
  } else if (code) {
    // 2. PKCE authorization-code exchange fallback (same browser)
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    verified = !error;
  }

  if (!verified) {
    return NextResponse.redirect(loginErrorUrl);
  }

  // Enforce active admin/editor authorization before allowing password reset
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(loginErrorUrl);
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .single();

  const isAuthorized =
    Boolean(profile?.is_active) &&
    (profile?.role === 'admin' || profile?.role === 'editor');

  if (!isAuthorized) {
    await supabase.auth.signOut();
    return NextResponse.redirect(
      new URL('/admin/reset-password?error=unauthorized', request.url)
    );
  }

  return NextResponse.redirect(new URL(nextPath, request.url));
}
