// Anggota 2 — Dashboard
import { Plus, ReceiptText } from 'lucide-react';
import { BalanceCard, SummaryCard } from '../../components/BalanceCard';
import { Button } from '../../components/Button';
import { EmptyState, ErrorState, RowsSkeleton } from '../../components/Feedback';
import { SectionHeader } from '../../components/PageHeader';
import { TransactionRow } from '../../components/TransactionRow';
import { api } from '../../lib/api';
import { useAppState } from '../../lib/appState';
import { useAuth } from '../../lib/auth';
import { currentMonth, firstName, formatMonth, greeting } from '../../lib/format';
import { Link } from '../../lib/router';
import { useAsync } from '../../lib/useAsync';

export function DashboardPage() {
  const { user } = useAuth();
  const { dataVersion, openAdd, openDetail } = useAppState();
  const month = currentMonth();

  const summary = useAsync(() => api.dashboardSummary(month), [month, dataVersion]);
  const recent = useAsync(() => api.dashboardRecent(5), [dataVersion]);

  return (
    <div className="mx-auto max-w-[720px] lg:max-w-none">
      <header className="mb-6">
        <h1 className="text-screen text-ink">{greeting()}, {user ? firstName(user.name) : ''}</h1>
        <p className="mt-0.5 text-body text-ink-2">Begini kondisi keuanganmu saat ini.</p>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <div className="flex flex-col gap-3">
          {summary.error ? (
            <div className="rounded-card bg-surface shadow-soft">
              <ErrorState message={summary.error.message} onRetry={summary.reload} />
            </div>
          ) : (
            <>
              <BalanceCard balance={summary.data?.balance} />
              <p className="mt-3 text-caption text-ink-2">Bulan ini · {formatMonth(month)}</p>
              {/* Bertumpuk di layar sangat sempit agar nominal tidak terpotong */}
              <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
                <SummaryCard type="income" amount={summary.data?.income} />
                <SummaryCard type="expense" amount={summary.data?.expense} />
              </div>
            </>
          )}
        </div>

        <section aria-label="Transaksi terbaru" className="lg:rounded-card lg:bg-surface lg:p-6 lg:shadow-soft">
          <SectionHeader
            title="Transaksi terbaru"
            action={
              recent.data && recent.data.length > 0 ? (
                <Link to="/transactions" className="inline-flex min-h-11 items-center rounded-full px-3 text-label text-primary hover:bg-lavender-soft">
                  Lihat semua
                </Link>
              ) : undefined
            }
          />
          {recent.loading && !recent.data ? (
            <RowsSkeleton rows={4} />
          ) : recent.error ? (
            <ErrorState message={recent.error.message} onRetry={recent.reload} />
          ) : recent.data?.length === 0 ? (
            <EmptyState
              icon={ReceiptText}
              title="Belum ada transaksi"
              description="Catatan pemasukan dan pengeluaranmu akan muncul di sini."
              action={<Button icon={Plus} size="sm" onClick={openAdd}>Tambah transaksi</Button>}
            />
          ) : (
            <ul className="flex flex-col">
              {recent.data?.map((tx) => <TransactionRow key={tx.id} tx={tx} onSelect={openDetail} />)}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
