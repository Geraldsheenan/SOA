// State lintas modul: versi data (untuk refresh dashboard/laporan setelah perubahan),
// toast, dan sheet transaksi global yang dibuka dari tombol Tambah di navigasi.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Transaction } from './types';

type ToastTone = 'success' | 'error';
export interface ToastItem { id: number; message: string; tone: ToastTone }

type SheetState =
  | { kind: 'none' }
  | { kind: 'add' }
  | { kind: 'edit'; tx: Transaction }
  | { kind: 'detail'; tx: Transaction };

interface AppStateValue {
  dataVersion: number;
  /** Panggil setelah create/update/delete agar layar lain memuat ulang. */
  invalidate: () => void;
  toast: (message: string, tone?: ToastTone) => void;
  toasts: ToastItem[];
  sheet: SheetState;
  openAdd: () => void;
  openEdit: (tx: Transaction) => void;
  openDetail: (tx: Transaction) => void;
  closeSheet: () => void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [dataVersion, setDataVersion] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [sheet, setSheet] = useState<SheetState>({ kind: 'none' });
  const nextId = useRef(1);

  const invalidate = useCallback(() => setDataVersion((v) => v + 1), []);

  const toast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = nextId.current++;
    setToasts((t) => [...t.slice(-2), { id, message, tone }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  const value = useMemo<AppStateValue>(() => ({
    dataVersion,
    invalidate,
    toast,
    toasts,
    sheet,
    openAdd: () => setSheet({ kind: 'add' }),
    openEdit: (tx) => setSheet({ kind: 'edit', tx }),
    openDetail: (tx) => setSheet({ kind: 'detail', tx }),
    closeSheet: () => setSheet({ kind: 'none' }),
  }), [dataVersion, invalidate, toast, toasts, sheet]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState harus di dalam AppStateProvider');
  return ctx;
}
