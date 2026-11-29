# FinNote — Aplikasi Pencatatan Keuangan Pribadi

Tugas kelompok SOA. Tampilan React dan REST API Express berada dalam satu proyek dan memakai domain yang sama saat dideploy ke Vercel.

| Bagian | Teknologi |
| --- | --- |
| Frontend | React 19 + TypeScript + Tailwind CSS v4 (Vite), ikon Lucide |
| Backend | Node.js + Express 5 |
| Database | SQLite lokal atau Turso di Vercel |
| Autentikasi | JWT (password di-hash dengan scrypt) |

Tampilan mengikuti `DESIGN.md` (Soft Lavender Minimalist Glassmorphism, mobile-first).

## Menjalankan secara lokal

Gunakan Node.js 22. Jalankan dari folder utama proyek di Git Bash:

```bash
npm ci
cp -n .env.example .env
```

Isi `JWT_SECRET` di `.env` dengan string acak minimal 32 karakter, lalu jalankan:

```bash
npm run dev
```

FinNote otomatis terbuka di `http://localhost:5173`. Vite meneruskan `/api` ke port 3000. Database lokal dibuat di `database/finnote.sqlite`.

### Deploy ke Vercel

1. Buat database Turso.
2. Impor repositori di Vercel sebagai satu proyek. Gunakan folder utama repositori sebagai **Root Directory**, preset **Vite**, dan Node.js **22.x**.
3. Isi **Environment Variables** dengan `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, dan `JWT_SECRET` yang acak serta tetap sama antar-deploy.
4. Deploy, lalu buka `/api/health` dan uji pendaftaran serta pencatatan transaksi.

`vercel.json` meneruskan endpoint `/api/*` ke fungsi Express dan menyajikan hasil build Vite. Skema dibuat otomatis saat fungsi pertama kali terhubung ke Turso. Database Turso baru mulai kosong. Untuk membawa data dari SQLite lokal, impor data tersebut ke Turso secara terpisah sebelum menggunakan aplikasi produksi.

### Tes API

Jalankan `npm test` dari folder utama. Tes memakai SQLite di memori.

## Pembagian modul

| Anggota | Modul | Backend | Frontend |
| --- | --- | --- | --- |
| 1 | Auth & User | `modules/auth`, `modules/user` | `features/auth`, `features/profile` |
| 2 | Dashboard | `modules/dashboard` | `features/dashboard` |
| 3 | Transaction | `modules/transactions` | `features/transactions` |
| 4 | Category | `modules/categories` | `features/categories` |
| 5 | Report | `modules/reports` | `features/reports` |

Komponen bersama ada di `src/ui/components` (Button, TextField, BottomSheet, TransactionRow, DonutChart, dll.). Design token ada di `src/ui/index.css`.

## REST API

Semua endpoint kecuali health, register, dan login butuh header `Authorization: Bearer <token>`.
Respons sukses berbentuk `{ "data": ... }`, respons gagal berbentuk `{ "error": { "code", "message", "fields" } }`.

| Method | Endpoint | Anggota | Keterangan |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | 1 | `name, email, password, password_confirmation` |
| POST | `/api/auth/login` | 1 | `email, password` → `token, user` |
| POST | `/api/auth/logout` | 1 | Mencabut semua token pengguna |
| GET | `/api/user/profile` | 1 | |
| PUT | `/api/user/profile` | 1 | `name, email` |
| PUT | `/api/user/password` | 1 | Opsional: `current_password, new_password` |
| GET | `/api/dashboard/summary` | 2 | `?month=YYYY-MM` → saldo total + pemasukan/pengeluaran bulan itu |
| GET | `/api/dashboard/recent` | 2 | `?limit=5` |
| GET | `/api/transactions` | 3 | `?type=&search=&start=&end=&category_id=&page=&limit=` |
| GET | `/api/transactions/:id` | 3 | |
| POST | `/api/transactions` | 3 | `type, amount, category_id, date, description` |
| PUT | `/api/transactions/:id` | 3 | sama dengan POST |
| DELETE | `/api/transactions/:id` | 3 | |
| GET | `/api/categories` | 4 | `?type=income\|expense`, termasuk `transaction_count` |
| POST | `/api/categories` | 4 | `name, type, icon, color` |
| PUT | `/api/categories/:id` | 4 | Jenis tidak bisa diubah bila sudah dipakai |
| DELETE | `/api/categories/:id` | 4 | Ditolak (409) bila dipakai, kecuali `?reassign_to=<id>` |
| GET | `/api/reports/summary` | 5 | `?month=` atau `?start=&end=`; total + tren 6 bulan |
| GET | `/api/reports/categories` | 5 | Rincian per kategori + persentase |
| GET | `/api/reports/export` | 5 | File CSV untuk periode terpilih |

## Aturan data

- `amount` selalu positif (rupiah, tanpa desimal); arah transaksi disimpan di kolom `type`.
- Saldo = seluruh pemasukan − seluruh pengeluaran. Ringkasan bulanan memakai bulan yang ditampilkan.
- Kategori harus milik pengguna yang sama dan jenisnya sama dengan transaksi.
- Kategori yang masih dipakai tidak pernah terhapus diam-diam (FK `ON DELETE RESTRICT` + alur pemindahan).
- Semua query difilter dengan `user_id` dari token, jadi pengguna tidak bisa membaca data orang lain.
- Zona waktu aplikasi: Asia/Jakarta.
