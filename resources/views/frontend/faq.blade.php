<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Matra</title>
    <script src="{{ asset('assets/js/index.js') }}" defer></script>
    <link rel="stylesheet" href="{{ asset('assets/css/style.css') }}">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="topbar">
        <div>
            <span>Fakultas Matematika dan Ilmu Pengetahuan Alam - Universitas Negri Jakarta</span>
        </div>
    </div>

    <header>
        <div class="KiriHeader">
            <img class="imgMatra" src="{{ asset('assets/images/matra-logo.svg') }}" alt="Logo Matra">
            <a href="index.html" class="Matra">Matra</a>
        </div>
        <div class="KananHeader">
            <nav>
                <a href="index.html">Beranda</a>
                <a href="cariRuang&Lab.html">Cari Ruang & Lab</a>
                <a href="layananKampus.html">Layanan Kampus</a>
                <a href="FAQ.html">FAQ</a>
            </nav>
            <div class="actions">
                <button class="btn-pj" id="btnPJ" type="button" onclick="moveToLoginPage()">Masuk Sebagai PJ</button>
                <button class="menu-btn" id="menuBtn" type="button">☰</button>
            </div>
        </div>
    </header>

    <main class="wadah">
       <p class="RKTop">
        <a class="fromBeranda" href="index.html">Beranda</a>
        <span>/</span>
        <span class="current">FAQ</span>
       </p>

       <h1 class="RKP1">Pusat Pertanyaan / Kendala Peminjaman Ruang</h1>
       <p class="RKdesk">Periksa Apakah Pertanyaan / Kendala yang Kamu Alami Ada di Bawah Ini. Pertanyaan Lebih Lanjut Hubungi Admin.</p>
       <section class="account-info">
           <h2>Bagaimana mendapat akun PJ?</h2>
           <p>Admin membuat akun dan menetapkan mata kuliah beserta periode tugas. Login menggunakan email dan password akun tersebut.</p>
           <h2>Kapan harus mengonfirmasi ruangan?</h2>
           <p>Konfirmasi paling lambat H-1 pukul 23:59:59 WIB. Jika tidak dikonfirmasi, slot menjadi AVAILABLE setelah tenggat.</p>
           <h2>Apakah ruang yang sudah dikonfirmasi bisa dilepas?</h2>
           <p>Bisa, jika ruangan pertemuan tersebut tidak jadi digunakan dan jam mulai belum tiba, termasuk pada hari H. PJ lain dapat mengajukan slot yang dilepas.</p>
           <h2>Apakah pengajuan langsung menjadi reservasi?</h2>
           <p>Pengajuan menunggu keputusan Admin. Hanya satu pengajuan yang dapat disetujui untuk ruangan dan interval yang bertabrakan. Pengajuan PENDING yang bersaing otomatis ditolak setelah ada persetujuan.</p>
           <h2>Berapa lama ruang yang dipinjam dapat digunakan?</h2>
           <p>Untuk slot yang dilepas, waktu penggunaan mengikuti jam mulai dan selesai slot asal. Untuk ruang kosong, PJ dapat memilih interval sendiri. Pengajuan dan persetujuan ditutup saat jam mulai tiba.</p>
           <h2>Apakah ruang tanpa jadwal dapat diajukan?</h2>
           <p>Ya. PJ dapat memilih ruang kosong, tanggal dan interval waktu mendatang yang tidak bertabrakan dengan jadwal atau peminjaman disetujui. Persetujuan Admin tetap diperlukan.</p>
       </section>
    </main>

    <footer>
        <div class="wadah">
            <div class="footer-atas">
                <div class="footer-brand">
                    <div class="brand-footer">
                        <img class="logo-footer" src="{{ asset('assets/images/matra-logo.svg') }}" alt="Logo Matra">
                        <span class="NamaFooter">MATRA</span>
                    </div>

                    <p class="footer-deskripsi">
                        Informasi ruang, lebih pasti. Jelajahi ruang kuliah, laboratorium, dan jadwal Rumpun Matematika FMIPA UNJ dalam satu layanan.
                    </p>

                    
                </div>

                <div class="footer-kolom">
                    <h3>JELAJAHI</h3>
                    <a href="cariRuang&Lab.html">Cari Ruang & Lab</a>
                    <a href="layananKampus.html">Layanan Kampus</a>
                    <a href="FAQ.html">FAQ</a>
                </div>

                <div class="footer-kolom">
                    <h3>BANTUAN & AKSES</h3>
                    <a href="FAQ.html">Petunjuk peminjaman</a>
                    <a href="loginPJ.html">Masuk sebagai PJ</a>
                    <a href="loginAdmin.html">Login Admin</a>
                </div>
            </div>

            <div class="footer-bawah">
                <p class="footer-label">
                    <span class="titik"></span>
                    MATRA · Semester 125
                </p>
                <p>© 2026 MATRA · Rumpun Matematika, FMIPA UNJ</p>
            </div>
        </div>
    </footer>
</body>
</html>
