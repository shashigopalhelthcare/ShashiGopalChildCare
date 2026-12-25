'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { AdminAuthShell } from '@/components/admin/AdminAuthShell';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { FormField, Input } from '@/components/ui/Form';
import { cn } from '@/lib/utils';

const MIN_PASSWORD_LENGTH = 12;

function evaluateStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  meetsLength: boolean;
} {
  const meetsLength = password.length >= MIN_PASSWORD_LENGTH;
  if (!password) return { score: 0, meetsLength: false };

  let points = 0;
  if (meetsLength) points += 1;
  if (password.length >= 16) points += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points += 1;
  if (/\d/.test(password)) points += 1;
  if (/[^A-Za-z0-9]/.test(password)) points += 1;

  if (!meetsLength) return { score: 1, meetsLength: false };
  if (points <= 2) return { score: 2, meetsLength: true };
  if (points <= 4) return { score: 3, meetsLength: true };
  return { score: 4, meetsLength: true };
}

interface ResetPasswordFormProps {
  hasVerifiedSession: boolean;
  errorCode?: 'invalid_or_expired' | 'unauthorized';
}

export function ResetPasswordForm({
  hasVerifiedSession,
  errorCode,
}: ResetPasswordFormProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Strip sensitive query parameters from the URL bar once loaded
  useEffect(() => {
    if (typeof window !== 'undefined' && (window.location.search || window.location.hash)) {
      window.history.replaceState({}, '', '/admin/reset-password');
    }
  }, []);

  const strength = evaluateStrength(password);

  return (
    <AdminAuthShell>
      {({ t }) => {
        if (!hasVerifiedSession || errorCode) {
          const isUnauthorized = errorCode === 'unauthorized';
          return (
            <div className="space-y-5">
              <div className="rounded-sm border border-error/30 bg-error/5 p-4 text-navy">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-5 w-5 shrink-0 text-error"
                    aria-hidden="true"
                  />
                  <div>
                    <h1 className="font-[family-name:var(--font-display)] text-lg font-semibold text-navy">
                      {isUnauthorized ? t.unauthorizedTitle : t.invalidOrExpiredTitle}
                    </h1>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {isUnauthorized ? t.unauthorizedBody : t.invalidOrExpiredBody}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/admin/forgot-password"
                  className="inline-flex items-center justify-center rounded-sm bg-purple px-4 py-2 text-sm font-medium text-ivory transition-colors hover:bg-purple/90"
                >
                  {t.requestNewLink}
                </Link>
                <Link
                  href="/admin/login"
                  className="text-sm font-medium text-purple hover:text-navy"
                >
                  {t.backToLogin}
                </Link>
              </div>
            </div>
          );
        }

        if (success) {
          return (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              role="status"
              className="space-y-3 py-4 text-center"
            >
              <motion.div
                initial={shouldReduceMotion ? false : { scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage/50 text-green"
              >
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </motion.div>
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-navy">
                {t.resetSuccessTitle}
              </h1>
              <p className="text-sm text-ink-muted">{t.resetSuccessBody}</p>
            </motion.div>
          );
        }

        const strengthLabel =
          strength.score <= 1
            ? t.strengthWeak
            : strength.score === 2
              ? t.strengthFair
              : strength.score === 3
                ? t.strengthGood
                : t.strengthStrong;

        const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          if (loading) return;

          setError('');

          if (password.length < MIN_PASSWORD_LENGTH) {
            setError(t.minLengthRule);
            return;
          }

          if (password !== confirmPassword) {
            setError(t.mismatchError);
            return;
          }

          setLoading(true);
          try {
            const supabase = createSupabaseBrowserClient();
            const { error: updateError } = await supabase.auth.updateUser({
              password,
            });

            if (updateError) {
              setError(t.invalidOrExpiredBody);
              return;
            }

            // Revoke all active sessions where supported & clear recovery session
            try {
              await supabase.auth.signOut({ scope: 'global' });
            } catch {
              await supabase.auth.signOut();
            }

            setSuccess(true);
            window.setTimeout(() => {
              router.replace('/admin/login?reset=success');
              router.refresh();
            }, 1400);
          } catch {
            setError(t.invalidOrExpiredBody);
          } finally {
            setLoading(false);
          }
        };

        return (
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-navy">
              {t.resetTitle}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">{t.resetSubtitle}</p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <FormField id="new-password" label={t.newPasswordLabel} required>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10"
                    minLength={MIN_PASSWORD_LENGTH}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.hidePassword : t.showPassword}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-sm p-1 text-ink-muted hover:text-navy"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </FormField>

              {password ? (
                <div className="space-y-1.5" aria-live="polite">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={cn(
                          'h-1.5 rounded-full transition-colors',
                          strength.score >= step
                            ? strength.score <= 1
                              ? 'bg-error'
                              : strength.score === 2
                                ? 'bg-gold'
                                : 'bg-green'
                            : 'bg-border'
                        )}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-muted">
                      {t.strengthLabel}: <strong className="text-navy">{strengthLabel}</strong>
                    </span>
                    <span
                      className={cn(
                        strength.meetsLength ? 'text-green font-medium' : 'text-ink-muted'
                      )}
                    >
                      {t.minLengthRule}
                    </span>
                  </div>
                </div>
              ) : null}

              <FormField id="confirm-password" label={t.confirmPasswordLabel} required>
                <div className="relative">
                  <Input
                    id="confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pr-10"
                    minLength={MIN_PASSWORD_LENGTH}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? t.hidePassword : t.showPassword}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-sm p-1 text-ink-muted hover:text-navy"
                  >
                    {showConfirm ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </FormField>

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
                    <span>{t.resettingButton}</span>
                  </>
                ) : (
                  <span>{t.resetButton}</span>
                )}
              </Button>
            </form>
          </div>
        );
      }}
    </AdminAuthShell>
  );
}
