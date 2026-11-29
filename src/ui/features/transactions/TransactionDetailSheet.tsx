// Anggota 3 — Detail transaksi: edit & hapus
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { CategoryIcon } from '../../components/CategoryIcon';
import { BottomSheet, Dialog } from '../../components/Sheet';
import { api } from '../../lib/api';
import { useAppState } from '../../lib/appState';
import { formatLongDate, formatSigned } from '../../lib/format';
import type { Transaction } from '../../lib/types';

interface Props {
  tx: Transaction | undefined;
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
}

export function TransactionDetailSheet({ tx, onClose, onEdit }: Props) {
  const { invalidate, toast } = useAppState();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    if (!tx) return;
    setDeleting(true);
    try {
      await api.deleteTransaction(tx.id);
      invalidate();
      toast('Transaksi dihapus');
      setConfirming(false);
      onClose();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal menghapus transaksi', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const income = tx?.type === 'income';

  return (
    <>
      <BottomSheet
        open={!!tx}
        onClose={onClose}
        title="Detail transaksi"
        footer={tx && (
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
            <Button variant="secondary" icon={Pencil} onClick={() => onEdit(tx)} className="min-[420px]:order-2">Edit transaksi</Button>
            <Button variant="destructive" icon={Trash2} onClick={() => setConfirming(true)}>Hapus transaksi</Button>
          </div>
        )}
      >
        {tx && (
          <div className="pb-4">
            <div className="flex flex-col items-center py-4 text-center">
              <CategoryIcon icon={tx.category.icon} color={tx.category.color} size="lg" />
              <p className="mt-3 text-caption text-ink-2">{income ? 'Pemasukan' : 'Pengeluaran'}</p>
              <p className={`tabular text-balance-amount ${income ? 'text-income-text' : 'text-expense-text'}`}>
                {formatSigned(tx.amount, tx.type)}
              </p>
            </div>
            <dl className="divide-y divide-line/70 rounded-card bg-bg px-4">
              <Detail term="Kategori" value={tx.category.name} />
              <Detail term="Tanggal" value={formatLongDate(tx.date)} />
              <Detail term="Catatan" value={tx.description || '—'} />
            </dl>
          </div>
        )}
      </BottomSheet>

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Hapus transaksi?"
        description="Transaksi ini akan dihapus permanen dan saldo serta laporan akan diperbarui."
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>Batal</Button>
            <Button variant="destructive" size="sm" loading={deleting} onClick={remove}>Hapus</Button>
          </>
        }
      />
    </>
  );
}

function Detail({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <dt className="text-body text-ink-2">{term}</dt>
      <dd className="text-right text-label text-ink" style={{ overflowWrap: 'anywhere' }}>{value}</dd>
    </div>
  );
}
