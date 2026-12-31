import { useId, useState } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  hideLabel?: boolean;
}

export function Input({
  label,
  error,
  helperText,
  leftIcon,
  hideLabel = false,
  type = 'text',
  id,
  required,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  const describedBy = [
    error ? errorId : null,
    helperText ? helperId : null,
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label
        htmlFor={inputId}
        className={cn(
          'text-sm font-medium text-aura-heading leading-snug',
          hideLabel && 'visually-hidden'
        )}
      >
        {label}
        {required && (
          <span className="text-aura-danger ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute start-3.5 text-aura-muted flex items-center"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          type={resolvedType}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'w-full min-h-12 rounded-xl border bg-white px-3.5 py-2.5 text-base text-aura-ink placeholder:text-aura-subtle transition-colors',
            'border-aura-border-strong hover:border-aura-deep focus-visible:border-aura-deep',
            'disabled:bg-aura-mint-100 disabled:text-aura-muted disabled:cursor-not-allowed',
            error && 'border-aura-danger focus-visible:border-aura-danger',
            Boolean(leftIcon) && 'ps-10',
            isPassword && 'pe-12',
            className
          )}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute end-1.5 flex h-10 w-10 items-center justify-center rounded-lg text-aura-muted hover:bg-aura-mint-100 hover:text-aura-heading cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {helperText && !error && (
        <p id={helperId} className="text-xs text-aura-muted leading-normal">
          {helperText}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-aura-danger"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
