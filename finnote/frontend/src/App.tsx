import { useEffect, type ReactNode } from 'react';
import { AppShell } from './components/AppShell';
import { Toaster } from './components/Feedback';
import { Logo } from './components/Logo';
import { LoginPage, RegisterPage, WELCOMED_KEY, WelcomePage } from './features/auth/AuthPages';
import { CategoriesPage } from './features/categories/CategoriesPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { ChangePasswordPage, EditProfilePage, ProfilePage } from './features/profile/ProfilePages';
import { ReportsPage } from './features/reports/ReportsPage';
import { TransactionSheets } from './features/transactions/TransactionSheets';
import { TransactionsPage } from './features/transactions/TransactionsPage';
import { AppStateProvider, useAppState } from './lib/appState';
import { AuthProvider, useAuth } from './lib/auth';
import { Navigate, RouterProvider, useRouter } from './lib/router';

const TITLES: Record<string, string> = {
  '/login': 'Masuk', '/register': 'Daftar akun', '/dashboard': 'Beranda', '/transactions': 'Transaksi',
  '/reports': 'Laporan', '/profile': 'Profil', '/profile/edit': 'Edit profil',
  '/profile/password': 'Ubah kata sandi', '/categories': 'Kategori',
};

/** /transactions/new membuka sheet tambah di atas halaman Transaksi. */
function NewTransactionRoute() {
  const { openAdd } = useAppState();
  const { navigate } = useRouter();
  useEffect(() => { navigate('/transactions', { replace: true }); openAdd(); }, [navigate, openAdd]);
  return null;
}

function Routes() {
  const { path } = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    document.title = TITLES[path] ? `${TITLES[path]} · FinNote` : 'FinNote';
  }, [path]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-dvh items-center justify-center" role="status" aria-label="Memuat">
        <Logo size="lg" />
      </div>
    );
  }

  const authed = status === 'authenticated';

  // Halaman publik
  if (path === '/') {
    if (authed) return <Navigate to="/dashboard" />;
    return localStorage.getItem(WELCOMED_KEY) ? <Navigate to="/login" /> : <WelcomePage />;
  }
  if (path === '/login') return authed ? <Navigate to="/dashboard" /> : <LoginPage />;
  if (path === '/register') return authed ? <Navigate to="/dashboard" /> : <RegisterPage />;

  // Halaman yang butuh login
  if (!authed) return <Navigate to="/login" />;

  const protectedRoutes: Record<string, { page: ReactNode; hideNav?: boolean }> = {
    '/dashboard': { page: <DashboardPage /> },
    '/transactions': { page: <TransactionsPage /> },
    '/transactions/new': { page: <NewTransactionRoute /> },
    '/reports': { page: <ReportsPage /> },
    '/profile': { page: <ProfilePage /> },
    '/categories': { page: <CategoriesPage /> },
    // Form layar penuh: navigasi disembunyikan agar pengguna fokus
    '/profile/edit': { page: <EditProfilePage />, hideNav: true },
    '/profile/password': { page: <ChangePasswordPage />, hideNav: true },
  };

  const route = protectedRoutes[path];
  if (!route) return <Navigate to="/dashboard" />;

  return (
    <>
      <AppShell hideNav={route.hideNav}>{route.page}</AppShell>
      <TransactionSheets />
    </>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <AppStateProvider>
          <Routes />
          <Toaster />
        </AppStateProvider>
      </AuthProvider>
    </RouterProvider>
  );
}
