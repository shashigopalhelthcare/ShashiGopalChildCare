'use client';

import type { ComponentProps, ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { cn } from '@/lib/utils';

interface AdminSubmitButtonProps {
  children: ReactNode;
  pendingLabel?: string;
  variant?: ComponentProps<typeof Button>['variant'];
  size?: ComponentProps<typeof Button>['size'];
  className?: string;
}

export function AdminSubmitButton({
  children,
  pendingLabel,
  variant = 'primary',
  size = 'md',
  className,
}: AdminSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      disabled={pending}
      aria-busy={pending}
      className={cn('gap-2', className)}
    >
      {pending ? (
        <>
          <BrandedLoader variant="compact" />
          <span>{pendingLabel ?? children}</span>
        </>
      ) : (
        children
      )}
    </Button>
  );
}

export function AdminDeleteButton({ label = 'Delete' }: { label?: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-error hover:underline disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (
        <>
          <BrandedLoader variant="compact" className="h-3.5 w-3.5" />
          <span>Deleting...</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}

export function AdminInlineSubmitButton({
  children,
  pendingLabel,
  className,
}: {
  children: ReactNode;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={cn(
        'inline-flex cursor-pointer items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-60',
        className
      )}
    >
      {pending ? (
        <>
          <BrandedLoader variant="compact" className="h-3.5 w-3.5" />
          <span>{pendingLabel ?? 'Processing...'}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function AdminSignOutButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-ivory/30 px-3 py-2 text-xs font-medium text-ivory transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-65"
    >
      {pending ? (
        <>
          <BrandedLoader variant="compact" />
          <span>Signing out...</span>
        </>
      ) : (
        <span>Sign Out</span>
      )}
    </button>
  );
}
