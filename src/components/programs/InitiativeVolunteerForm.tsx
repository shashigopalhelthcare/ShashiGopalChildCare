'use client';

import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { CheckCircle2, Info } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField, Input, Textarea } from '@/components/ui/Form';

type InitiativeKey =
  | 'blood_donation'
  | 'animal_welfare'
  | 'green_mission'
  | 'health_camps'
  | 'cleanliness_drives'
  | 'community_welfare'
  | 'mission_2040'
  | 'general';

interface InitiativeVolunteerFormProps {
  initiative: InitiativeKey;
  initiativeLabel: string;
  consentNote: string;
  accentVariant?: 'primary' | 'gold' | 'burgundy';
}

export function InitiativeVolunteerForm({
  initiative,
  initiativeLabel,
  consentNote,
  accentVariant = 'burgundy',
}: InitiativeVolunteerFormProps) {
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
        className="rounded-xl border border-[#245B42]/25 bg-[#EBF3EE] p-6 text-[#29233D]"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#245B42]" />
          <div className="space-y-1">
            <p
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              className="text-lg font-normal"
            >
              {t('successTitle')}
            </p>
            <p className="text-sm text-[#5E5A66]">{t('successBody')}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-2xl border border-[#29233D]/12 bg-white p-6 shadow-[0_10px_28px_-14px_rgba(41,35,61,0.12)] sm:p-8"
    >
      {/* Preselected Initiative Pill */}
      <div className="inline-flex items-center gap-2 rounded-full border border-[#8C2038]/20 bg-[#F4E4E7]/70 px-3.5 py-1 text-xs font-semibold text-[#8C2038]">
        <span>{initiativeLabel}</span>
      </div>

      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-${initiative}`}>Website</label>
        <input
          id={`website-${initiative}`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label={t('fullName')}
          id={`vol-name-${initiative}`}
          required
          error={errors.name}
        >
          <Input
            id={`vol-name-${initiative}`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </FormField>

        <FormField
          label={t('phone')}
          id={`vol-phone-${initiative}`}
          required
          error={errors.phone}
        >
          <Input
            id={`vol-phone-${initiative}`}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </FormField>
      </div>

      <FormField
        label={t('emailOptional')}
        id={`vol-email-${initiative}`}
        error={errors.email}
      >
        <Input
          id={`vol-email-${initiative}`}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </FormField>

      <FormField
        label={t('message')}
        id={`vol-msg-${initiative}`}
        required
        error={errors.message}
      >
        <Textarea
          id={`vol-msg-${initiative}`}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
      </FormField>

      {submitError ? (
        <p role="alert" className="text-xs font-medium text-[#8C2038]">
          {submitError}
        </p>
      ) : null}

      <div className="flex items-start gap-2 rounded-lg bg-[#FAF8F5] p-3 text-xs leading-relaxed text-[#5E5A66]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#245B42]" aria-hidden="true" />
        <span>{consentNote}</span>
      </div>

      <Button
        type="submit"
        disabled={submitting}
        variant={accentVariant === 'gold' ? 'gold' : 'primary'}
        className={
          accentVariant === 'burgundy'
            ? '!bg-[#8C2038] !text-[#FAF8F5] hover:!bg-[#6E172B]'
            : undefined
        }
      >
        {submitting ? t('submitting') : t('submitVolunteer')}
      </Button>
    </form>
  );
}
