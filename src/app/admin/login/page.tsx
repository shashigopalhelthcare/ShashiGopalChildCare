'use client';

import { Suspense, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { AdminAuthShell } from '@/components/admin/AdminAuthShell';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { FormField, Input } from '@/components/ui/Form';

function AdminLoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetSuccess = searchParams.get('reset') === 'success';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Supabase environment variables are not configured.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminAuthShell>
      {({ t }) => (
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-navy">
            {t.loginTitle}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">{t.loginSubtitle}</p>

          {resetSuccess ? (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-sm border border-green/30 bg-sage/30 p-3 text-sm text-navy"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-green"
                aria-hidden="true"
              />
              <span>{t.resetSuccessBanner}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <FormField id="admin-email" label={t.emailLabel} required>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </FormField>

            <div className="space-y-1.5">
              <FormField id="admin-password" label={t.passwordLabel} required>
                <Input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </FormField>

              <div className="flex justify-end">
                <Link
                  href="/admin/forgot-password"
                  className="text-xs font-medium text-purple transition-colors hover:text-navy"
                >
                  {t.forgotPasswordLink}
                </Link>
              </div>
            </div>

            {error ? (
              <p role="alert" className="text-sm font-medium text-error">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              className="w-full gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <BrandedLoader variant="compact" />
                  <span>{t.signingInButton}</span>
                </>
              ) : (
                <span>{t.signInButton}</span>
              )}
            </Button>
          </form>
        </div>
      )}
    </AdminAuthShell>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginFormInner />
    </Suspense>
  );
}
