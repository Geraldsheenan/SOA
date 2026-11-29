// Anggota 3 — Riwayat transaksi
import { CalendarDays, Plus, ReceiptText, Search, SearchX, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button, IconButton } from '../../components/Button';
import { EmptyState, ErrorState, RowsSkeleton } from '../../components/Feedback';
import { PageHeader } from '../../components/PageHeader';
import { PeriodPicker } from '../../components/PeriodPicker';
import { SegmentedControl } from '../../components/SegmentedControl';
import { TransactionRow } from '../../components/TransactionRow';
import { api } from '../../lib/api';
import { useAppState } from '../../lib/appState';
import { currentMonth, dayLabel, monthEnd } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';
import type { Transaction, TxType } from '../../lib/types';

type Filter = 'all' | TxType;
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'income', label: 'Pemasukan' },
  { value: 'expense', label: 'Pengeluaran' },
];
const PAGE_SIZE = 30;

export function TransactionsPage() {
  const { dataVersion, openAdd, openDetail } = useAppState();
  const [filter, setFilter] = useState<Filter>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [month, setMonth] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(search.trim()), 300);
    return () => window.clearTimeout(t);
  }, [search]);

  // Kembali ke halaman pertama saat filter berubah
  useEffect(() => { setLimit(PAGE_SIZE); }, [filter, debounced, month]);

  const range = month ? { start: `${month}-01`, end: monthEnd(month) } : {};
  const list = useAsync(
    () => api.transactions({ type: filter, search: debounced, limit, ...range }),
    [filter, debounced, month, limit, dataVersion],
  );

  const groups = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const tx of list.data?.data ?? []) {
      const g = map.get(tx.date) ?? [];
      g.push(tx);
      map.set(tx.date, g);
    }
    return [...map.entries()];
  }, [list.data]);

  const filtering = filter !== 'all' || !!debounced || !!month;
  const total = list.data?.meta.total ?? 0;
  const shown = list.data?.data.length ?? 0;
  const firstLoad = list.loading && !list.data;

  return (
    <div className="mx-auto max-w-[720px]">
      <PageHeader
        title="Transaksi"
        action={
          <div className="flex gap-1">
            <IconButton
              icon={CalendarDays}
              label={month ? 'Hapus filter tanggal' : 'Filter tanggal'}
              aria-pressed={!!month}
              onClick={() => setMonth((m) => (m ? null : currentMonth()))}
              className={month ? 'bg-lavender-soft text-primary' : ''}
            />
            <IconButton
              icon={searchOpen ? X : Search}
              label={searchOpen ? 'Tutup pencarian' : 'Cari transaksi'}
              onClick={() => { setSearchOpen((o) => !o); setSearch(''); }}
            />
          </div>
        }
      />

      <div className="mb-6 flex flex-col gap-3">
        {searchOpen && (
          <div className="relative animate-fade">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-2" aria-hidden />
            <label htmlFor="tx-search" className="sr-only">Cari transaksi</label>
            <input
              id="tx-search"
              type="search"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari catatan atau kategori"
              className="min-h-[52px] w-full rounded-control border border-line bg-surface pl-11 pr-4 text-body outline-none placeholder:text-muted focus:border-primary focus:ring-4 focus:ring-lavender-soft"
            />
          </div>
        )}
        {month && <PeriodPicker month={month} onChange={setMonth} label="Tanggal" />}
        <SegmentedControl label="Filter jenis transaksi" options={FILTERS} value={filter} onChange={setFilter} />
      </div>

      {firstLoad ? (
        <RowsSkeleton rows={6} />
      ) : list.error ? (
        <ErrorState message={list.error.message} onRetry={list.reload} />
      ) : shown === 0 ? (
        filtering ? (
          <EmptyState icon={SearchX} title="Tidak ada hasil" description="Coba ubah kata kunci atau filter yang dipilih." />
        ) : (
          <EmptyState
            icon={ReceiptText}
            title="Belum ada transaksi"
            description="Catat pemasukan atau pengeluaran pertamamu."
            action={<Button icon={Plus} size="sm" onClick={openAdd}>Tambah transaksi</Button>}
          />
        )
      ) : (
        <div className="flex flex-col gap-6" aria-busy={list.loading}>
          {groups.map(([date, items]) => (
            <section key={date} aria-label={dayLabel(date)}>
              <h2 className="mb-1 text-caption text-ink-2">{dayLabel(date)}</h2>
              <ul className="flex flex-col">
                {items.map((tx) => <TransactionRow key={tx.id} tx={tx} onSelect={openDetail} showDate={false} />)}
              </ul>
            </section>
          ))}
          {shown < total && (
            <Button variant="secondary" block loading={list.loading} onClick={() => setLimit((l) => l + PAGE_SIZE)}>
              Muat lebih banyak
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
