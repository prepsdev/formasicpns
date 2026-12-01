-- Dataset metadata (from formasi.json "diperbarui" / "sumber").
USE cpns;
CREATE TABLE IF NOT EXISTS formasi_meta (
  `key` VARCHAR(64) PRIMARY KEY,
  `value` VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

REPLACE INTO formasi_meta (`key`, `value`) VALUES
  ('diperbarui', '2026-12-01T11:05:05+00:00'),
  ('sumber', 'SSCASN BKN (sscasn.bkn.go.id)');
