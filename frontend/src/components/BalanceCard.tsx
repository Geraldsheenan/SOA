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
      className="relative overflow-hidden rounded-card bg-linear-to-br from-lavender-soft to-lavender-medium p-6 shadow-soft"
    >
      {/* Kilau kaca halus — satu bentuk abstrak saja */}
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-14 size-44 rounded-full bg-white/45 blur-2xl" />
      <div className="relative flex items-center justify-between">
        <p className="text-label text-ink-2">Saldo saat ini</p>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={hidden}
          aria-label={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-white/50"
        >
          {hidden ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
        </button>
      </div>
      <div className="relative mt-1 min-h-10">
        {balance === undefined ? (
          <Skeleton className="h-9 w-48 bg-white/50" />
        ) : (
          <p className={`tabular text-balance-amount ${balance < 0 ? 'text-expense-text' : 'text-ink'}`} style={{ overflowWrap: 'anywhere' }}>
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
    <div className="flex min-w-0 flex-col gap-3 rounded-card bg-surface p-4 shadow-soft">
      <span
        aria-hidden
        className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full ${income ? 'bg-income-soft text-income' : 'bg-expense-soft text-expense'}`}
      >
        <Icon size={18} strokeWidth={2} />
      </span>
      <div className="min-w-0">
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
