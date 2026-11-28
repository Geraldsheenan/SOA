// Format uang & tanggal (DESIGN.md §9). Zona waktu aplikasi: Asia/Jakarta.
import type { TxType } from './types';

export const APP_TIMEZONE = 'Asia/Jakarta';

const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const plain = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

/** Rp35.000 — tanpa spasi, sesuai contoh DESIGN.md (Rp0). */
export const formatIDR = (n: number) => idr.format(n).replace(/\s/g, '');

/** +Rp500.000 / −Rp35.000 — tanda tidak hanya mengandalkan warna. */
export const formatSigned = (n: number, type: TxType) => `${type === 'income' ? '+' : '−'}${formatIDR(n)}`;

export const formatThousands = (n: number) => plain.format(n);

const parseDate = (ymd: string) => new Date(`${ymd}T00:00:00`);

/** 28 Nov 2026 */
export const formatDate = (ymd: string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(parseDate(ymd));

/** Sabtu, 28 November 2026 */
export const formatLongDate = (ymd: string) =>
  new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(parseDate(ymd));

/** November 2026 */
export const formatMonth = (ym: string) =>
  new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(parseDate(`${ym}-01`));

/** Nov */
export const formatMonthShort = (ym: string) =>
  new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(parseDate(`${ym}-01`));

export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIMEZONE }).format(new Date());
export const currentMonth = () => today().slice(0, 7);

export function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

/** Tanggal terakhir bulan 'YYYY-MM' → 'YYYY-MM-DD' */
export function monthEnd(ym: string) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

export function shiftDay(ymd: string, delta: number) {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

/** Label grup riwayat: Hari ini / Kemarin / Sabtu, 28 Nov 2026 */
export function dayLabel(ymd: string) {
  const t = today();
  if (ymd === t) return 'Hari ini';
  if (ymd === shiftDay(t, -1)) return 'Kemarin';
  return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }).format(parseDate(ymd));
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}

export function greeting() {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: APP_TIMEZONE }).format(new Date()));
  if (hour < 4) return 'Selamat malam';
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 19) return 'Selamat sore';
  return 'Selamat malam';
}
