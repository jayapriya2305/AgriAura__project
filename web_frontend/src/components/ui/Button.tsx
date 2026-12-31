import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

export type ButtonVariant = 'primary' | 'forest' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'warning';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-aura-primary text-white hover:bg-aura-primary-hover active:bg-aura-deep disabled:bg-aura-border disabled:text-aura-subtle',
  forest:
    'bg-aura-forest text-white hover:bg-aura-deep active:bg-aura-overlay disabled:bg-aura-border disabled:text-aura-subtle',
  secondary:
    'bg-aura-mint-100 text-aura-heading border border-aura-border hover:bg-aura-mint-200 disabled:opacity-60',
  outline:
    'bg-white text-aura-heading border border-aura-border-strong hover:bg-aura-mint-100 disabled:opacity-60',
  ghost:
    'bg-transparent text-aura-heading hover:bg-aura-mint-100 disabled:opacity-60',
  danger:
    'bg-aura-danger text-white hover:bg-[#b71c1c] disabled:bg-gray-300 disabled:text-gray-600',
  warning:
    'bg-aura-auth-cta text-aura-ink hover:bg-[#f5dc00] font-semibold disabled:opacity-60',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-3.5 text-sm rounded-lg gap-1.5',
  md: 'min-h-11 px-4 text-sm sm:text-base rounded-xl gap-2',
  lg: 'min-h-12 px-6 text-base rounded-xl gap-2.5',
};

export function Button({
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed select-none',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0" aria-hidden="true">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && (
        <span className="shrink-0" aria-hidden="true">{rightIcon}</span>
      )}
    </button>
  );
}
