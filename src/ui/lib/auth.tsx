import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setUnauthorizedHandler, tokenStore } from './api';
import type { User } from './types';

interface AuthValue {
  user: User | null;
  status: 'loading' | 'authenticated' | 'guest';
  signIn: (token: string, user: User) => void;
  signOut: () => Promise<void>;
  setUser: (u: User) => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthValue['status']>(() => (tokenStore.get() ? 'loading' : 'guest'));

  useEffect(() => {
    setUnauthorizedHandler(() => { setUser(null); setStatus('guest'); });
    if (!tokenStore.get()) return;
    api.profile()
      .then((u) => { setUser(u); setStatus('authenticated'); })
      .catch(() => { tokenStore.clear(); setStatus('guest'); });
  }, []);

  const signIn = useCallback((token: string, u: User) => {
    tokenStore.set(token);
    setUser(u);
    setStatus('authenticated');
  }, []);

  const signOut = useCallback(async () => {
    try { await api.logout(); } catch { /* token tetap dihapus di perangkat */ }
    tokenStore.clear();
    setUser(null);
    setStatus('guest');
  }, []);

  const value = useMemo(() => ({ user, status, signIn, signOut, setUser }), [user, status, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus di dalam AuthProvider');
  return ctx;
}
