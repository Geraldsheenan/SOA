// Anggota 3 — Tambah / edit transaksi (satu form untuk keduanya)
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { CategoryPicker } from '../../components/CategoryPicker';
import { AmountField, TextArea, TextField } from '../../components/Field';
import { SegmentedControl } from '../../components/SegmentedControl';
import { BottomSheet } from '../../components/Sheet';
import { ApiError, api } from '../../lib/api';
import { useAppState } from '../../lib/appState';
import { today } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';
import type { Transaction, TxType } from '../../lib/types';

const TYPE_OPTIONS: { value: TxType; label: string }[] = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

interface Props {
  open: boolean;
  editing?: Transaction;
  onClose: () => void;
}

export function TransactionFormSheet({ open, editing, onClose }: Props) {
  const { invalidate, toast, dataVersion } = useAppState();
  const [type, setType] = useState<TxType>('expense');
  const [amount, setAmount] = useState(0);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [date, setDate] = useState(today());
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  // Isi ulang form setiap kali sheet dibuka
  useEffect(() => {
    if (!open) return;
    setType(editing?.type ?? 'expense');
    setAmount(editing?.amount ?? 0);
    setCategoryId(editing?.category.id ?? null);
    setDate(editing?.date ?? today());
    setNote(editing?.description ?? '');
    setErrors({});
  }, [open, editing]);

  const cats = useAsync(() => (open ? api.categories() : Promise.resolve(undefined)), [open, dataVersion]);
  const filtered = useMemo(() => cats.data?.filter((c) => c.type === type), [cats.data, type]);

  const changeType = (t: TxType) => {
    setType(t);
    if (cats.data?.find((c) => c.id === categoryId)?.type !== t) setCategoryId(null);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (amount <= 0) e.amount = 'Masukkan nominal lebih dari Rp0.';
    if (!categoryId) e.category_id = 'Pilih kategori.';
    if (!date) e.date = 'Pilih tanggal.';
    return e;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (saving) return; // cegah kirim ganda
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      const body = { type, amount, category_id: categoryId!, date, description: note.trim() };
      if (editing) await api.updateTransaction(editing.id, body);
      else await api.createTransaction(body);
      invalidate();
      toast(editing ? 'Transaksi diperbarui' : 'Transaksi disimpan');
      onClose();
    } catch (err) {
      // Data yang sudah diisi tetap dipertahankan
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast(err instanceof Error ? err.message : 'Gagal menyimpan transaksi', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={editing ? 'Edit transaksi' : 'Tambah transaksi'}
      footer={
        <Button type="submit" form="tx-form" block loading={saving}>
          {saving ? 'Menyimpan…' : 'Simpan transaksi'}
        </Button>
      }
    >
      <form id="tx-form" onSubmit={submit} noValidate className="flex flex-col gap-3 pt-1">
        <SegmentedControl label="Jenis transaksi" options={TYPE_OPTIONS} value={type} onChange={changeType} />
        <div className="mt-2">
          <AmountField
            label={type === 'income' ? 'Jumlah pemasukan' : 'Jumlah pengeluaran'}
            value={amount}
            onChange={(n) => { setAmount(n); if (errors.amount) setErrors((x) => ({ ...x, amount: '' })); }}
            error={errors.amount || undefined}
            tone={type}
            autoFocus={!editing}
          />
        </div>
        <CategoryPicker
          categories={filtered}
          value={categoryId}
          onChange={(id) => { setCategoryId(id); setErrors((x) => ({ ...x, category_id: '' })); }}
          error={errors.category_id || undefined}
          onManage={onClose}
        />
        <TextField
          label="Tanggal"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          error={errors.date || undefined}
          required
        />
        <TextArea
          label="Catatan (opsional)"
          placeholder="Contoh: makan siang bersama tim"
          maxLength={255}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          error={errors.description || undefined}
        />
      </form>
    </BottomSheet>
  );
}
