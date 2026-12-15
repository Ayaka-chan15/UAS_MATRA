# MATRA-FINAL

Sistem pengelolaan alokasi dan penggunaan ruangan Rumpun Matematika FMIPA UNJ. Laravel 12, Blade, HTML/CSS/JavaScript murni (tanpa framework JavaScript). Fondasi MATRAS, fitur tambahan dari UAS_MATRA-revisi.

**Pengguna versi Revisi:** ikuti [panduan upgrade aman](docs/FINAL.md#upgrade-dari-uas_matra-revisi). Pertahankan database, APP_KEY, dan akun lama. Jangan jalankan `migrate:fresh`, `db:seed`, atau `key:generate` terhadap instalasi lama. Kedua belas migrasi sama dengan versi Revisi; tidak ada migrasi tambahan yang dibuat.

## Instalasi baru (database baru khusus MATRA)

1. Pastikan PHP >= 8.2, Composer, dan ekstensi PHP Laravel serta driver database tersedia.
2. Jalankan `composer install`.
3. Salin `.env.example` ke `.env`, konfigurasi database baru dan `APP_URL`, lalu jalankan `php artisan key:generate` (hanya untuk instalasi baru).
4. Jalankan `php artisan migrate`. Untuk database baru, buat Admin melalui `php artisan db:seed --class=AdminSeeder` dengan `SEED_ADMIN_EMAIL` dan `SEED_ADMIN_PASSWORD` yang sudah diatur.
5. Jalankan `php artisan serve`, dan pada terminal terpisah `php artisan schedule:work`. Buka http://127.0.0.1:8000.

Frontend aktif berada di `resources/views/frontend/` (view halaman, layout, dan komponen bersama) serta `public/assets/` (stylesheet dan modul JavaScript). Tidak perlu menjalankan npm untuk halaman MATRA. `composer run setup` hanya menyiapkan dependensi dan `.env` jika belum ada; lakukan konfigurasi, migrasi dan pembuatan key dengan langkah yang sesuai jenis instalasi.

## Fitur dan aturan bisnis

- Alokasi rutin satu semester (tanggal efektif), validasi bentrokan ruangan/dosen, dan pembatalan jadwal salah input oleh Admin tanpa menghapus sejarah. Tidak ada edit jadwal kuliah.
- PJ mengklaim/melepas slot rutin dan mengajukan peminjaman slot dilepas atau ruang kosong tanpa jadwal; persetujuan tetap oleh Admin.
- Status efektif dan scheduler: `PENDING_CONFIRMATION`, `CONFIRMED`, `AVAILABLE`, `RESERVED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`. Batas klaim H-1 pukul 23:59:59 WIB. Status waktu tidak membuktikan kehadiran fisik.
- Kalender publik mingguan, pencarian interval, detail ruang dan pengajuan, monitoring, kalender konflik harian Admin, audit log, reset/ganti password, gedung/lantai.
- Session/CSRF, middleware role pada halaman dan API, lock ruangan dalam transaksi alokasi.

## Pengujian dan deployment

`php artisan config:clear` lalu `php artisan test` menjalankan tes Laravel dengan SQLite in-memory yang dipaksa oleh phpunit.xml dan guard pengujian. Tes concurrency dan browser E2E memerlukan database demo terisolasi. Hasil pemeriksaan serta batasannya ada di [docs/FINAL.md](docs/FINAL.md). Contoh konfigurasi production ada di `deploy/`.

**Belum terverifikasi sebagai production-ready:** pemeriksaan sintaks dan smoke test browser dengan API tiruan berhasil, tetapi runtime Laravel/PHPUnit, E2E terhadap server, dan pengujian paralel MySQL perlu dijalankan di lingkungan lengkap. SMTP diperlukan untuk reset password melalui email.
