# Template-HTML-CSS-KANTINKU

Template statis HTML, CSS, dan JavaScript murni untuk menunjang kerangka soal LKS Teknologi Web tema **Kasir Kantin Sekolah (KANTINKU)** dengan 1 role akses (`kasir`), mengacu pada pola `Soal_LKS_Kabupaten_Nganjuk_2026.pdf`.

## Struktur Berkas

- `login.html` — Halaman login kasir (`username`, `password`)
- `kasir.html` — Halaman utama POS kasir (filter kategori, cari produk, keranjang, input **diskon dinamis**, pembayaran & kembalian)
- `stok.html` — Halaman daftar produk & stok terkini + modal tambah stok masuk
- `riwayat.html` — Halaman riwayat pembayaran kasir + modal detail transaksi
- `css/styles.css` — *Design system* terpusat (palet, tipografi, grid POS, tabel, modal, responsif 360–1280 px)
- `js/app.js` — Simulasi interaktif template statis (*vanilla JS*)
- `assets/kantinku-logo.png` — Logo resmi **KANTINKU**

## Pemetaan Template ke Komponen React (Untuk Peserta)

| Berkas Template | Komponen React Target | Keterangan |
| :--- | :--- | :--- |
| `login.html` | `pages/LoginPage.jsx` | Form login kasir, simpan Bearer token ke `localStorage` |
| `kasir.html` | `pages/KasirPage.jsx` | Ambil `categories` & `products`, kelola keranjang, diskon dinamis, kirim `POST /api/transactions` |
| `stok.html` | `pages/StokPage.jsx` | Tampilkan stok produk & modal `POST /api/stock` |
| `riwayat.html` | `pages/RiwayatPage.jsx` | Tampilkan history pembayaran `GET /api/transactions` & detail transaksi |
| `css/styles.css` | `src/styles/global.css` | Pertahankan kelas CSS agar tampilan konsisten |

## Rangkuman Database MySQL 8

Lihat file [`../code.md`](../code.md) untuk query lengkap `CREATE TABLE`, `INSERT` master data (`users`, `categories`, `products`, `stock`), query transaksi + pengurangan stok + history pembayaran, serta spesifikasi enkripsi dan **Bearer Token** untuk **CI 4**, **Laravel 10**, dan **Laravel 11**.
