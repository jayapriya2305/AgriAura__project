import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type CardVariant = 'default' | 'mint' | 'tip' | 'info' | 'outline';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  interactive?: boolean;
}

const variantClasses: Record<CardVariant, string> = {
  default: 'bg-white border border-aura-border shadow-[var(--shadow-card)]',
  mint: 'bg-aura-mint-100 border border-aura-border',
  tip: 'bg-aura-tip-bg border border-[#f2dc88]',
  info: 'bg-aura-info-bg border border-[#b2e4f5] text-aura-info-ink',
  outline: 'bg-white border border-dashed border-aura-border-strong',
};

export function Card({
  variant = 'default',
  interactive = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl',
        variantClasses[variant],
        interactive &&
          'transition-colors hover:border-aura-primary hover:bg-aura-mint-100/50 cursor-pointer',
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-5 pt-5 pb-3 flex flex-col gap-1', className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('text-base sm:text-lg font-semibold text-aura-ink leading-snug', className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-aura-muted leading-relaxed', className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-5 pb-5', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'px-5 py-3.5 border-t border-aura-border flex items-center justify-end gap-2.5',
        className
      )}
      {...props}
    />
  );
}
