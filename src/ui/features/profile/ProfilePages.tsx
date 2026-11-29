// Anggota 1 — Profil & pengaturan
import { ChevronRight, KeyRound, LogOut, Tags, UserRoundPen, type LucideIcon } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { PasswordField, TextField } from '../../components/Field';
import { PageHeader } from '../../components/PageHeader';
import { Dialog } from '../../components/Sheet';
import { ApiError, api, tokenStore } from '../../lib/api';
import { useAppState } from '../../lib/appState';
import { useAuth } from '../../lib/auth';
import { initials } from '../../lib/format';
import { useRouter } from '../../lib/router';

function MenuItem({ icon: Icon, label, onClick, destructive }: { icon: LucideIcon; label: string; onClick: () => void; destructive?: boolean }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={`flex min-h-14 w-full items-center gap-3 px-4 text-left text-label transition-colors hover:bg-bg ${destructive ? 'text-expense-text' : 'text-ink'}`}
      >
        <Icon size={20} strokeWidth={1.85} className={destructive ? '' : 'text-ink-2'} aria-hidden />
        <span className="flex-1">{label}</span>
        {!destructive && <ChevronRight size={20} className="text-muted" aria-hidden />}
      </button>
    </li>
  );
}

export function ProfilePage() {
  const { user, signOut } = useAuth();
  const { navigate } = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    setBusy(true);
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-[560px]">
      <PageHeader title="Profil" />

      <section className="mb-8 flex flex-col items-center text-center">
        <span aria-hidden className="inline-flex size-20 items-center justify-center rounded-full bg-lavender-medium text-[26px] font-bold text-primary">
          {user ? initials(user.name) : ''}
        </span>
        <p className="mt-3 text-section text-ink">{user?.name}</p>
        <p className="text-body text-ink-2" style={{ overflowWrap: 'anywhere' }}>{user?.email}</p>
      </section>

      <ul className="divide-y divide-line/70 overflow-hidden rounded-card bg-surface shadow-soft">
        <MenuItem icon={UserRoundPen} label="Edit profil" onClick={() => navigate('/profile/edit')} />
        <MenuItem icon={Tags} label="Kelola kategori" onClick={() => navigate('/categories')} />
        <MenuItem icon={KeyRound} label="Ubah kata sandi" onClick={() => navigate('/profile/password')} />
      </ul>

      <ul className="mt-4 overflow-hidden rounded-card bg-surface shadow-soft">
        <MenuItem icon={LogOut} label="Keluar" onClick={() => setConfirm(true)} destructive />
      </ul>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Keluar dari FinNote?"
        description="Kamu perlu masuk kembali untuk melihat catatan keuanganmu."
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setConfirm(false)}>Batal</Button>
            <Button variant="destructive" size="sm" loading={busy} onClick={logout}>Keluar</Button>
          </>
        }
      />
    </div>
  );
}

export function EditProfilePage() {
  const { user, setUser } = useAuth();
  const { back } = useRouter();
  const { toast } = useAppState();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const v: Record<string, string> = {};
    if (!name.trim()) v.name = 'Nama wajib diisi.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) v.email = 'Masukkan alamat email yang valid.';
    setErrors(v);
    if (Object.keys(v).length) return;

    setSaving(true);
    try {
      const updated = await api.updateProfile({ name: name.trim(), email: email.trim() });
      setUser(updated);
      toast('Profil diperbarui');
      back('/profile');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EMAIL_TAKEN') setErrors({ email: err.message });
      else if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast(err instanceof Error ? err.message : 'Gagal menyimpan profil', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[480px]">
      <PageHeader title="Edit profil" onBack={() => back('/profile')} />
      <form onSubmit={submit} noValidate className="flex flex-col gap-1">
        <TextField label="Nama" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <Button type="submit" block loading={saving} className="mt-3">Simpan perubahan</Button>
      </form>
    </div>
  );
}

export function ChangePasswordPage() {
  const { back } = useRouter();
  const { toast } = useAppState();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const v: Record<string, string> = {};
    if (!form.current) v.current = 'Kata sandi saat ini wajib diisi.';
    if (form.next.length < 8) v.next = 'Kata sandi baru minimal 8 karakter.';
    if (form.confirm !== form.next) v.confirm = 'Konfirmasi kata sandi tidak sama.';
    setErrors(v);
    if (Object.keys(v).length) return;

    setSaving(true);
    try {
      const res = await api.changePassword({ current_password: form.current, new_password: form.next });
      tokenStore.set(res.token);
      toast('Kata sandi diubah');
      back('/profile');
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) {
        setErrors({ current: err.fields.current_password ?? '', next: err.fields.new_password ?? '' });
      } else toast(err instanceof Error ? err.message : 'Gagal mengubah kata sandi', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[480px]">
      <PageHeader title="Ubah kata sandi" onBack={() => back('/profile')} />
      <form onSubmit={submit} noValidate className="flex flex-col gap-1">
        <PasswordField label="Kata sandi saat ini" autoComplete="current-password" value={form.current} onChange={set('current')} error={errors.current || undefined} />
        <PasswordField label="Kata sandi baru" autoComplete="new-password" value={form.next} onChange={set('next')} error={errors.next || undefined} helper="Minimal 8 karakter." />
        <PasswordField label="Konfirmasi kata sandi baru" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm || undefined} />
        <Button type="submit" block loading={saving} className="mt-3">Simpan kata sandi</Button>
      </form>
    </div>
  );
}
