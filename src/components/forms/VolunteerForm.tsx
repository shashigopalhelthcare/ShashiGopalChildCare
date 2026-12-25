'use client';

import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField, Input, Textarea } from '@/components/ui/Form';

interface VolunteerFormProps {
  initiative: 'akshya_patra' | 'mission_2040' | 'general';
}

export function VolunteerForm({ initiative }: VolunteerFormProps) {
  const t = useTranslations('Forms');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const schema = z.object({
    name: z.string().trim().min(2, t('requiredField')),
    phone: z
      .string()
      .trim()
      .min(7, t('invalidPhone'))
      .max(20, t('invalidPhone')),
    email: z
      .string()
      .trim()
      .email(t('invalidEmail'))
      .optional()
      .or(z.literal('')),
    message: z.string().trim().min(5, t('requiredField')),
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypot) return;

    const result = schema.safeParse({ name, phone, email, message });
    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          initiative,
          name: result.data.name,
          phone: result.data.phone,
          email: result.data.email ?? '',
          message: result.data.message,
          honeypot,
        }),
      });

      if (!res.ok) {
        const payload = (await res.json().catch(() => ({}))) as { error?: string };
        setSubmitError(payload.error ?? 'Submission failed. Please try again.');
        return;
      }

      setSubmitted(true);
    } catch {
      setSubmitError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-sm border border-green/30 bg-sage/50 p-6 text-navy"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green" />
          <div className="space-y-1">
            <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
              {t('successTitle')}
            </p>
            <p className="text-sm text-ink-muted">{t('successBody')}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-initiative={initiative}
      className="space-y-4 rounded-sm border border-border bg-paper p-6"
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`company-${initiative}`}>Leave blank</label>
        <input
          id={`company-${initiative}`}
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id={`name-${initiative}`}
          label={t('name')}
          error={errors.name}
          required
        >
          <Input
            id={`name-${initiative}`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </FormField>

        <FormField
          id={`phone-${initiative}`}
          label={t('phone')}
          error={errors.phone}
          required
        >
          <Input
            id={`phone-${initiative}`}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </FormField>
      </div>

      <FormField id={`email-${initiative}`} label={t('email')} error={errors.email}>
        <Input
          id={`email-${initiative}`}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </FormField>

      <FormField
        id={`message-${initiative}`}
        label={t('message')}
        error={errors.message}
        required
      >
        <Textarea
          id={`message-${initiative}`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
      </FormField>

      {submitError ? (
        <p role="alert" className="text-sm font-medium text-error">
          {submitError}
        </p>
      ) : null}

      <Button type="submit" variant="primary" disabled={submitting}>
        {submitting ? t('submitting') : t('submit')}
      </Button>
    </form>
  );
}
