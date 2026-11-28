import { ChevronLeft, ChevronRight } from 'lucide-react';
import { currentMonth, formatMonth, shiftMonth } from '../lib/format';
import { IconButton } from './Button';

interface PeriodPickerProps {
  month: string; // YYYY-MM
  onChange: (m: string) => void;
  label?: string;
}

/** Filter periode per bulan dengan label yang jelas. Bulan ke depan dinonaktifkan. */
export function PeriodPicker({ month, onChange, label = 'Periode' }: PeriodPickerProps) {
  const isCurrent = month >= currentMonth();
  return (
    <div className="flex items-center justify-between gap-2 rounded-control bg-surface px-1.5 py-1 shadow-soft" role="group" aria-label={label}>
      <IconButton icon={ChevronLeft} label="Bulan sebelumnya" onClick={() => onChange(shiftMonth(month, -1))} />
      <div className="text-center" aria-live="polite">
        <p className="text-caption text-ink-2">{label}{isCurrent ? ' · Bulan ini' : ''}</p>
        <p className="text-label text-ink">{formatMonth(month)}</p>
      </div>
      <IconButton
        icon={ChevronRight}
        label="Bulan berikutnya"
        onClick={() => onChange(shiftMonth(month, 1))}
        disabled={isCurrent}
        className="disabled:opacity-30"
      />
    </div>
  );
}
