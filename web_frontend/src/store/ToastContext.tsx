import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '../utils/cn';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  /** Duration in ms. Set to 0 for persistent toast until dismissed. Defaults to 5000. */
  duration?: number;
}

interface ToastItem extends Required<Pick<ToastInput, 'title' | 'variant' | 'duration'>> {
  id: string;
  description?: string;
}

export interface ToastContextValue {
  notify: (toast: ToastInput) => void;
  dismiss: (id: string) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

const variantMeta: Record<
  ToastVariant,
  { icon: typeof CheckCircle2; accent: string; iconColor: string }
> = {
  success: {
    icon: CheckCircle2,
    accent: 'border-s-4 border-s-aura-primary',
    iconColor: 'text-aura-deep',
  },
  error: {
    icon: AlertCircle,
    accent: 'border-s-4 border-s-aura-danger',
    iconColor: 'text-aura-danger',
  },
  warning: {
    icon: AlertTriangle,
    accent: 'border-s-4 border-s-aura-tip-accent',
    iconColor: 'text-aura-tip-accent',
  },
  info: {
    icon: Info,
    accent: 'border-s-4 border-s-aura-info-ink',
    iconColor: 'text-aura-info-ink',
  },
};

function ToastRow({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: string) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const meta = variantMeta[item.variant];
  const Icon = meta.icon;

  useEffect(() => {
    if (item.duration <= 0) return;

    let remaining = item.duration;
    let start = Date.now();
    let timerId: number | undefined;

    const schedule = () => {
      start = Date.now();
      timerId = window.setTimeout(() => {
        if (!pausedRef.current) {
          onDismiss(item.id);
        }
      }, remaining);
    };

    const el = rowRef.current;
    const handleFocusIn = () => {
      pausedRef.current = true;
      remaining -= Date.now() - start;
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
    const handleFocusOut = () => {
      pausedRef.current = false;
      if (remaining > 0) schedule();
      else onDismiss(item.id);
    };

    schedule();
    el?.addEventListener('focusin', handleFocusIn);
    el?.addEventListener('focusout', handleFocusOut);

    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      el?.removeEventListener('focusin', handleFocusIn);
      el?.removeEventListener('focusout', handleFocusOut);
    };
  }, [item.duration, item.id, onDismiss]);

  return (
    <div
      ref={rowRef}
      className={cn(
        'aura-toast pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-aura-border bg-white p-4 shadow-[var(--shadow-overlay)]',
        meta.accent
      )}
    >
      <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', meta.iconColor)} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-aura-ink break-words">{item.title}</p>
        {item.description && (
          <p className="mt-0.5 text-xs text-aura-muted leading-relaxed break-words">
            {item.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label={`Dismiss notification: ${item.title}`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-aura-muted hover:bg-aura-mint-100 hover:text-aura-heading cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [announcement, setAnnouncement] = useState('');
  const stackRef = useRef<HTMLDivElement>(null);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(({ title, description, variant = 'info', duration = 5000 }: ToastInput) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const nextItem: ToastItem = { id, title, description, variant, duration };
    const message = description ? `${title}. ${description}` : title;

    setToasts((prev) => [...prev.slice(-3), nextItem]);

    // Use native ariaNotify() when available; fall back to hidden live region
    const doc = document as Document & { ariaNotify?: (text: string) => void };
    if (typeof doc.ariaNotify === 'function') {
      doc.ariaNotify(message);
    } else {
      setAnnouncement('');
      window.requestAnimationFrame(() => setAnnouncement(message));
    }
  }, []);

  // Show/hide popover layer if supported so toasts float cleanly in top layer
  useEffect(() => {
    const el = stackRef.current as (HTMLDivElement & { showPopover?: () => void; hidePopover?: () => void }) | null;
    if (!el || typeof el.showPopover !== 'function') return;

    if (toasts.length > 0 && !el.matches(':popover-open')) {
      el.showPopover();
    } else if (toasts.length === 0 && el.matches(':popover-open')) {
      el.hidePopover?.();
    }
  }, [toasts.length]);

  return (
    <ToastContext.Provider value={{ notify, dismiss }}>
      {children}

      {/* Live region fallback for screen readers */}
      <p className="visually-hidden">Notifications</p>
      <div aria-live="polite" className="visually-hidden">
        {announcement}
      </div>

      {/* Consistent toast stack region */}
      <div
        ref={stackRef}
        role="region"
        aria-label="Notifications"
        popover="manual"
        className="pointer-events-none fixed inset-x-4 bottom-4 sm:inset-x-auto sm:end-5 sm:bottom-5 z-50 m-0 flex flex-col gap-2.5 border-0 bg-transparent p-0 overflow-visible"
      >
        {toasts.map((item) => (
          <ToastRow key={item.id} item={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
