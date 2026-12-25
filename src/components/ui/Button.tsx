import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'gold' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-purple text-ivory hover:bg-purple/90 border border-purple',
  secondary:
    'bg-transparent text-navy border border-navy/30 hover:border-purple hover:text-purple hover:bg-purple/5',
  gold:
    'bg-gold text-navy font-semibold hover:bg-gold/90 border border-gold',
  ghost:
    'bg-transparent text-purple hover:bg-purple/5 border border-transparent',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-sm',
  md: 'min-h-11 px-5 py-2.5 text-sm sm:text-base',
  lg: 'min-h-12 px-7 py-3 text-base',
};

const baseButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-sm font-medium transition-all duration-200 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple disabled:pointer-events-none disabled:opacity-50 cursor-pointer';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(baseButtonClass, variantStyles[variant], sizeStyles[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

interface LinkButtonProps {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

export function LinkButton({
  href,
  variant = 'primary',
  size = 'md',
  className,
  children,
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={cn(baseButtonClass, variantStyles[variant], sizeStyles[size], className)}
    >
      {children}
    </Link>
  );
}
