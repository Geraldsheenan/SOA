import { Check, Settings2 } from 'lucide-react';
import { Link } from '../lib/router';
import type { Category } from '../lib/types';
import { CategoryIcon } from './CategoryIcon';
import { Skeleton } from './Feedback';

interface CategoryPickerProps {
  categories: Category[] | undefined;
  value: number | null;
  onChange: (id: number) => void;
  error?: string;
  onManage?: () => void;
}

/** Pilih kategori yang ada (sudah difilter per jenis). Tautan ke Kelola kategori. */
export function CategoryPicker({ categories, value, onChange, error, onManage }: CategoryPickerProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <legend className="text-label text-ink">Kategori</legend>
        <Link
          to="/categories"
          onClick={onManage}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-caption text-primary hover:bg-lavender-soft"
        >
          <Settings2 size={16} aria-hidden /> Kelola kategori
        </Link>
      </div>

      {!categories ? (
        <div className="grid grid-cols-3 gap-2 min-[380px]:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-[84px] rounded-control" />)}
        </div>
      ) : categories.length === 0 ? (
        <p className="rounded-control bg-bg px-4 py-3 text-body text-ink-2">Belum ada kategori untuk jenis ini.</p>
      ) : (
        <div role="radiogroup" aria-label="Kategori" className="grid grid-cols-3 gap-2 min-[380px]:grid-cols-4">
          {categories.map((c) => {
            const selected = c.id === value;
            return (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(c.id)}
                className={`relative flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-control border px-1.5 py-2 text-center transition-colors duration-150 ${selected ? 'border-primary bg-lavender-soft' : 'border-line bg-surface hover:bg-bg'}`}
              >
                <CategoryIcon icon={c.icon} color={c.color} />
                <span className="line-clamp-2 text-caption leading-4 text-ink">{c.name}</span>
                {selected && (
                  <span className="absolute right-1.5 top-1.5 inline-flex size-[18px] items-center justify-center rounded-full bg-primary text-white" aria-hidden>
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
      <p className="min-h-[18px] text-caption text-expense-text" aria-live="polite">{error ?? ''}</p>
    </fieldset>
  );
}
