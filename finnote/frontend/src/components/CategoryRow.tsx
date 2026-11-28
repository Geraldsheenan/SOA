import { ChevronRight } from 'lucide-react';
import type { Category } from '../lib/types';
import { CategoryIcon } from './CategoryIcon';

export function CategoryRow({ category, onSelect }: { category: Category; onSelect: (c: Category) => void }) {
  const count = category.transaction_count;
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(category)}
        className="-mx-3 flex w-[calc(100%+24px)] items-center gap-3 rounded-[18px] px-3 py-2.5 text-left transition-colors duration-150 hover:bg-lavender-soft/60 active:bg-lavender-soft"
      >
        <CategoryIcon icon={category.icon} color={category.color} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-label text-ink">{category.name}</span>
          <span className="block text-caption text-ink-2">{count > 0 ? `${count} transaksi` : 'Belum dipakai'}</span>
        </span>
        <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
      </button>
    </li>
  );
}
