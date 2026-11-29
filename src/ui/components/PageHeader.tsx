import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconButton } from './Button';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, onBack, action }: PageHeaderProps) {
  return (
    <header className="mb-6 flex items-center gap-2">
      {onBack && <IconButton icon={ArrowLeft} label="Kembali" onClick={onBack} className="-ml-2.5" />}
      <div className="min-w-0 flex-1">
        <h1 className="text-screen text-ink">{title}</h1>
        {subtitle && <p className="mt-0.5 text-body text-ink-2">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex min-h-11 items-center justify-between gap-3">
      <h2 className="text-section text-ink">{title}</h2>
      {action}
    </div>
  );
}
