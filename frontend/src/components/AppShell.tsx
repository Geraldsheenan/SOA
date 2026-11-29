import { ArrowLeftRight, ChartNoAxesCombined, House, Plus, UserRound, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAppState } from '../lib/appState';
import { Link, useRouter } from '../lib/router';
import { Logo } from './Logo';

interface NavItem { label: string; to: string; icon: LucideIcon; match: string[] }

const NAV: NavItem[] = [
  { label: 'Beranda', to: '/dashboard', icon: House, match: ['/dashboard'] },
  { label: 'Transaksi', to: '/transactions', icon: ArrowLeftRight, match: ['/transactions'] },
  { label: 'Laporan', to: '/reports', icon: ChartNoAxesCombined, match: ['/reports'] },
  { label: 'Profil', to: '/profile', icon: UserRound, match: ['/profile', '/categories'] },
];

const isActive = (path: string, item: NavItem) => item.match.some((m) => path === m || path.startsWith(`${m}/`));

function NavLink({ item, path, variant }: { item: NavItem; path: string; variant: 'bottom' | 'side' }) {
  const active = isActive(path, item);
  const Icon = item.icon;
  if (variant === 'bottom') {
    return (
      <Link
        to={item.to}
        aria-current={active ? 'page' : undefined}
        className={`group flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-control transition-colors duration-200 ${active ? 'text-primary-hover' : 'text-ink-2 hover:text-ink'}`}
      >
        <span className={`flex h-7 w-10 max-w-full items-center justify-center rounded-lg transition-[background-color,scale] duration-200 ease-out-soft motion-safe:group-active:scale-95 ${active ? 'bg-lavender-soft' : 'group-hover:bg-bg'}`}>
          <Icon size={20} strokeWidth={2} aria-hidden />
        </span>
        <span className="text-nav">{item.label}</span>
      </Link>
    );
  }
  return (
    <Link
      to={item.to}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-12 items-center gap-3 rounded-control px-4 text-label transition-colors duration-200 ${active ? 'bg-lavender-soft text-primary' : 'text-ink-2 hover:bg-bg hover:text-ink'}`}
    >
      <Icon size={20} strokeWidth={active ? 2.1 : 1.8} aria-hidden />
      {item.label}
    </Link>
  );
}

/** Navigasi bawah mengambang (mobile/tablet): 4 tujuan berlabel + aksi Tambah di tengah. */
function BottomNav({ path, onAdd }: { path: string; onAdd: () => void }) {
  const [a, b, c, d] = NAV;
  return (
    <nav
      aria-label="Navigasi utama"
      className="glass fixed inset-x-3 z-40 mx-auto grid max-w-[520px] grid-cols-5 items-center gap-0.5 rounded-card px-1.5 py-1.5 bottom-[calc(12px+env(safe-area-inset-bottom,0px))] sm:inset-x-4 lg:hidden"
    >
      <NavLink item={a} path={path} variant="bottom" />
      <NavLink item={b} path={path} variant="bottom" />
      <button
        type="button"
        onClick={onAdd}
        aria-label="Tambah transaksi"
        className="group flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-control text-primary-hover"
      >
        <span className="inline-flex h-8 w-11 max-w-full items-center justify-center rounded-xl bg-primary text-white shadow-soft transition-[background-color,scale] duration-200 ease-out-soft group-hover:bg-primary-hover motion-safe:group-active:scale-95">
          <Plus size={22} strokeWidth={2.2} aria-hidden />
        </span>
        <span className="text-nav">Tambah</span>
      </button>
      <NavLink item={c} path={path} variant="bottom" />
      <NavLink item={d} path={path} variant="bottom" />
    </nav>
  );
}

/** Sidebar desktop (≥1024px) dengan hierarki navigasi yang sama. */
function Sidebar({ path, onAdd }: { path: string; onAdd: () => void }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col gap-8 border-r border-line bg-surface px-5 py-8 lg:flex">
      <Logo />
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-control bg-primary px-5 text-label text-white shadow-soft transition-[transform,background-color] duration-150 hover:bg-primary-hover active:scale-[0.98]"
      >
        <Plus size={18} strokeWidth={2.2} aria-hidden /> Tambah transaksi
      </button>
      <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
        {NAV.map((item) => <NavLink key={item.to} item={item} path={path} variant="side" />)}
      </nav>
    </aside>
  );
}

export function AppShell({ children, hideNav }: { children: ReactNode; hideNav?: boolean }) {
  const { path } = useRouter();
  const { openAdd } = useAppState();

  return (
    <div className="flex min-h-dvh">
      {!hideNav && <Sidebar path={path} onAdd={openAdd} />}
      <main className={`mx-auto w-full min-w-0 max-w-[1120px] flex-1 px-5 pt-6 max-[360px]:px-4 md:px-8 lg:px-10 lg:pt-10 ${hideNav ? 'pb-10' : 'pb-nav lg:pb-12'}`}>
        {children}
      </main>
      {!hideNav && <BottomNav path={path} onAdd={openAdd} />}
    </div>
  );
}
