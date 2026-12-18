-- UPRAK Security Basis Data - Aplikasi Booking Hotel Alveric (MD5 & Hash)
-- Import lewat HeidiSQL / phpMyAdmin (Laragon)
CREATE DATABASE IF NOT EXISTS hotel_uprak CHARACTER SET utf8mb4;
USE hotel_uprak;

DROP TABLE IF EXISTS pembayaran;
DROP TABLE IF EXISTS reservasi;
DROP TABLE IF EXISTS kamar;
DROP TABLE IF EXISTS users;

-- Tabel pengguna: password disimpan sebagai hash MD5 (32 karakter), BUKAN teks biasa
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password CHAR(32) NOT NULL,
  role ENUM('admin','petugas','manager') NOT NULL DEFAULT 'petugas'
);

-- Tabel kamar hotel
CREATE TABLE kamar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomor VARCHAR(10) NOT NULL UNIQUE,
  tipe VARCHAR(30) NOT NULL,
  harga INT NOT NULL,
  status ENUM('tersedia','terisi') NOT NULL DEFAULT 'tersedia'
);

-- Password asli: admin123, petugas123, manager123 (disimpan sebagai MD5)
INSERT INTO users (nama, username, password, role) VALUES
('Administrator', 'admin', MD5('admin123'), 'admin'),
('Petugas Resepsionis', 'petugas', MD5('petugas123'), 'petugas'),
('Manager Hotel', 'manager', MD5('manager123'), 'manager');

INSERT INTO kamar (nomor, tipe, harga, status) VALUES
('101','Standard',300000,'tersedia'),
('102','Standard',300000,'terisi'),
('201','Deluxe',500000,'tersedia'),
('202','Deluxe',500000,'tersedia'),
('301','Suite',900000,'terisi'),
('103','Standard',300000,'tersedia'),
('203','Deluxe',500000,'tersedia'),
('302','Suite',900000,'tersedia');

-- Tabel reservasi (booking dari tamu lewat situs publik)
CREATE TABLE reservasi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(12) NOT NULL UNIQUE,
  nama_tamu VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  telepon VARCHAR(30) NOT NULL,
  kamar_id INT NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  jumlah_tamu INT NOT NULL DEFAULT 1,
  permintaan VARCHAR(255) NULL,
  total INT NOT NULL,
  metode_pembayaran ENUM('tunai','transfer','kartu') NOT NULL DEFAULT 'tunai',
  status ENUM('menunggu','dikonfirmasi','check_in','check_out','batal') NOT NULL DEFAULT 'menunggu',
  dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (kamar_id) REFERENCES kamar(id)
);

INSERT INTO reservasi (kode, nama_tamu, email, telepon, kamar_id, check_in, check_out, jumlah_tamu, total, status) VALUES
('ALV-DEMO01','Budi Santoso','budi@example.com','081200000001',2,CURDATE()-INTERVAL 1 DAY,CURDATE()+INTERVAL 1 DAY,2,600000,'check_in'),
('ALV-DEMO02','Rina Wijaya','rina@example.com','081200000002',5,CURDATE()-INTERVAL 2 DAY,CURDATE(),2,1800000,'check_in'),
('ALV-DEMO03','Andi Pratama','andi@example.com','081200000003',3,CURDATE()+INTERVAL 5 DAY,CURDATE()+INTERVAL 7 DAY,2,1000000,'menunggu');

-- Tabel pembayaran
CREATE TABLE pembayaran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_tamu VARCHAR(100) NOT NULL,
  kamar_id INT NULL,
  reservasi_id INT NULL,
  jumlah INT NOT NULL,
  metode ENUM('tunai','transfer','kartu') NOT NULL DEFAULT 'tunai',
  tanggal DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  user_id INT NULL,
  FOREIGN KEY (kamar_id) REFERENCES kamar(id) ON DELETE SET NULL,
  FOREIGN KEY (reservasi_id) REFERENCES reservasi(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

INSERT INTO pembayaran (nama_tamu, kamar_id, reservasi_id, jumlah, metode, user_id) VALUES
('Budi Santoso', 2, 1, 600000, 'tunai', 2),
('Rina Wijaya', 5, 2, 1800000, 'transfer', 2);
