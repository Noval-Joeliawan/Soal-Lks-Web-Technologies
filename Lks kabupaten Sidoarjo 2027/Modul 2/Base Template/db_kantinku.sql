-- Adminer 4.8.1 MySQL 8.0.46-0ubuntu0.22.04.6 dump

SET NAMES utf8;
SET time_zone = '+00:00';
SET foreign_key_checks = 0;
SET sql_mode = 'NO_AUTO_VALUE_ON_ZERO';

SET NAMES utf8mb4;

DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(100) NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_categories_user` (`user_id`),
  CONSTRAINT `fk_categories_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `categories` (`id`, `title`, `user_id`, `created_at`) VALUES
(1,	'Makanan Berat',	1,	'2026-12-11 22:43:28'),
(2,	'Minuman',	1,	'2026-12-11 22:43:28'),
(3,	'Jajanan & Snack',	1,	'2026-12-11 22:43:28');

DROP TABLE IF EXISTS `detail_transactions`;
CREATE TABLE `detail_transactions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `transaction_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `qty` int unsigned NOT NULL,
  `unit_price` int unsigned NOT NULL,
  `discount` bigint unsigned NOT NULL DEFAULT '0' COMMENT 'Diskon dinamis per item (opsional)',
  `subtotal` bigint unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_detail_transaction` (`transaction_id`),
  KEY `fk_detail_product` (`product_id`),
  CONSTRAINT `fk_detail_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_detail_transaction` FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_detail_qty` CHECK ((`qty` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `detail_transactions` (`id`, `transaction_id`, `product_id`, `qty`, `unit_price`, `discount`, `subtotal`) VALUES
(3,	2,	1,	2,	12000,	0,	24000),
(4,	2,	4,	1,	4000,	0,	4000);

DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `unit_price` int unsigned NOT NULL,
  `category_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `created_date` date NOT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_products_category` (`category_id`),
  KEY `fk_products_user` (`user_id`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_products_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `products` (`id`, `title`, `unit_price`, `category_id`, `user_id`, `created_date`, `is_deleted`) VALUES
(1,	'Nasi Goreng Kantin',	12000,	1,	1,	'2026-12-12',	0),
(2,	'Mie Ayam Bakso',	14000,	1,	1,	'2026-12-12',	0),
(3,	'Soto Ayam Lamongan',	13000,	1,	1,	'2026-12-12',	0),
(4,	'Es Teh Manis',	4000,	2,	1,	'2026-12-12',	0),
(5,	'Es Jeruk Segar',	5000,	2,	1,	'2026-12-12',	0),
(6,	'Air Mineral 600ml',	3500,	2,	1,	'2026-12-12',	0),
(7,	'Roti Bakar Cokelat',	8000,	3,	1,	'2026-12-12',	0),
(8,	'Risoles Mayo (2 pcs)',	6000,	3,	1,	'2026-12-12',	0);

DROP TABLE IF EXISTS `stock`;
CREATE TABLE `stock` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,
  `stock` int NOT NULL COMMENT 'Nilai positif = stok masuk/awal, negatif = pengurangan transaksi',
  `date` date NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_stock_product` (`product_id`),
  CONSTRAINT `fk_stock_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `stock` (`id`, `product_id`, `stock`, `date`) VALUES
(11,	1,	30,	'2026-12-12'),
(12,	2,	25,	'2026-12-12'),
(13,	3,	20,	'2026-12-12'),
(14,	4,	50,	'2026-12-12'),
(15,	5,	40,	'2026-12-12'),
(16,	6,	60,	'2026-12-12'),
(17,	7,	25,	'2026-12-12'),
(18,	8,	35,	'2026-12-12'),
(19,	1,	-2,	'2026-12-12'),
(20,	4,	-1,	'2026-12-12');

DROP TABLE IF EXISTS `transactions`;
CREATE TABLE `transactions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `invoice_code` varchar(50) NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `subtotal` bigint unsigned NOT NULL,
  `discount` bigint unsigned NOT NULL DEFAULT '0' COMMENT 'Variabel dinamis diisi user saat transaksi',
  `total_amount` bigint unsigned NOT NULL,
  `paid_amount` bigint unsigned NOT NULL,
  `change_amount` bigint unsigned NOT NULL DEFAULT '0',
  `payment_method` enum('TUNAI','QRIS') NOT NULL DEFAULT 'TUNAI',
  `transaction_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `invoice_code` (`invoice_code`),
  KEY `fk_transactions_user` (`user_id`),
  CONSTRAINT `fk_transactions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_transactions_paid` CHECK ((`paid_amount` >= `total_amount`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `transactions` (`id`, `invoice_code`, `user_id`, `subtotal`, `discount`, `total_amount`, `paid_amount`, `change_amount`, `payment_method`, `transaction_date`) VALUES
(2,	'INV-20261212-0001',	1,	28000,	3000,	25000,	50000,	25000,	'TUNAI',	'2026-12-12 05:44:22');

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(150) NOT NULL,
  `username` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL COMMENT 'Hash Bcrypt / Argon2id',
  `token` varchar(255) DEFAULT NULL COMMENT 'Hash SHA-256 Bearer Token untuk CI4 / custom API',
  `role` enum('kasir') NOT NULL DEFAULT 'kasir',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `users` (`id`, `nama`, `username`, `password`, `token`, `role`, `created_at`) VALUES
(1,	'Rani Pratama',	'kasir1',	'$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',	NULL,	'kasir',	'2026-12-11 22:43:18');

-- 2026-12-15 21:54:31
