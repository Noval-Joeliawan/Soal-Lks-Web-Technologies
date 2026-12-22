# Rangkuman Query MySQL 8 & Spesifikasi Autentikasi — KANTINKU

Dokumen ini berisi rancangan skema database **MySQL 8** untuk aplikasi kasir kantin sekolah **KANTINKU** (1 role akses: `kasir`), lengkap dengan Primary Key, Foreign Key (relasi antartabel), data awal (`INSERT`), query transaksi + stok + riwayat pembayaran, serta spesifikasi enkripsi dan Bearer Token untuk **CodeIgniter 4**, **Laravel 10**, dan **Laravel 11**.

---

## 1. Deskripsi Enkripsi & Dukungan Bearer Token (Open API)

| Komponen | Algoritma / Mekanisme | Dukungan Framework |
| :--- | :--- | :--- |
| **Password User** | **Bcrypt** (`$2y$10$...`) atau **Argon2id** (`$argon2id$...`) melalui `password_hash($pass, PASSWORD_BCRYPT)` / `Hash::make()`. Bersifat *one-way hash* dengan *salt* otomatis. | Bawaan **CI 4** (`password_hash`/`password_verify`), **Laravel 10**, dan **Laravel 11** (`Hash::make` / `Hash::check`). |
| **API Bearer Token** | **Random Token 256-bit** (`bin2hex(random_bytes(32))` atau `Str::random(40)`), disimpan di database dalam bentuk hash **SHA-256** (`hash('sha256', $token)`). Client menerima *plain token* sekali saat login. | **Laravel 10 & 11**: gunakan **Laravel Sanctum** (`personal_access_tokens` + `HasApiTokens`) atau kolom `users.token` (SHA-256).<br>**CI 4**: simpan hash SHA-256 di `users.token` dan validasi via *Auth Filter* membaca header `Authorization: Bearer <token>`. |
| **Header Open API** | `Accept: application/json`<br>`Authorization: Bearer <plain_text_token>` | Kompatibel penuh dengan Postman, Swagger/OpenAPI 3.0 (`securitySchemes: bearerAuth`), dan Axios/Fetch di frontend. |

> **Catatan Keamanan:** Jangan pernah menyimpan password mentah (*plaintext*) atau menaruh token statis di kode sumber frontend. Saat `logout`, hapus/kosongkan token (`token = NULL` atau `$request->user()->currentAccessToken()->delete()`).

---

## 2. Query `CREATE DATABASE` & `CREATE TABLE` (MySQL 8)

Seluruh tabel memiliki **Primary Key (`id`)** dan **Foreign Key** dengan engine `InnoDB` serta charset `utf8mb4_unicode_ci`.

```sql
CREATE DATABASE IF NOT EXISTS kantinku_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kantinku_db;

-- 1. Tabel users (1 role: kasir)
CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(150) NOT NULL,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL COMMENT 'Hash Bcrypt / Argon2id',
  token VARCHAR(255) NULL COMMENT 'Hash SHA-256 Bearer Token untuk CI4 / custom API',
  role ENUM('kasir') NOT NULL DEFAULT 'kasir',
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Tabel personal_access_tokens (Opsional khusus Laravel 10 / Laravel 11 Sanctum)
CREATE TABLE personal_access_tokens (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tokenable_type VARCHAR(255) NOT NULL,
  tokenable_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  token VARCHAR(64) NOT NULL UNIQUE,
  abilities TEXT NULL,
  last_used_at TIMESTAMP NULL,
  expires_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  INDEX personal_access_tokens_tokenable_index (tokenable_type, tokenable_id)
) ENGINE=InnoDB;

-- 3. Tabel categories (Master Data Kategori)
CREATE TABLE categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_categories_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 4. Tabel products (Master Data Produk)
CREATE TABLE products (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  unit_price INT UNSIGNED NOT NULL,
  category_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  created_date DATE NOT NULL,
  is_deleted TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_products_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 5. Tabel stock (Master & Riwayat Stok Produk)
-- Kolom product_id ditambahkan sebagai Foreign Key agar terelasi ke tabel products
CREATE TABLE stock (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  stock INT NOT NULL COMMENT 'Nilai positif = stok masuk/awal, negatif = pengurangan transaksi',
  date DATE NOT NULL,
  CONSTRAINT fk_stock_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Tabel transactions (Header Transaksi & Pembayaran Kasir)
CREATE TABLE transactions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invoice_code VARCHAR(50) NOT NULL UNIQUE,
  user_id BIGINT UNSIGNED NOT NULL,
  subtotal BIGINT UNSIGNED NOT NULL,
  discount BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Variabel dinamis diisi user saat transaksi',
  total_amount BIGINT UNSIGNED NOT NULL,
  paid_amount BIGINT UNSIGNED NOT NULL,
  change_amount BIGINT UNSIGNED NOT NULL DEFAULT 0,
  payment_method ENUM('TUNAI', 'QRIS') NOT NULL DEFAULT 'TUNAI',
  transaction_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_transactions_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_transactions_paid CHECK (paid_amount >= total_amount)
) ENGINE=InnoDB;

-- 7. Tabel detail_transactions (Rincian Item per Transaksi)
CREATE TABLE detail_transactions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  transaction_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  qty INT UNSIGNED NOT NULL,
  unit_price INT UNSIGNED NOT NULL,
  discount BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Diskon dinamis per item (opsional)',
  subtotal BIGINT UNSIGNED NOT NULL,
  CONSTRAINT fk_detail_transaction
    FOREIGN KEY (transaction_id) REFERENCES transactions(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_detail_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_detail_qty CHECK (qty > 0)
) ENGINE=InnoDB;
```

