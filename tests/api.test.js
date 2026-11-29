// Tes integrasi API dengan database SQLite di memori.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
delete process.env.TURSO_DATABASE_URL;
process.env.DB_PATH = ':memory:';
const { closeDatabase } = await import('../src/server/config/db.js');
const { createApp } = await import('../src/server/app.js');

let server;
let base;
let token;

async function api(method, path, body, auth = token) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(auth ? { Authorization: `Bearer ${auth}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* CSV */ }
  return { status: res.status, json, text, headers: res.headers };
}

const email = `tes${Date.now()}@finnote.test`;
const month = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date()).slice(0, 7);
const day = (d) => `${month}-${String(d).padStart(2, '0')}`;

before(async () => {
  process.env.JWT_SECRET ||= 'secret-khusus-pengujian-finnote-123';
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
  closeDatabase();
});

describe('Anggota 1 — Auth & User', () => {
  test('register memvalidasi input', async () => {
    const r = await api('POST', '/auth/register', { name: '', email: 'salah', password: '123' }, null);
    assert.equal(r.status, 400);
    assert.ok(r.json.error.fields.name && r.json.error.fields.email && r.json.error.fields.password);
  });

  test('register, login, dan profil', async () => {
    const reg = await api('POST', '/auth/register', { name: 'Tes', email, password: 'rahasia123', password_confirmation: 'rahasia123' }, null);
    assert.equal(reg.status, 201);
    assert.ok(reg.json.data.token);
    assert.equal(reg.json.data.user.password_hash, undefined);

    const dup = await api('POST', '/auth/register', { name: 'Tes', email, password: 'rahasia123' }, null);
    assert.equal(dup.status, 409);

    const bad = await api('POST', '/auth/login', { email, password: 'salahsalah' }, null);
    assert.equal(bad.status, 401);

    const login = await api('POST', '/auth/login', { email: email.toUpperCase(), password: 'rahasia123' }, null);
    assert.equal(login.status, 200);
    token = login.json.data.token;

    const prof = await api('PUT', '/user/profile', { name: 'Tes Baru', email });
    assert.equal(prof.status, 200);
    assert.equal((await api('GET', '/user/profile')).json.data.name, 'Tes Baru');
  });

  test('tanpa token ditolak', async () => {
    assert.equal((await api('GET', '/transactions', null, null)).status, 401);
  });
});

let expenseCat;
let incomeCat;
let otherExpenseCat;

describe('Anggota 4 — Category', () => {
  test('kategori bawaan tersedia & bisa ditambah', async () => {
    const list = await api('GET', '/categories?type=expense');
    assert.ok(list.json.data.length >= 5);
    expenseCat = list.json.data.find((c) => c.name === 'Makanan & Minuman');
    otherExpenseCat = list.json.data.find((c) => c.name === 'Belanja');
    incomeCat = (await api('GET', '/categories?type=income')).json.data.find((c) => c.name === 'Gaji');

    const created = await api('POST', '/categories', { name: 'Kopi', type: 'expense', icon: 'coffee', color: '#E0912F' });
    assert.equal(created.status, 201);
    const dup = await api('POST', '/categories', { name: 'kopi', type: 'expense', icon: 'coffee', color: '#E0912F' });
    assert.equal(dup.status, 400);
    const edit = await api('PUT', `/categories/${created.json.data.id}`, { name: 'Kopi & Teh', type: 'expense', icon: 'coffee', color: '#E0912F' });
    assert.equal(edit.json.data.name, 'Kopi & Teh');
    assert.equal((await api('DELETE', `/categories/${created.json.data.id}`)).status, 200);
  });
});

let txId;

describe('Anggota 3 — Transaction', () => {
  test('validasi nominal, kategori, dan jenis', async () => {
    const r = await api('POST', '/transactions', { type: 'expense', amount: -5, category_id: expenseCat.id, date: day(1) });
    assert.equal(r.status, 400);
    const wrongType = await api('POST', '/transactions', { type: 'income', amount: 5000, category_id: expenseCat.id, date: day(1) });
    assert.equal(wrongType.json.error.fields.category_id, 'Kategori tidak sesuai dengan jenis transaksi.');
  });

  test('tambah, edit, filter, hapus', async () => {
    await api('POST', '/transactions', { type: 'income', amount: 5_000_000, category_id: incomeCat.id, date: day(1), description: 'Gaji bulanan' });
    const tx = await api('POST', '/transactions', { type: 'expense', amount: 35_000, category_id: expenseCat.id, date: day(2), description: 'Makan siang' });
    assert.equal(tx.status, 201);
    txId = tx.json.data.id;
    await api('POST', '/transactions', { type: 'expense', amount: 150_000, category_id: otherExpenseCat.id, date: day(3) });

    const edited = await api('PUT', `/transactions/${txId}`, { type: 'expense', amount: 50_000, category_id: expenseCat.id, date: day(2), description: 'Makan siang tim' });
    assert.equal(edited.json.data.amount, 50_000);

    const search = await api('GET', '/transactions?search=siang');
    assert.equal(search.json.data.length, 1);
    const onlyIncome = await api('GET', '/transactions?type=income');
    assert.ok(onlyIncome.json.data.every((t) => t.type === 'income'));

    const temp = await api('POST', '/transactions', { type: 'expense', amount: 1000, category_id: expenseCat.id, date: day(4) });
    assert.equal((await api('DELETE', `/transactions/${temp.json.data.id}`)).status, 200);
    assert.equal((await api('GET', `/transactions/${temp.json.data.id}`)).status, 404);
  });
});

describe('Anggota 2 — Dashboard', () => {
  test('saldo & ringkasan konsisten', async () => {
    const s = await api('GET', `/dashboard/summary?month=${month}`);
    assert.equal(s.json.data.income, 5_000_000);
    assert.equal(s.json.data.expense, 200_000);
    assert.equal(s.json.data.balance, 4_800_000);
    const recent = await api('GET', '/dashboard/recent?limit=5');
    assert.equal(recent.json.data[0].date, day(3));
  });
});

describe('Anggota 5 — Report', () => {
  test('ringkasan, kategori, dan CSV', async () => {
    const sum = await api('GET', `/reports/summary?month=${month}`);
    assert.equal(sum.json.data.net, 4_800_000);
    assert.equal(sum.json.data.trend.length, 6);
    assert.equal(sum.json.data.trend.at(-1).expense, 200_000);

    const cats = await api('GET', `/reports/categories?month=${month}`);
    assert.equal(cats.json.data.total, 200_000);
    assert.equal(cats.json.data.items[0].percentage, 75);

    const empty = await api('GET', '/reports/categories?start=2000-01-01&end=2000-01-31');
    assert.deepEqual(empty.json.data.items, []);

    const csv = await api('GET', `/reports/export?month=${month}`);
    assert.match(csv.headers.get('content-type'), /text\/csv/);
    assert.match(csv.text, /Makan siang tim/);
  });
});

describe('Integritas data', () => {
  test('kategori terpakai tidak terhapus diam-diam', async () => {
    const blocked = await api('DELETE', `/categories/${expenseCat.id}`);
    assert.equal(blocked.status, 409);
    assert.equal(blocked.json.error.code, 'CATEGORY_IN_USE');

    const moved = await api('DELETE', `/categories/${expenseCat.id}?reassign_to=${otherExpenseCat.id}`);
    assert.equal(moved.status, 200);
    assert.equal((await api('GET', `/transactions/${txId}`)).json.data.category.id, otherExpenseCat.id);
  });

  test('data pengguna lain tidak bisa diakses', async () => {
    const other = await api('POST', '/auth/register', { name: 'Lain', email: `lain${email}`, password: 'rahasia123' }, null);
    const r = await api('GET', `/transactions/${txId}`, null, other.json.data.token);
    assert.equal(r.status, 404);
  });

  test('logout mencabut token', async () => {
    assert.equal((await api('POST', '/auth/logout')).status, 200);
    assert.equal((await api('GET', '/user/profile')).status, 401);
  });
});
