-- FinNote — skema database MySQL 8
-- Jalankan: mysql -u root -p < database/schema.sql   (atau: npm run db:init)

CREATE DATABASE IF NOT EXISTS finnote
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE finnote;

-- Anggota 1 — Authentication & User
CREATE TABLE IF NOT EXISTS users (
  user_id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(100)  NOT NULL,
  email          VARCHAR(191)  NOT NULL,
  password_hash  VARCHAR(255)  NOT NULL,
  token_version  INT UNSIGNED  NOT NULL DEFAULT 0, -- dinaikkan saat logout agar token lama tidak berlaku
  created_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- Anggota 4 — Category
CREATE TABLE IF NOT EXISTS categories (
  category_id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id        INT UNSIGNED  NOT NULL,
  category_name  VARCHAR(50)   NOT NULL,
  type           ENUM('income','expense') NOT NULL,
  icon           VARCHAR(40)   NOT NULL DEFAULT 'ellipsis',
  color          CHAR(7)       NOT NULL DEFAULT '#967BE5',
  created_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_categories_user_name_type (user_id, category_name, type),
  CONSTRAINT fk_categories_user FOREIGN KEY (user_id)
    REFERENCES users (user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Anggota 3 — Transaction (dibaca juga oleh Dashboard & Report)
CREATE TABLE IF NOT EXISTS transactions (
  transaction_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id        INT UNSIGNED    NOT NULL,
  category_id    INT UNSIGNED    NOT NULL,
  amount         BIGINT UNSIGNED NOT NULL,           -- rupiah, selalu positif
  type           ENUM('income','expense') NOT NULL,  -- arah transaksi disimpan terpisah dari nominal
  description    VARCHAR(255)    NULL,
  date           DATE            NOT NULL,
  created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_transactions_user_date (user_id, date),
  KEY idx_transactions_category (category_id),
  CONSTRAINT chk_transactions_amount CHECK (amount > 0),
  CONSTRAINT fk_transactions_user FOREIGN KEY (user_id)
    REFERENCES users (user_id) ON DELETE CASCADE,
  -- RESTRICT: kategori yang masih dipakai tidak bisa terhapus diam-diam
  CONSTRAINT fk_transactions_category FOREIGN KEY (category_id)
    REFERENCES categories (category_id) ON DELETE RESTRICT
) ENGINE=InnoDB;
