-- Virtual Tour Baruppu' — database schema (MySQL 8 / MariaDB 10.4+)
-- mysql -u root -p < db/schema.sql
CREATE DATABASE IF NOT EXISTS db_wisata CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_wisata;

CREATE TABLE IF NOT EXISTS admin (
  id_admin   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username   VARCHAR(50)  NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL COMMENT 'bcrypt hash'
);

CREATE TABLE IF NOT EXISTS tb_panorama (
  id_panorama INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama_lokasi VARCHAR(120) NOT NULL,
  deskripsi   TEXT NULL,
  gambar      VARCHAR(255) NOT NULL COMMENT 'file name in public/images',
  urutan      INT UNSIGNED NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS tb_tradisi (
  id_tradisi   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama_tradisi VARCHAR(120) NOT NULL,
  deskripsi    TEXT NULL,
  gambar       VARCHAR(255) NOT NULL,
  panorama     VARCHAR(255) NOT NULL COMMENT 'gambar of the panorama this hotspot sits in',
  posisi_x     DOUBLE NOT NULL,
  posisi_y     DOUBLE NOT NULL,
  posisi_z     DOUBLE NOT NULL,
  INDEX (panorama)
);

CREATE TABLE IF NOT EXISTS testimoni (
  id_testimoni   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama           VARCHAR(80) NOT NULL,
  komentar       TEXT NOT NULL,
  rating         TINYINT UNSIGNED NOT NULL DEFAULT 5,
  feedback_admin TEXT NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
