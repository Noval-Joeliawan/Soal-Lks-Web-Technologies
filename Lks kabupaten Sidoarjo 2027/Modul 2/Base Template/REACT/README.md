# KANTINKU — Template React

Konversi desain statis dari `TemplateHtml` ke struktur komponen React (Vite).

## Menjalankan preview

```bash
npm install
npm run dev
```

Halaman yang tersedia di `src/pages`:

- `Login.jsx` — desain halaman masuk kasir.
- `Dashboard.jsx` — desain kasir/POS dan keranjang pembayaran.
- `Products.jsx` — desain master produk dan stok.
- `History.jsx` — desain riwayat pembayaran.

URL halaman saat `npm run dev`:

- `/` — redirect ke `/login` (halaman awal).
- `/login` — halaman masuk kasir.
- `/kasir` — Dashboard / Kasir POS.
- `/products` — Produk & Stok.
- `/history` — Riwayat Pembayaran.

`App.tsx` berisi routing lengkap untuk seluruh halaman. `AppEmpty.tsx` adalah versi tanpa routing untuk preview desain manual. `src/services/api.js` sengaja tidak berisi konfigurasi atau request API.
