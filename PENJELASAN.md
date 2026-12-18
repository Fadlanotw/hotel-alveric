# Aplikasi Booking Hotel ALVERIC (PostgreSQL - MD5 & Hash)

Situs booking hotel berbasis web (Next.js + PostgreSQL). Situs publik menampilkan Stay, Pengalaman, Dine, Wellness, Meeting & Events, Penawaran, Pesan, dan Ubah/Batalkan Reservasi dengan tampilan hitam-emas Alveric.

## Menyiapkan database PostgreSQL
1. Buat proyek PostgreSQL di Neon (paket Free tersedia tanpa kartu kredit).
2. Salin connection string pooled dari Neon. Jalankan isi `database.sql` lewat SQL Editor Neon. Skrip ini menghapus tabel dengan nama yang sama; gunakan hanya pada database baru atau setelah backup.
3. Buat `.env.local` di folder proyek:
   ```
   DATABASE_URL="connection-string-dari-Neon"
   SESSION_SECRET="string-acak-panjang"
   ```
   Buat secret dengan `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Jangan commit `.env.local`.
4. Jalankan `npm install`, lalu `npm run dev`.
5. Situs tamu: `http://localhost:3000` | Login staf: `http://localhost:3000/login`
6. Akun demo: `admin / admin123`, `petugas / petugas123`, `manager / manager123`.

## Deploy ke Vercel
Tambahkan `DATABASE_URL` (pooled connection string Neon) dan `SESSION_SECRET` sebagai Environment Variables pada proyek Vercel untuk Production, Preview, dan Development, lalu redeploy. Jangan gunakan `localhost` untuk database deployment.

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
