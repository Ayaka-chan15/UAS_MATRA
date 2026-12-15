# MATRA — Sistem Peminjaman Ruang dan Laboratorium

MATRA membantu mahasiswa dan dosen Rumpun Matematika FMIPA Universitas Negeri Jakarta memeriksa penggunaan ruang kuliah dan laboratorium komputer. Jika kelas tidak menggunakan alokasinya, penanggung jawab (PJ) mata kuliah dapat melepas ruang agar PJ lain dapat mengajukan peminjaman. Admin meninjau pengajuan dan menetapkan alokasi.

Proyek akhir mata kuliah **Perancangan dan Pemrograman Web** ini menggunakan Laravel 12, Blade, CSS, JavaScript, serta MySQL atau MariaDB. Data demonstrasi menggunakan ruang simulasi.

## 1. Fitur dan hak akses

| Pengguna | Kegiatan |
| --- | --- |
| Publik | Mencari ruang berdasarkan jenis, tanggal, dan waktu. Melihat fasilitas, detail ruang, dan kalender mingguan tanpa login. |
| PJ | Melihat penugasan, mengonfirmasi atau melepas pertemuan, mengajukan peminjaman, membatalkan pengajuan yang masih menunggu, dan memeriksa keputusan Admin. |
| Admin | Mengelola akun, mata kuliah, dosen, ruangan, dan penugasan PJ. Membuat atau membatalkan jadwal mingguan, memeriksa konflik, meninjau pengajuan, dan membaca riwayat aktivitas. |

Batas konfirmasi pertemuan adalah **H-1 pukul 23.59.59 WIB**. Sistem membuka kembali slot yang tidak dikonfirmasi setelah batas waktu. PJ masih dapat melepas pertemuan yang sudah dikonfirmasi sebelum kelas dimulai. Pengajuan yang menunggu keputusan belum menjamin alokasi. Saat Admin menyetujui peminjaman, sistem mencadangkan slot dan menolak pengajuan lain yang bersaing untuk slot tersebut.

## 2. Akun demo server

Gunakan alamat server demo yang dibagikan tim dan buka halaman login sesuai peran. Alamat dan kata sandi berikut khusus untuk demonstrasi dengan data simulasi.

| Peran | Halaman | Email | Kata sandi |
| --- | --- | --- | --- |
| Admin | `/loginAdmin.html` | `admin@matra.test` | `adminmatra` |
| PJ 1 | `/loginPJ.html` | `pj1@matra.test` | `password` |
| PJ 2 | `/loginPJ.html` | `pj2@matra.test` | `CfNffGkrPmJHbbrv6S!rUUAX` |

**Contoh demonstrasi lintas peran**

1. Buka tiga profil peramban terpisah agar sesi Admin, PJ 1, dan PJ 2 tidak saling menggantikan.
2. Sebagai PJ 1, pilih pertemuan mendatang yang masih dapat dikonfirmasi. Konfirmasikan, lalu lepas ruang sebelum pertemuan dimulai.
3. Sebagai PJ 2, cari ruang pada tanggal dan jam tersebut. Ajukan peminjaman untuk mata kuliah yang menjadi tanggung jawab PJ 2.
4. Sebagai Admin, periksa pengajuan dan setujui jika tidak ada konflik.
5. Buka riwayat pengajuan PJ 2 dan kalender publik untuk memeriksa hasil alokasi.

Jangan memasukkan data pribadi ke server demo atau memakai ulang kata sandi demo di sistem lain. Untuk instalasi lokal, tentukan kata sandi sendiri saat konfigurasi di bawah.

## 3. Kebutuhan perangkat lunak

