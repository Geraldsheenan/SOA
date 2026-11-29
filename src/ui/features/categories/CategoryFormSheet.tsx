// Anggota 4 — Tambah / edit / hapus kategori
import { Check, Trash2 } from 'lucide-react';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { CategoryIcon } from '../../components/CategoryIcon';
import { TextField } from '../../components/Field';
import { SegmentedControl } from '../../components/SegmentedControl';
import { BottomSheet, Dialog } from '../../components/Sheet';
import { ApiError, api } from '../../lib/api';
import { useAppState } from '../../lib/appState';
import { CATEGORY_COLORS, CATEGORY_ICONS, ICON_NAMES } from '../../lib/categoryIcons';
import type { Category, TxType } from '../../lib/types';

const TYPE_OPTIONS: { value: TxType; label: string }[] = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

interface Props {
  open: boolean;
  editing?: Category;
  defaultType: TxType;
  allCategories: Category[];
  onClose: () => void;
}

export function CategoryFormSheet({ open, editing, defaultType, allCategories, onClose }: Props) {
  const { invalidate, toast } = useAppState();
  const [name, setName] = useState('');
  const [type, setType] = useState<TxType>(defaultType);
  const [icon, setIcon] = useState('ellipsis');
  const [color, setColor] = useState(CATEGORY_COLORS[0].value);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const iconGroupId = useId();
  const colorGroupId = useId();

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? '');
    setType(editing?.type ?? defaultType);
    setIcon(editing?.icon ?? 'ellipsis');
    setColor(editing?.color ?? CATEGORY_COLORS[0].value);
    setErrors({});
  }, [open, editing, defaultType]);

  const used = (editing?.transaction_count ?? 0) > 0;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!name.trim()) { setErrors({ name: 'Nama kategori wajib diisi.' }); return; }
    setSaving(true);
    try {
      const body = { name: name.trim(), type, icon, color };
      if (editing) await api.updateCategory(editing.id, body);
      else await api.createCategory(body);
      invalidate();
      toast(editing ? 'Kategori diperbarui' : 'Kategori ditambahkan');
      onClose();
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast(err instanceof Error ? err.message : 'Gagal menyimpan kategori', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <BottomSheet
        open={open && !deleteOpen}
        onClose={onClose}
        title={editing ? 'Edit kategori' : 'Tambah kategori'}
        footer={
          <div className={editing ? 'grid grid-cols-[auto_1fr] gap-2' : ''}>
            {editing && (
              <Button variant="destructive" icon={Trash2} onClick={() => setDeleteOpen(true)} aria-label="Hapus kategori">
                <span className="max-[359px]:sr-only">Hapus</span>
              </Button>
            )}
            <Button type="submit" form="cat-form" block loading={saving}>Simpan kategori</Button>
          </div>
        }
      >
        <form id="cat-form" onSubmit={submit} noValidate className="flex flex-col gap-3 pt-1">
          <div className="flex items-center gap-3 rounded-card bg-bg p-4">
            <CategoryIcon icon={icon} color={color} size="lg" />
            <div className="min-w-0">
              <p className="text-caption text-ink-2">Pratinjau</p>
              <p className="truncate text-label text-ink">{name.trim() || 'Nama kategori'}</p>
            </div>
          </div>

          <TextField
            label="Nama kategori"
            value={name}
            maxLength={50}
            placeholder="Contoh: Kopi"
            onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: '' })); }}
            error={errors.name || undefined}
            autoFocus={!editing}
          />

          <div className="flex flex-col gap-2">
            <span className="text-label text-ink">Jenis</span>
            <SegmentedControl label="Jenis kategori" options={TYPE_OPTIONS} value={type} onChange={setType} disabled={used} />
            <p className="min-h-[18px] text-caption text-ink-2">
              {errors.type ?? (used ? 'Jenis tidak bisa diubah karena kategori sudah dipakai transaksi.' : '')}
            </p>
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend id={iconGroupId} className="mb-2 text-label text-ink">Ikon</legend>
            <div role="radiogroup" aria-labelledby={iconGroupId} className="grid grid-cols-6 gap-2 min-[380px]:grid-cols-8">
              {ICON_NAMES.map((n) => {
                const { icon: Icon, label } = CATEGORY_ICONS[n];
                const selected = n === icon;
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={label}
                    title={label}
                    onClick={() => setIcon(n)}
                    className={`inline-flex aspect-square min-h-11 items-center justify-center rounded-[14px] border transition-colors ${selected ? 'border-primary bg-lavender-soft text-primary' : 'border-line text-ink-2 hover:bg-bg'}`}
                  >
                    <Icon size={20} strokeWidth={1.9} aria-hidden />
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-4 flex flex-col gap-2 pb-2">
            <legend id={colorGroupId} className="mb-2 text-label text-ink">Warna</legend>
            <div role="radiogroup" aria-labelledby={colorGroupId} className="flex flex-wrap gap-2">
              {CATEGORY_COLORS.map((c) => {
                const selected = c.value === color;
                return (
                  <button
                    key={c.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={c.label}
                    title={c.label}
                    onClick={() => setColor(c.value)}
                    className={`inline-flex size-11 items-center justify-center rounded-full ring-offset-2 transition-shadow ${selected ? 'ring-2 ring-ink' : ''}`}
                    style={{ backgroundColor: c.value }}
                  >
                    {selected && <Check size={18} strokeWidth={3} className="text-white" aria-hidden />}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </form>
      </BottomSheet>

      {editing && (
        <DeleteCategoryDialog
          open={deleteOpen}
          category={editing}
          alternatives={allCategories.filter((c) => c.type === editing.type && c.id !== editing.id)}
          onCancel={() => setDeleteOpen(false)}
          onDeleted={() => { setDeleteOpen(false); onClose(); }}
        />
      )}
    </>
  );
}

interface DeleteProps {
  open: boolean;
  category: Category;
  alternatives: Category[];
  onCancel: () => void;
  onDeleted: () => void;
}

/** Kategori terpakai wajib dipindahkan ke kategori lain — transaksi tidak pernah ikut terhapus. */
function DeleteCategoryDialog({ open, category, alternatives, onCancel, onDeleted }: DeleteProps) {
  const { invalidate, toast } = useAppState();
  const [target, setTarget] = useState<number | ''>('');
  const [busy, setBusy] = useState(false);
  const selectId = useId();
  const count = category.transaction_count;
  const needsReassign = count > 0;

  // Hanya diisi ulang saat dialog dibuka agar pilihan pengguna tidak tertimpa
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) setTarget(alternatives[0]?.id ?? ''); }, [open]);

  const confirm = async () => {
    setBusy(true);
    try {
      const res = await api.deleteCategory(category.id, needsReassign ? Number(target) : undefined);
      invalidate();
      toast(res.moved_transactions ? `Kategori dihapus, ${res.moved_transactions} transaksi dipindahkan` : 'Kategori dihapus');
      onDeleted();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal menghapus kategori', 'error');
    } finally {
      setBusy(false);
    }
  };

  const blocked = needsReassign && alternatives.length === 0;

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={`Hapus “${category.name}”?`}
      description={
        !needsReassign
          ? 'Kategori ini belum dipakai transaksi dan akan dihapus permanen.'
          : blocked
            ? `Kategori ini dipakai ${count} transaksi. Buat kategori ${category.type === 'expense' ? 'pengeluaran' : 'pemasukan'} lain dulu sebagai tujuan pemindahan.`
            : `Kategori ini dipakai ${count} transaksi. Pilih kategori tujuan untuk memindahkan transaksinya sebelum dihapus.`
      }
      actions={
        <>
          <Button variant="ghost" size="sm" onClick={onCancel}>Batal</Button>
          <Button variant="destructive" size="sm" loading={busy} disabled={blocked || (needsReassign && !target)} onClick={confirm}>
            {needsReassign ? 'Pindahkan & hapus' : 'Hapus'}
          </Button>
        </>
      }
    >
      {needsReassign && !blocked && (
        <div className="flex flex-col gap-2">
          <label htmlFor={selectId} className="text-label text-ink">Pindahkan transaksi ke</label>
          <select
            id={selectId}
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            className="min-h-[52px] w-full rounded-control border border-line bg-surface px-4 text-body outline-none focus:border-primary focus:ring-4 focus:ring-lavender-soft"
          >
            {alternatives.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      )}
    </Dialog>
  );
}
