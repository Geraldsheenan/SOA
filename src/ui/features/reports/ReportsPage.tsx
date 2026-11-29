// Anggota 5 — Laporan & analitik
import { ChartPie, Download } from 'lucide-react';
import { useState } from 'react';
import { SummaryCard } from '../../components/BalanceCard';
import { Button } from '../../components/Button';
import { CategoryIcon } from '../../components/CategoryIcon';
import { DonutChart } from '../../components/DonutChart';
import { EmptyState, ErrorState, Skeleton } from '../../components/Feedback';
import { PageHeader, SectionHeader } from '../../components/PageHeader';
import { PeriodPicker } from '../../components/PeriodPicker';
import { SegmentedControl } from '../../components/SegmentedControl';
import { TrendChart } from '../../components/TrendChart';
import { api } from '../../lib/api';
import { useAppState } from '../../lib/appState';
import { currentMonth, formatIDR, formatMonth } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';

type View = 'categories' | 'trend';
const VIEWS: { value: View; label: string }[] = [
  { value: 'categories', label: 'Per kategori' },
  { value: 'trend', label: 'Tren bulanan' },
];

export function ReportsPage() {
  const { dataVersion, toast } = useAppState();
  const [month, setMonth] = useState(currentMonth());
  const [view, setView] = useState<View>('categories');
  const [exporting, setExporting] = useState(false);

  const summary = useAsync(() => api.reportSummary({ month }), [month, dataVersion]);
  const breakdown = useAsync(() => api.reportCategories({ month, type: 'expense' }), [month, dataVersion]);

  const exportCsv = async () => {
    setExporting(true);
    try {
      const blob = await api.exportCsv({ month });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `finnote-laporan-${month}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Laporan CSV diunduh');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal mengunduh laporan', 'error');
    } finally {
      setExporting(false);
    }
  };

  const net = summary.data?.net;

  return (
    <div className="mx-auto max-w-[720px]">
      <PageHeader title="Laporan" />

      <div className="flex flex-col gap-3">
        <PeriodPicker month={month} onChange={setMonth} />

        {summary.error ? (
          <ErrorState message={summary.error.message} onRetry={summary.reload} />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
              <SummaryCard type="income" amount={summary.data?.income} />
              <SummaryCard type="expense" amount={summary.data?.expense} />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-control bg-lavender-soft/70 px-4 py-3">
              <span className="text-body text-ink-2">Selisih periode ini</span>
              {net === undefined ? (
                <Skeleton className="h-4 w-24" />
              ) : (
                <span className={`tabular text-amount ${net < 0 ? 'text-expense-text' : 'text-ink'}`}>
                  {net < 0 ? '−' : net > 0 ? '+' : ''}{formatIDR(Math.abs(net))}
                </span>
              )}
            </div>
          </>
        )}
      </div>

      <SegmentedControl label="Tampilan laporan" options={VIEWS} value={view} onChange={setView} className="mb-5 mt-8" />

      {view === 'categories' ? (
        <section aria-label="Pengeluaran per kategori" className="rounded-card bg-surface p-5 shadow-soft">
          <SectionHeader title="Pengeluaran per kategori" />
          {breakdown.loading && !breakdown.data ? (
            <div className="flex flex-col items-center gap-6 py-2">
              <Skeleton className="size-[200px] rounded-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          ) : breakdown.error ? (
            <ErrorState message={breakdown.error.message} onRetry={breakdown.reload} />
          ) : !breakdown.data || breakdown.data.total === 0 ? (
            <EmptyState
              icon={ChartPie}
              title="Belum ada pengeluaran"
              description={`Tidak ada pengeluaran tercatat pada ${formatMonth(month)}.`}
            />
          ) : (
            <>
              <DonutChart
                total={breakdown.data.total}
                centerLabel="Total pengeluaran"
                segments={breakdown.data.items.map((i) => ({ label: i.category.name, value: i.amount, color: i.category.color }))}
              />
              <ul className="mt-6 flex flex-col">
                {breakdown.data.items.map((i) => (
                  <li key={i.category.id} className="flex items-center gap-3 border-t border-line/70 py-3 first:border-t-0">
                    <CategoryIcon icon={i.category.icon} color={i.category.color} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="truncate text-label text-ink">{i.category.name}</span>
                        <span className="tabular shrink-0 text-amount text-ink">{formatIDR(i.amount)}</span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-3">
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-lavender-soft" aria-hidden>
                          <span className="block h-full rounded-full" style={{ width: `${i.percentage}%`, backgroundColor: i.category.color }} />
                        </span>
                        <span className="tabular w-12 shrink-0 text-right text-caption text-ink-2">
                          {i.percentage.toLocaleString('id-ID')}%
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      ) : (
        <section aria-label="Tren bulanan" className="rounded-card bg-surface p-5 shadow-soft">
          <SectionHeader title="Pemasukan vs pengeluaran" />
          <p className="-mt-2 mb-4 text-caption text-ink-2">6 bulan terakhir hingga {formatMonth(month)}</p>
          {summary.data ? <TrendChart data={summary.data.trend} /> : <Skeleton className="h-[180px] w-full" />}
        </section>
      )}

      <Button variant="secondary" block icon={Download} loading={exporting} onClick={exportCsv} className="mt-6">
        Unduh CSV
      </Button>
      <p className="mt-2 text-center text-caption text-ink-2">Berisi semua transaksi pada {formatMonth(month)}.</p>
    </div>
  );
}
