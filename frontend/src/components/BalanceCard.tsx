import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { formatIDR } from '../lib/format';
import { Skeleton } from './Feedback';

const HIDE_KEY = 'finnote.hideBalance';

export function BalanceCard({ balance }: { balance: number | undefined }) {
  const [hidden, setHidden] = useState(() => localStorage.getItem(HIDE_KEY) === '1');
  const toggle = () => {
    setHidden((h) => {
      localStorage.setItem(HIDE_KEY, h ? '0' : '1');
      return !h;
    });
  };

  return (
    <section
      aria-label="Saldo saat ini"
      className="rounded-card border border-lavender-medium/70 bg-linear-to-br from-lavender-soft to-lavender-medium/85 px-5 pb-5 pt-3 shadow-soft sm:px-6 sm:pb-6"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-label text-ink-2">Saldo saat ini</p>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={hidden}
          aria-label={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
          className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-control text-ink-2 transition-[background-color,scale] duration-150 hover:bg-white/50 motion-safe:active:scale-95"
        >
          {hidden ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
        </button>
      </div>
      <div className="mt-1 min-h-10">
        {balance === undefined ? (
          <Skeleton className="h-9 w-48 max-w-full bg-white/50" />
        ) : (
          <p className={`animate-balance tabular wrap-anywhere text-balance-amount ${!hidden && balance < 0 ? 'text-expense-text' : 'text-ink'}`}>
            {hidden ? 'Rp•••••••' : formatIDR(balance)}
          </p>
        )}
      </div>
    </section>
  );
}

interface SummaryCardProps {
  type: 'income' | 'expense';
  amount: number | undefined;
  hint?: string;
}

export function SummaryCard({ type, amount, hint }: SummaryCardProps) {
  const income = type === 'income';
  const Icon = income ? ArrowDownLeft : ArrowUpRight;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-card border border-line bg-surface p-3.5 sm:p-4">
      <span
        aria-hidden
        className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full ${income ? 'bg-income-soft text-income' : 'bg-expense-soft text-expense'}`}
      >
        <Icon size={18} strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-[1_1_6.5rem]">
        <p className="text-caption text-ink-2">{income ? 'Pemasukan' : 'Pengeluaran'}{hint ? ` · ${hint}` : ''}</p>
        {amount === undefined ? (
          <Skeleton className="mt-1 h-4 w-20" />
        ) : (
          <p className={`tabular text-amount ${income ? 'text-income-text' : 'text-expense-text'}`} style={{ overflowWrap: 'anywhere' }}>
            {formatIDR(amount)}
          </p>
        )}
      </div>
    </div>
  );
}
