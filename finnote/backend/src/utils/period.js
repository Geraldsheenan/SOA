// Kebijakan zona waktu aplikasi: semua tanggal mengikuti Asia/Jakarta (WIB)
import { badRequest } from './http-error.js';
import { isDate, isMonth } from './validate.js';

export const APP_TIMEZONE = 'Asia/Jakarta';

/** Tanggal hari ini (YYYY-MM-DD) di zona waktu aplikasi. */
export function today() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIMEZONE }).format(new Date());
}

export const currentMonth = () => today().slice(0, 7);

/** Rentang tanggal untuk satu bulan 'YYYY-MM'. */
export function monthRange(month) {
  const [y, m] = month.split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { start: `${month}-01`, end: `${month}-${String(lastDay).padStart(2, '0')}` };
}

/** Geser bulan 'YYYY-MM' sebanyak delta bulan. */
export function shiftMonth(month, delta) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

/**
 * Baca periode dari query: ?month=YYYY-MM atau ?start=YYYY-MM-DD&end=YYYY-MM-DD.
 * Default: bulan berjalan.
 */
export function resolvePeriod(q = {}) {
  if (q.start || q.end) {
    const errors = {};
    if (!isDate(q.start)) errors.start = 'Tanggal awal tidak valid.';
    if (!isDate(q.end)) errors.end = 'Tanggal akhir tidak valid.';
    if (!errors.start && !errors.end && q.start > q.end) errors.end = 'Tanggal akhir harus setelah tanggal awal.';
    if (Object.keys(errors).length) throw badRequest(errors);
    return { start: q.start, end: q.end };
  }
  const month = q.month ?? currentMonth();
  if (!isMonth(month)) throw badRequest({ month: 'Format bulan harus YYYY-MM.' });
  return { month, ...monthRange(month) };
}
