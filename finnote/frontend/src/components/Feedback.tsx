import { CircleAlert, RefreshCw, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAppState } from '../lib/appState';
import { Button } from './Button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <span className="mb-4 inline-flex size-14 items-center justify-center rounded-full bg-lavender-soft text-primary">
        <Icon size={24} strokeWidth={1.85} aria-hidden />
      </span>
      <p className="text-label text-ink">{title}</p>
      {description && <p className="mt-1 max-w-[280px] text-body text-ink-2">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-10 text-center">
      <span className="mb-4 inline-flex size-14 items-center justify-center rounded-full bg-expense-soft text-expense-text">
        <CircleAlert size={24} strokeWidth={1.85} aria-hidden />
      </span>
      <p className="text-label text-ink">Data gagal dimuat</p>
      <p className="mt-1 max-w-[280px] text-body text-ink-2">{message ?? 'Terjadi kesalahan. Coba lagi.'}</p>
      <Button variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry} className="mt-5">Coba lagi</Button>
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <span aria-hidden className={`skeleton block rounded-xl ${className}`} />;
}

export function RowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Memuat" className="flex flex-col gap-4 py-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-11 rounded-full" />
          <div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-2/5" /><Skeleton className="h-3 w-1/4" /></div>
          <Skeleton className="h-3.5 w-20" />
        </div>
      ))}
    </div>
  );
}

/** Toast di atas navigasi bawah; role=status agar dibacakan pembaca layar. */
export function Toaster() {
  const { toasts } = useAppState();
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 z-[70] flex flex-col items-center gap-2 px-5 bottom-[calc(96px+env(safe-area-inset-bottom,0px))] lg:bottom-8"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`animate-toast pointer-events-auto max-w-[360px] rounded-control px-4 py-3 text-label shadow-lift ${t.tone === 'error' ? 'bg-expense-text text-white' : 'bg-ink text-white'}`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
