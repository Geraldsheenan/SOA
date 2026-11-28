import { badRequest } from './http-error.js';

export const TYPES = ['income', 'expense'];
export const MAX_AMOUNT = 1_000_000_000_000; // Rp1 triliun per transaksi

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export const isEmail = (v) => typeof v === 'string' && v.length <= 191 && EMAIL_RE.test(v);
export const isMonth = (v) => typeof v === 'string' && MONTH_RE.test(v);

export function isDate(v) {
  if (typeof v !== 'string' || !DATE_RE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export function isPositiveId(v) {
  const n = Number(v);
  return Number.isInteger(n) && n > 0;
}

export const str = (v) => (typeof v === 'string' ? v.trim() : '');

/** Lempar 400 bila ada field yang gagal validasi. */
export function assertValid(errors) {
  if (Object.keys(errors).length > 0) throw badRequest(errors);
}

/** Parse id dari URL. */
export function parseId(raw) {
  if (!isPositiveId(raw)) throw badRequest({ id: 'ID tidak valid.' });
  return Number(raw);
}
