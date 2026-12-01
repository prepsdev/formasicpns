-- Splits formasi.pendidikan ("A | B | C") into one row per value for fast search/filter.
USE cpns;
DROP TABLE IF EXISTS formasi_pendidikan;
CREATE TABLE formasi_pendidikan (
  formasi_id INT UNSIGNED NOT NULL,
  pendidikan VARCHAR(255) NOT NULL,
  PRIMARY KEY (formasi_id, pendidikan),
  KEY idx_pendidikan (pendidikan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO formasi_pendidikan (formasi_id, pendidikan)
SELECT f.id, TRIM(j.p)
FROM formasi f,
JSON_TABLE(
  CONCAT('["', REPLACE(REPLACE(REPLACE(f.pendidikan, '\\', '\\\\'), '"', '\\"'), '|', '","'), '"]'),
  '$[*]' COLUMNS (p VARCHAR(255) PATH '$')
) j
WHERE f.pendidikan IS NOT NULL AND TRIM(j.p) <> '';
