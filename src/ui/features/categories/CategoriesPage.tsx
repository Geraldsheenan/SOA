// Anggota 4 — Kelola kategori
import { Plus, Tags } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '../../components/Button';
import { CategoryRow } from '../../components/CategoryRow';
import { EmptyState, ErrorState, RowsSkeleton } from '../../components/Feedback';
import { PageHeader } from '../../components/PageHeader';
import { SegmentedControl } from '../../components/SegmentedControl';
import { api } from '../../lib/api';
import { useAppState } from '../../lib/appState';
import { useRouter } from '../../lib/router';
import { useAsync } from '../../lib/useAsync';
import type { Category, TxType } from '../../lib/types';
import { CategoryFormSheet } from './CategoryFormSheet';

const TABS: { value: TxType; label: string }[] = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

export function CategoriesPage() {
  const { back } = useRouter();
  const { dataVersion } = useAppState();
  const [tab, setTab] = useState<TxType>('expense');
  const [editing, setEditing] = useState<Category | 'new' | null>(null);

  const cats = useAsync(() => api.categories(), [dataVersion]);
  const visible = useMemo(() => cats.data?.filter((c) => c.type === tab) ?? [], [cats.data, tab]);

  return (
    <div className="mx-auto max-w-[720px]">
      <PageHeader
        title="Kategori"
        onBack={() => back('/profile')}
        action={<Button size="sm" variant="secondary" icon={Plus} onClick={() => setEditing('new')}>Tambah kategori</Button>}
      />

      <SegmentedControl label="Jenis kategori" options={TABS} value={tab} onChange={setTab} className="mb-5" />

      {cats.loading && !cats.data ? (
        <RowsSkeleton rows={6} />
      ) : cats.error ? (
        <ErrorState message={cats.error.message} onRetry={cats.reload} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="Belum ada kategori"
          description={`Tambahkan kategori ${tab === 'expense' ? 'pengeluaran' : 'pemasukan'} pertamamu.`}
        />
      ) : (
        <ul className="flex flex-col">
          {visible.map((c) => <CategoryRow key={c.id} category={c} onSelect={setEditing} />)}
        </ul>
      )}

      <CategoryFormSheet
        open={editing !== null}
        editing={editing === 'new' ? undefined : editing ?? undefined}
        defaultType={tab}
        allCategories={cats.data ?? []}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}
