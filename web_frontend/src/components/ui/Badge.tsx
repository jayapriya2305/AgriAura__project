import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  success: 'bg-aura-mint-200 text-aura-deep border border-[#b9e6c4]',
  warning: 'bg-aura-warn-bg text-aura-warn-ink border border-[#f5d09b]',
  danger: 'bg-aura-danger-bg text-aura-danger border border-[#f2b8b5]',
  info: 'bg-aura-info-bg text-aura-info-ink border border-[#b2e4f5]',
  neutral: 'bg-gray-100 text-gray-700 border border-gray-200',
};

export function Badge({ variant = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
