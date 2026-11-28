import type {
  Category, CategoryBreakdown, DashboardSummary, Paged, ReportSummary,
  Transaction, TransactionInput, TxType, User,
} from './types';

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';
const TOKEN_KEY = 'finnote.token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  status: number;
  code?: string;
  fields: Record<string, string>;
  details?: Record<string, unknown>;

  constructor(status: number, message: string, code?: string, fields?: Record<string, string>, details?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields ?? {};
    this.details = details;
  }
}

/** Dipanggil saat sesi kedaluwarsa (401) agar aplikasi kembali ke halaman masuk. */
let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn; };

type Query = Record<string, string | number | undefined | null>;

function qs(q?: Query) {
  if (!q) return '';
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : '';
}

async function raw(method: string, path: string, body?: unknown, query?: Query): Promise<Response> {
  const token = tokenStore.get();
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}${qs(query)}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksimu.');
  }

  if (!res.ok) {
    const json = await res.json().catch(() => null);
    const e = json?.error;
    if (res.status === 401 && token) {
      tokenStore.clear();
      onUnauthorized();
    }
    throw new ApiError(res.status, e?.message ?? 'Terjadi kesalahan. Coba lagi.', e?.code, e?.fields, e?.details);
  }
  return res;
}

async function request<T>(method: string, path: string, body?: unknown, query?: Query): Promise<T> {
  const res = await raw(method, path, body, query);
  const json = await res.json();
  return json.data as T;
}

export type PeriodQuery = { month?: string; start?: string; end?: string };

export const api = {
  // Anggota 1 — Auth & User
  register: (b: { name: string; email: string; password: string; password_confirmation: string }) =>
    request<{ token: string; user: User }>('POST', '/auth/register', b),
  login: (b: { email: string; password: string }) =>
    request<{ token: string; user: User }>('POST', '/auth/login', b),
  logout: () => request<{ message: string }>('POST', '/auth/logout'),
  profile: () => request<User>('GET', '/user/profile'),
  updateProfile: (b: { name: string; email: string }) => request<User>('PUT', '/user/profile', b),
  changePassword: (b: { current_password: string; new_password: string }) =>
    request<{ message: string; token: string }>('PUT', '/user/password', b),

  // Anggota 2 — Dashboard
  dashboardSummary: (month?: string) => request<DashboardSummary>('GET', '/dashboard/summary', undefined, { month }),
  dashboardRecent: (limit = 5) => request<Transaction[]>('GET', '/dashboard/recent', undefined, { limit }),

  // Anggota 3 — Transaction
  transactions: async (q: { type?: TxType | 'all'; search?: string; start?: string; end?: string; page?: number; limit?: number }) => {
    const res = await raw('GET', '/transactions', undefined, q);
    return (await res.json()) as Paged<Transaction>;
  },
  createTransaction: (b: TransactionInput) => request<Transaction>('POST', '/transactions', b),
  updateTransaction: (id: number, b: TransactionInput) => request<Transaction>('PUT', `/transactions/${id}`, b),
  deleteTransaction: (id: number) => request<{ id: number }>('DELETE', `/transactions/${id}`),

  // Anggota 4 — Category
  categories: (type?: TxType) => request<Category[]>('GET', '/categories', undefined, { type }),
  createCategory: (b: { name: string; type: TxType; icon: string; color: string }) =>
    request<Category>('POST', '/categories', b),
  updateCategory: (id: number, b: { name: string; type: TxType; icon: string; color: string }) =>
    request<Category>('PUT', `/categories/${id}`, b),
  deleteCategory: (id: number, reassignTo?: number) =>
    request<{ id: number; moved_transactions: number }>('DELETE', `/categories/${id}`, undefined, { reassign_to: reassignTo }),

  // Anggota 5 — Report
  reportSummary: (p: PeriodQuery) => request<ReportSummary>('GET', '/reports/summary', undefined, p),
  reportCategories: (p: PeriodQuery & { type?: TxType }) =>
    request<CategoryBreakdown>('GET', '/reports/categories', undefined, p),
  exportCsv: async (p: PeriodQuery) => (await raw('GET', '/reports/export', undefined, p)).blob(),
};
