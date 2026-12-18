# Aplikasi Booking Hotel ALVERIC (UPRAK Security Basis Data - MD5 & Hash)

Situs booking hotel berbasis web (Next.js + MySQL). Situs publik menampilkan Stay, Pengalaman, Dine, Wellness, Meeting & Events, Penawaran, Pesan, dan Ubah/Batalkan Reservasi dengan tampilan hitam-emas Alveric.

## Cara menjalankan (Laragon + Next.js)
1. Laragon -> **Start All**
2. HeidiSQL -> import `database.sql` (menghapus & membuat ulang tabel)
3. Terminal di folder proyek: `npm install` (sekali saja), lalu `npm run dev`
4. Situs tamu: `http://localhost:3000` | Login staff: `http://localhost:3000/login`
5. Akun: `admin / admin123`, `petugas / petugas123`, `manager / manager123`

Foto ilustrasi kamar, restoran, spa, acara, dan hero bersumber dari Unsplash dan disimpan lokal di `public/images` agar halaman tidak bergantung pada layanan gambar eksternal.

## Alur booking
Tamu (tanpa login) -> pilih tanggal di beranda -> `/pesan` menampilkan kamar yang kosong (dicek bentrok tanggal) -> isi data -> dapat kode `ALV-XXXXXX` -> bisa cek/batalkan di `/cek` (kode + email).
Petugas: Konfirmasi -> Check-in (kamar jadi *terisi*) -> Check-out (kamar jadi *tersedia*), lalu input pembayaran.

Saat memesan, tamu dapat memilih tunai, transfer bank, atau kartu debit/kredit. Pilihan dicatat sebagai preferensi reservasi; situs ini belum memproses pembayaran daring. Petugas mengonfirmasi pembayaran secara langsung.

Jika database yang sudah ada tidak ingin diimpor ulang, tambahkan kolom preferensi pembayaran dengan menjalankan:
`ALTER TABLE reservasi ADD COLUMN metode_pembayaran ENUM('tunai','transfer','kartu') NOT NULL DEFAULT 'tunai';`

## Hak akses (3 role)
- **admin**: tambah/edit/hapus kamar; hapus reservasi & pembayaran; melihat daftar dan menambah akun pengguna di `/pengguna`
- **petugas**: proses reservasi (konfirmasi, check-in, check-out, batal), ubah status kamar, input pembayaran
- **manager**: hanya melihat dashboard, laporan, kamar, reservasi, dan pembayaran

Dashboard menampilkan jadwal kedatangan dan keberangkatan hari ini. Dari halaman login staff, gunakan tautan **Kembali ke beranda** untuk melihat situs publik.

## MD5 dan hash
- **Hash** = mengubah data (password) menjadi deretan karakter tetap yang tidak bisa dikembalikan ke teks asal.
- **MD5** = algoritma hash 32 karakter heksadesimal.
- **Penyimpanan:** di `database.sql` password disimpan lewat `MD5('admin123')`, jadi kolom `password` berisi hash, bukan plaintext.
- **Login (`app/login/page.js`):** password yang diketik di-hash dengan `md5()` (`lib/auth.js`), lalu dicocokkan dengan hash di database.
- **Catatan:** MD5 hanya untuk demonstrasi; aplikasi nyata memakai Argon2id/bcrypt/scrypt.

## Pengujian keamanan database
`SELECT username, password, MD5('admin123') AS hash_asli FROM users WHERE username='admin';`
Hash admin: `0192023a7bbd73250516f069df18b500` (tidak ada tulisan `admin123` di tabel).
