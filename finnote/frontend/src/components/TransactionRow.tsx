import { formatDate, formatSigned } from '../lib/format';
import type { Transaction } from '../lib/types';
import { CategoryIcon } from './CategoryIcon';

interface TransactionRowProps {
  tx: Transaction;
  onSelect: (tx: Transaction) => void;
  showDate?: boolean;
}

export function TransactionRow({ tx, onSelect, showDate = true }: TransactionRowProps) {
  const title = tx.description || tx.category.name;
  const meta = [tx.description ? tx.category.name : null, showDate ? formatDate(tx.date) : null].filter(Boolean).join(' · ');
  const isIncome = tx.type === 'income';

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(tx)}
        className="-mx-3 flex w-[calc(100%+24px)] items-center gap-3 rounded-[18px] px-3 py-2.5 text-left transition-colors duration-150 hover:bg-lavender-soft/60 active:bg-lavender-soft"
      >
        <CategoryIcon icon={tx.category.icon} color={tx.category.color} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-label text-ink">{title}</span>
          {meta && <span className="block truncate text-caption text-ink-2">{meta}</span>}
        </span>
        <span className={`tabular shrink-0 text-amount ${isIncome ? 'text-income-text' : 'text-expense-text'}`}>
          <span className="sr-only">{isIncome ? 'Pemasukan ' : 'Pengeluaran '}</span>
          {formatSigned(tx.amount, tx.type)}
        </span>
      </button>
    </li>
  );
}
