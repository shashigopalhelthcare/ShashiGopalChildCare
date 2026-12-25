import { ResetPasswordForm } from '@/components/admin/ResetPasswordForm';
import { getAdminUser } from '@/lib/supabase/auth';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  if (params.error === 'invalid_or_expired' || params.error === 'unauthorized') {
    return (
      <ResetPasswordForm
        hasVerifiedSession={false}
        errorCode={params.error}
      />
    );
  }

  if (!isSupabaseConfigured()) {
    return (
      <ResetPasswordForm
        hasVerifiedSession={false}
        errorCode="invalid_or_expired"
      />
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <ResetPasswordForm
        hasVerifiedSession={false}
        errorCode="invalid_or_expired"
      />
    );
  }

  // Enforce active admin/editor role check — deactivated or non-admin users
  // cannot reset passwords or gain dashboard access.
  const admin = await getAdminUser();
  if (!admin) {
    await supabase.auth.signOut();
    return (
      <ResetPasswordForm
        hasVerifiedSession={false}
        errorCode="unauthorized"
      />
    );
  }

  return <ResetPasswordForm hasVerifiedSession />;
}
