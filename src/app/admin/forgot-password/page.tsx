'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { z } from 'zod';
import { AdminAuthShell } from '@/components/admin/AdminAuthShell';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { Button } from '@/components/ui/Button';
import { FormField, Input } from '@/components/ui/Form';

const COOLDOWN_SECONDS = 60;
const emailSchema = z.string().trim().email();

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  return (
    <AdminAuthShell>
      {({ t }) => {
        const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          if (loading || cooldown > 0) return;

          setError('');
          const parsed = emailSchema.safeParse(email);
          if (!parsed.success) {
            setError(t.invalidEmailError);
            return;
          }

          setLoading(true);
          try {
            const res = await fetch('/api/admin/forgot-password', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email: parsed.data }),
            });

            if (res.status === 429) {
              const payload = (await res.json().catch(() => ({}))) as {
                retryAfterSec?: number;
              };
              if (payload.retryAfterSec && payload.retryAfterSec > 0) {
                setCooldown(payload.retryAfterSec);
              }
              setError(t.forgotRateLimitError);
              return;
            }

            if (!res.ok) {
              setError(t.invalidEmailError);
              return;
            }

            setSubmittedMessage(t.forgotGenericSuccess);
            setCooldown(COOLDOWN_SECONDS);
          } catch {
            setError(t.forgotRateLimitError);
          } finally {
            setLoading(false);
          }
        };

        return (
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-navy">
              {t.forgotTitle}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">{t.forgotSubtitle}</p>

            {submittedMessage ? (
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                role="status"
                className="mt-5 rounded-sm border border-green/30 bg-sage/30 p-4 text-sm text-navy"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-green"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">{submittedMessage}</p>
                </div>
              </motion.div>
            ) : null}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <FormField
                id="forgot-email"
                label={t.registeredEmailLabel}
                required
                error={error || undefined}
              >
                <div className="relative">
                  <Input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pr-9"
                    required
                  />
                  <Mail
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                </div>
              </FormField>

              <Button
                type="submit"
                variant="primary"
                className="w-full gap-2"
                disabled={loading || cooldown > 0}
              >
                {loading ? (
                  <>
                    <BrandedLoader variant="compact" />
                    <span>{t.sendingResetLinkButton}</span>
                  </>
                ) : cooldown > 0 ? (
                  <span>
                    {t.resendCooldownPrefix} {cooldown}s
                  </span>
                ) : (
                  <span>{t.sendResetLinkButton}</span>
                )}
              </Button>
            </form>

            <div className="mt-6 border-t border-border pt-4">
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-purple transition-colors hover:text-navy"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{t.backToLogin}</span>
              </Link>
            </div>
          </div>
        );
      }}
    </AdminAuthShell>
  );
}
