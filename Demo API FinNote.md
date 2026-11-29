# Demo POST dan GET FinNote

Jalankan dari folder utama proyek di **Git Bash**, setelah dependensi terpasang. Gunakan dua terminal supaya demo memiliki SQLite di memori sendiri.

**Terminal 1**

```bash
PORT=43139 DB_PATH=:memory: JWT_SECRET=finnote-terminal-demo-local npm start
```

**Terminal 2**

```bash
API=http://localhost:43139/api
TOKEN=$(curl -fsS "$API/auth/register" --json \
  "{\"name\":\"Demo Terminal\",\"email\":\"demo-$RANDOM@finnote.test\",\"password\":\"demo-12345\"}" |
  node -p "JSON.parse(require('node:fs').readFileSync(0)).data.token")

CATEGORY_ID=$(curl -fsS "$API/categories?type=expense" -H "Authorization: Bearer $TOKEN" |
  node -p "JSON.parse(require('node:fs').readFileSync(0)).data.find(c => c.name === 'Belanja').id")
```

## POST menyimpan transaksi

Handler `router.post('/')` ada di [transactions.routes.js](src/server/modules/transactions/transactions.routes.js#L98). Backend memvalidasi data, menjalankan `INSERT INTO transactions`, lalu mengembalikan transaksi baru.

```bash
PAYLOAD="{\"type\":\"expense\",\"amount\":65000,\"category_id\":$CATEGORY_ID,\"date\":\"2026-11-08\",\"description\":\"Makan siang\"}"
curl -sS -i "$API/transactions" \
  -H "Authorization: Bearer $TOKEN" \
  --json "$PAYLOAD"
```

Cuplikan keluaran aktual

```text
HTTP/1.1 201 Created

{"data":{"id":1,"type":"expense","amount":65000,"description":"Makan siang","date":"2026-11-08",...}}
```

## GET membaca transaksi yang sama

Handler `router.get('/:id')` ada di [transactions.routes.js](src/server/modules/transactions/transactions.routes.js#L91). Handler mencari transaksi berdasarkan ID dan pengguna yang sedang masuk.

Ganti `1` jika respons POST memberikan ID yang berbeda.

```bash
curl -sS -i "$API/transactions/1" \
  -H "Authorization: Bearer $TOKEN"
```

Cuplikan keluaran aktual

```text
HTTP/1.1 200 OK

{"data":{"id":1,"type":"expense","amount":65000,"description":"Makan siang","date":"2026-11-08",...}}
```

Kedua respons berisi ID dan nominal yang sama. Ini menunjukkan bahwa transaksi yang dibuat lewat POST bisa dibaca kembali lewat GET.
