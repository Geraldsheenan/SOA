// Anggota 1 — Welcome, Masuk, Daftar
import { useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '../../components/Button';
import { PasswordField, TextField } from '../../components/Field';
import { Logo } from '../../components/Logo';
import { ApiError, api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { Link, useRouter } from '../../lib/router';

export const WELCOMED_KEY = 'finnote.welcomed';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function WelcomePage() {
  const { navigate } = useRouter();
  const start = () => {
    localStorage.setItem(WELCOMED_KEY, '1'); // pengguna lama tidak melihat layar ini lagi
    navigate('/login');
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-linear-to-b from-bg to-lavender-soft px-6">
      <span aria-hidden className="pointer-events-none absolute -right-24 top-[12%] size-72 rounded-full bg-lavender-medium/50 blur-3xl" />
      <div className="relative mx-auto flex w-full max-w-[400px] flex-1 flex-col items-center justify-center text-center">
        <Logo size="lg" />
        <p className="mt-4 max-w-[280px] text-body text-ink-2">Catat, kelola, dan pantau keuanganmu dengan mudah.</p>
      </div>
      <div className="pb-safe relative mx-auto w-full max-w-[400px] pb-8">
        <Button block onClick={start}>Mulai</Button>
      </div>
    </div>
  );
}

function AuthLayout({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg px-5 max-[360px]:px-4">
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col pt-10 md:justify-center md:pt-0">
        <div className="mb-8"><Logo /></div>
        <h1 className="text-screen text-ink">{title}</h1>
        <p className="mb-8 mt-1 text-body text-ink-2">{subtitle}</p>
        {children}
        <p className="pb-safe mt-auto pt-8 text-center text-body text-ink-2 md:mt-6">{footer}</p>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { signIn } = useAuth();
  const { navigate } = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const v: Record<string, string> = {};
    if (!EMAIL_RE.test(email.trim())) v.email = 'Masukkan alamat email yang valid.';
    if (!password) v.password = 'Kata sandi wajib diisi.';
    setErrors(v);
    setFormError('');
    if (Object.keys(v).length) return;

    setLoading(true);
    try {
      const res = await api.login({ email: email.trim(), password });
      signIn(res.token, res.user);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else setFormError(err instanceof Error ? err.message : 'Gagal masuk.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Masuk"
      subtitle="Selamat datang kembali. Masuk untuk melanjutkan."
      footer={<>Belum punya akun? <Link to="/register" className="font-semibold text-primary underline-offset-4 hover:underline">Daftar akun</Link></>}
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-1">
        {formError && <p role="alert" className="mb-4 rounded-control bg-expense-soft px-4 py-3 text-body text-expense-text">{formError}</p>}
        <TextField label="Email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="nama@email.com" />
        <PasswordField label="Kata sandi" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <Button type="submit" block loading={loading} className="mt-3">{loading ? 'Memproses…' : 'Masuk'}</Button>
      </form>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const { signIn } = useAuth();
  const { navigate } = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: '' }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const v: Record<string, string> = {};
    if (!form.name.trim()) v.name = 'Nama wajib diisi.';
    if (!EMAIL_RE.test(form.email.trim())) v.email = 'Masukkan alamat email yang valid.';
    if (form.password.length < 8) v.password = 'Kata sandi minimal 8 karakter.';
    if (form.confirm !== form.password) v.confirm = 'Konfirmasi kata sandi tidak sama.';
    setErrors(v);
    setFormError('');
    if (Object.keys(v).length) return;

    setLoading(true);
    try {
      const res = await api.register({
        name: form.name.trim(), email: form.email.trim(), password: form.password, password_confirmation: form.confirm,
      });
      signIn(res.token, res.user);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) {
        const { password_confirmation: pc, ...rest } = err.fields;
        setErrors({ ...rest, ...(pc ? { confirm: pc } : {}) });
      } else setFormError(err instanceof Error ? err.message : 'Gagal mendaftar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Daftar akun"
      subtitle="Buat akun untuk mulai mencatat keuanganmu."
      footer={<>Sudah punya akun? <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">Masuk</Link></>}
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-1">
        {formError && <p role="alert" className="mb-4 rounded-control bg-expense-soft px-4 py-3 text-body text-expense-text">{formError}</p>}
        <TextField label="Nama" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} placeholder="Nama lengkap" />
        <TextField label="Email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={set('email')} error={errors.email} placeholder="nama@email.com" />
        <PasswordField label="Kata sandi" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} helper="Minimal 8 karakter." />
        <PasswordField label="Konfirmasi kata sandi" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
        <Button type="submit" block loading={loading} className="mt-3">{loading ? 'Memproses…' : 'Daftar'}</Button>
      </form>
    </AuthLayout>
  );
}