---

## 3. Query `INSERT` Master Data Awal

```sql
-- 1. Insert User Kasir (password contoh: 'kasir123' dalam format hash Bcrypt)
INSERT INTO users (id, nama, username, password, token, role) VALUES
(1, 'Rani Pratama', 'kasir1', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, 'kasir');

-- 2. Insert Master Categories
INSERT INTO categories (id, title, user_id) VALUES
(1, 'Makanan Berat', 1),
(2, 'Minuman', 1),
(3, 'Jajanan & Snack', 1);

-- 3. Insert Master Products
INSERT INTO products (id, title, unit_price, category_id, user_id, created_date, is_deleted) VALUES
(1, 'Nasi Goreng Kantin', 12000, 1, 1, '2026-12-12', 0),
(2, 'Mie Ayam Bakso', 14000, 1, 1, '2026-12-12', 0),
(3, 'Soto Ayam Lamongan', 13000, 1, 1, '2026-12-12', 0),
(4, 'Es Teh Manis', 4000, 2, 1, '2026-12-12', 0),
(5, 'Es Jeruk Segar', 5000, 2, 1, '2026-12-12', 0),
(6, 'Air Mineral 600ml', 3500, 2, 1, '2026-12-12', 0),
(7, 'Roti Bakar Cokelat', 8000, 3, 1, '2026-12-12', 0),
(8, 'Risoles Mayo (2 pcs)', 6000, 3, 1, '2026-12-12', 0);

-- 4. Insert Master Stock Awal
INSERT INTO stock (product_id, stock, date) VALUES
(1, 30, '2026-12-12'),
(2, 25, '2026-12-12'),
(3, 20, '2026-12-12'),
(4, 50, '2026-12-12'),
(5, 40, '2026-12-12'),
(6, 60, '2026-12-12'),
(7, 25, '2026-12-12'),
(8, 35, '2026-12-12');
```

---

## 4. Query Operasional (Stok, Transaksi, & History Pembayaran)

### A. Cek Daftar Produk Aktif beserta Stok Terkini
```sql
SELECT
  p.id,
  p.title,
  p.unit_price,
  c.title AS category_title,
  COALESCE(SUM(s.stock), 0) AS current_stock
FROM products p
JOIN categories c ON c.id = p.category_id
LEFT JOIN stock s ON s.product_id = p.id
WHERE p.is_deleted = 0
GROUP BY p.id, p.title, p.unit_price, c.title
ORDER BY c.id ASC, p.title ASC;
```

### B. Mencatat Transaksi, Detail, dan Pengurangan Stok (Atomic Transaction)
```sql
START TRANSACTION;

-- 1. Simpan Header Transaksi (contoh: subtotal 28000, discount dinamis 3000 -> total 25000, bayar 50000)
INSERT INTO transactions (
  invoice_code, user_id, subtotal, discount, total_amount, paid_amount, change_amount, payment_method, transaction_date
) VALUES (
  'INV-20261212-0001', 1, 28000, 3000, 25000, 50000, 25000, 'TUNAI', NOW()
);

SET @trx_id = LAST_INSERT_ID();

-- 2. Simpan Detail Transaksi
INSERT INTO detail_transactions (transaction_id, product_id, qty, unit_price, discount, subtotal) VALUES
(@trx_id, 1, 2, 12000, 0, 24000),
(@trx_id, 4, 1, 4000, 0, 4000);

-- 3. Catat Pengurangan Stok ke Tabel stock
INSERT INTO stock (product_id, stock, date) VALUES
(1, -2, CURDATE()),
(4, -1, CURDATE());

COMMIT;
```

### C. History Pembayaran User (Kasir)
```sql
SELECT
  t.id,
  t.invoice_code,
  u.nama AS kasir_nama,
  t.subtotal,
  t.discount,
  t.total_amount,
  t.paid_amount,
  t.change_amount,
  t.payment_method,
  t.transaction_date,
  COUNT(dt.id) AS total_items
FROM transactions t
JOIN users u ON u.id = t.user_id
JOIN detail_transactions dt ON dt.transaction_id = t.id
WHERE t.user_id = ?
GROUP BY
  t.id, t.invoice_code, u.nama, t.subtotal, t.discount,
  t.total_amount, t.paid_amount, t.change_amount, t.payment_method, t.transaction_date
ORDER BY t.transaction_date DESC;
```
