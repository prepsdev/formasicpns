CREATE TABLE IF NOT EXISTS sesi_test (
  id CHAR(36) PRIMARY KEY,
  nama VARCHAR(60) NOT NULL,
  metode ENUM('simulasi','pembelajaran') NOT NULL,
  mulai_at DATETIME NOT NULL,
  selesai_at DATETIME NULL,
  skor_twk SMALLINT NULL,
  skor_tiu SMALLINT NULL,
  skor_tkp SMALLINT NULL,
  KEY idx_mulai (mulai_at)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sesi_soal (
  sesi_id CHAR(36) NOT NULL,
  nomor TINYINT UNSIGNED NOT NULL,
  soal_id INT NOT NULL,
  urutan_opsi CHAR(5) NOT NULL,
  jawaban CHAR(1) NULL,
  dijawab_at DATETIME NULL,
  PRIMARY KEY (sesi_id, nomor),
  CONSTRAINT fk_sesi_soal_sesi FOREIGN KEY (sesi_id) REFERENCES sesi_test (id) ON DELETE CASCADE,
  CONSTRAINT fk_sesi_soal_soal FOREIGN KEY (soal_id) REFERENCES soal (id)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