| Komponen | Kebutuhan |
| --- | --- |
| PHP | PHP 8.2 atau lebih baru dalam seri 8.x, dengan ekstensi Laravel dan `pdo_mysql`. Periksa dependensi melalui Composer. |
| Composer | Composer 2 untuk memasang dependensi dari [composer.lock](composer.lock). |
| Basis data | MySQL atau MariaDB. Di Windows, MariaDB bawaan XAMPP dapat digunakan dengan driver `mysql`. |
| Git dan peramban | Git untuk menyalin repositori dan peramban modern dengan JavaScript serta cookie aktif. |
| Pengujian | Ekstensi PHP `pdo_sqlite` dan `sqlite3` untuk pengujian otomatis dengan SQLite di memori. |

Halaman MATRA memakai templat di [resources/views/frontend](resources/views/frontend) dan aset siap pakai di [public/assets](public/assets). Halaman ini dapat dijalankan tanpa npm atau server Vite.

## 4. Instalasi dan konfigurasi lokal

Langkah berikut untuk **instalasi baru**. Jika MATRA sudah berjalan, ikuti [pembaruan instalasi lama](#pembaruan-instalasi-lama).

### Salin proyek dan pasang dependensi

Pastikan Git, PHP, dan Composer dapat dipanggil melalui terminal. Contoh berikut menggunakan PowerShell.

```powershell
git clone --branch main https://github.com/Ayaka-chan15/UAS_MATRA.git
Set-Location UAS_MATRA
composer install
composer check-platform-reqs
Copy-Item .env.example .env
```

### Siapkan basis data

Jalankan layanan MySQL atau MariaDB. Buat basis data kosong melalui klien SQL atau tab SQL di phpMyAdmin.

```sql
CREATE DATABASE uas_matra CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Edit `.env` lokal. Ganti pengaturan SQLite bawaan, aktifkan baris koneksi yang masih dikomentari, dan isi parameter di dalam tanda `<...>` dengan nilai milik Anda. Pastikan setiap variabel hanya muncul sekali.

```dotenv
APP_ENV=local
APP_URL=http://127.0.0.1:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=uas_matra
DB_USERNAME="<pengguna database lokal>"
DB_PASSWORD="<kata sandi database lokal>"

SEED_ADMIN_EMAIL=admin@matra.test
SEED_ADMIN_PASSWORD="<kata sandi admin lokal>"
SEED_DEMO_DATA=true
SEED_PJ_PASSWORD="<kata sandi awal PJ lokal>"
```

Tambahkan `SEED_PJ_PASSWORD` jika belum ada. Gunakan kata sandi lokal yang unik dan simpan `.env` hanya di komputer Anda. Untuk mengirim tautan pemulihan melalui email, atur SMTP di lingkungan terkait. Konfigurasi bawaan `MAIL_MAILER=log` mencatat pesan di log lokal.

### Buat kunci aplikasi dan isi data awal

Periksa kembali nama basis data tujuan sebelum menjalankan migrasi.

```powershell
php artisan key:generate
php artisan config:clear
php artisan migrate --seed
php artisan migrate:status
```

[DatabaseSeeder](database/seeders/DatabaseSeeder.php) menjalankan [AdminSeeder](database/seeders/AdminSeeder.php). Jika `SEED_DEMO_DATA=true` di lingkungan `local` atau `testing`, [DemoDataSeeder](database/seeders/DemoDataSeeder.php) juga membuat ruang simulasi, mata kuliah, dosen, dua akun PJ, penugasan, jadwal, dan contoh pengajuan.

Kedua akun PJ lokal menggunakan alamat email pada tabel demo dan **satu kata sandi awal** dari `SEED_PJ_PASSWORD`. Ubah kata sandi masing-masing melalui dasbor. Setelah pengisian data selesai, atur `SEED_DEMO_DATA=false`, hapus nilai kata sandi seeder dari `.env`, lalu jalankan `php artisan config:clear`. Akun yang sudah dibuat tetap tersimpan di basis data.

## 5. Menjalankan MATRA

Buka dua terminal di direktori proyek dan biarkan keduanya berjalan.

**Terminal 1 — server aplikasi**

```powershell
php artisan serve --host=127.0.0.1 --port=8000
```

**Terminal 2 — penjadwal**

```powershell
php artisan schedule:work
```

Penjadwal menjalankan `occurrences:sync-status` setiap menit untuk menyelaraskan status pertemuan. Periksa jadwal dengan `php artisan schedule:list`.

| Halaman lokal | Alamat |
| --- | --- |
| Beranda | [Buka MATRA](http://127.0.0.1:8000/) |
| Pencarian | [Cari ruang dan lab](http://127.0.0.1:8000/cariRuang&Lab.html) |
| Kalender | [Jadwal ruangan](http://127.0.0.1:8000/jadwalRuangan.html) |
| Login | [Admin](http://127.0.0.1:8000/loginAdmin.html) · [PJ](http://127.0.0.1:8000/loginPJ.html) |
| Pemeriksaan awal | [Kesehatan aplikasi](http://127.0.0.1:8000/up) · [Daftar ruang dalam JSON](http://127.0.0.1:8000/api/public/rooms) |

### Pembaruan instalasi lama

Cadangkan basis data dan simpan perubahan lokal terlebih dahulu. Pertahankan `.env`, `APP_KEY`, serta akun yang sudah ada. Dari cabang `main` yang bersih, jalankan langkah berikut.

```powershell
git pull --ff-only origin main
composer install
php artisan config:clear
php artisan migrate
php artisan view:clear
php artisan migrate:status
```

Jalankan kembali server dan penjadwal. Migrasi pembaruan kode master menambahkan `ON UPDATE CASCADE` pada relasi terkait. Hindari `migrate:fresh`, pengisian ulang data, dan pembuatan ulang kunci pada instalasi lama.

## 6. Endpoint REST API

Daftar berikut mencakup **53 pasangan metode dan rute** dari [routes/api.php](routes/api.php). Gunakan alamat dasar lokal `http://127.0.0.1:8000`. Ganti parameter di dalam `{...}` dengan kode atau ID aktual. Definisi halaman tersedia di [routes/web.php](routes/web.php).

### Autentikasi sesi dan CSRF

1. Kirim header `Accept: application/json`. Untuk isi permintaan JSON, gunakan `Content-Type: application/json`.
2. Sebelum setiap `POST`, `PATCH`, atau `DELETE`, panggil `GET /api/csrf-token`. Pertahankan cookie sesi dan kirim nilai `token` sebagai header `X-CSRF-TOKEN`.
3. Untuk login, kirim `email`, `password`, dan `role` (`ADMIN` atau `PJ`) ke `POST /api/login`. Gunakan cookie terbaru yang dikembalikan server.
4. Periksa identitas dengan `GET /api/me`. Gunakan host yang sama selama pengujian. Implementasi klien tersedia di [auth.js](public/assets/js/auth.js).

### Publik dan akses akun

| Metode | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/api/csrf-token` | Mendapatkan token CSRF untuk sesi saat ini. |
| POST | `/api/login` | Memulai sesi sesuai peran. |
| POST | `/api/forgot-password` | Meminta tautan pemulihan akun. |
| POST | `/api/reset-password` | Mengatur ulang kata sandi dengan token pemulihan. |
| GET | `/api/public/rooms` | Menampilkan daftar ruang. |
| GET | `/api/public/rooms/{roomCode}` | Menampilkan detail satu ruang. |
| GET | `/api/public/occurrences` | Menampilkan jadwal pertemuan publik. |
| GET | `/api/public/occurrences/{occurrence}` | Menampilkan detail satu pertemuan. |

### Admin dan PJ

| Metode | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/api/me` | Memeriksa identitas sesi. |
| GET | `/api/dashboard` | Menampilkan ringkasan sesuai peran. |
| GET | `/api/occurrences` | Menampilkan pertemuan sesuai hak akses. |
| GET | `/api/booking-requests` | Menampilkan daftar pengajuan sesuai peran. |
| GET | `/api/booking-requests/{booking}` | Membuka detail pengajuan. |
| POST | `/api/change-password` | Mengubah kata sandi dan mengakhiri sesi. |
| POST | `/api/logout` | Mengakhiri sesi. |

### Khusus PJ

| Metode | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/api/my-assignments` | Melihat penugasan mata kuliah. |
| PATCH | `/api/occurrences/{occurrence}/confirm` | Mengonfirmasi penggunaan ruang. |
| PATCH | `/api/occurrences/{occurrence}/release` | Melepas pertemuan. |
| POST | `/api/booking-requests` | Mengajukan peminjaman. |
| PATCH | `/api/booking-requests/{booking}/cancel` | Membatalkan pengajuan sendiri yang masih menunggu. |

### Khusus Admin — data master

| Metode | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/api/users` | Melihat daftar akun. |
| POST | `/api/users` | Menambah akun. |
| GET | `/api/users/{userId}` | Melihat detail akun. |
| PATCH | `/api/users/{userId}` | Mengubah akun. |
| DELETE | `/api/users/{userId}` | Menghapus akun. |
| GET | `/api/subjects` | Melihat daftar mata kuliah. |
| POST | `/api/subjects` | Menambah mata kuliah. |
| GET | `/api/subjects/{subjectCode}` | Melihat detail mata kuliah. |
| PATCH | `/api/subjects/{subjectCode}` | Mengubah mata kuliah. |
| DELETE | `/api/subjects/{subjectCode}` | Menghapus mata kuliah. |
| GET | `/api/lecturers` | Melihat daftar dosen. |
| POST | `/api/lecturers` | Menambah dosen. |
| GET | `/api/lecturers/{lecturerCode}` | Melihat detail dosen. |
| PATCH | `/api/lecturers/{lecturerCode}` | Mengubah dosen. |
| DELETE | `/api/lecturers/{lecturerCode}` | Menghapus dosen. |
| GET | `/api/rooms` | Melihat daftar ruang. |
| POST | `/api/rooms` | Menambah ruang. |
| GET | `/api/rooms/{roomCode}` | Melihat detail ruang. |
| PATCH | `/api/rooms/{roomCode}` | Mengubah ruang. |
| DELETE | `/api/rooms/{roomCode}` | Menghapus ruang. |
| GET | `/api/pjs` | Melihat daftar penugasan PJ. |
| POST | `/api/pjs` | Menambah penugasan PJ. |
| GET | `/api/pjs/{pjCode}` | Melihat detail penugasan PJ. |
| PATCH | `/api/pjs/{pjCode}` | Mengubah penugasan PJ. |
| DELETE | `/api/pjs/{pjCode}` | Menghapus penugasan PJ. |

### Khusus Admin — jadwal, keputusan, dan audit

| Metode | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/api/academic-schedules` | Menampilkan jadwal mingguan. |
| POST | `/api/academic-schedules` | Membuat jadwal beserta pertemuannya. |
| GET | `/api/academic-schedules/{schedule}/cancellation` | Memeriksa dampak pembatalan jadwal. |
| PATCH | `/api/academic-schedules/{schedule}/cancel` | Membatalkan jadwal. |
| GET | `/api/calendar` | Memeriksa kalender dan konflik harian. |
| GET | `/api/audit-logs` | Membaca riwayat aktivitas. |
| PATCH | `/api/booking-requests/{booking}/approve` | Menyetujui pengajuan. |
| PATCH | `/api/booking-requests/{booking}/reject` | Menolak pengajuan. |

## 7. Verifikasi

```powershell
php artisan route:list --path=api
php artisan config:clear
php artisan test
```

[phpunit.xml](phpunit.xml) mengatur pengujian Laravel agar menggunakan SQLite di memori. Gunakan basis data uji terpisah untuk pengujian peramban dan konkurensi. Lihat [catatan teknis](docs/FINAL.md) dan [skrip pengujian peramban](tests/browser).
