<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MATRA - Beranda</title>
    @include('partials.favicon')
    <script src="{{ asset('assets/js/index.js') }}" defer></script>
    <link rel="stylesheet" href="{{ asset('assets/css/style.css') }}">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="topbar">
        <div>
            <span>Fakultas Matematika dan Ilmu Pengetahuan Alam - Universitas Negeri Jakarta</span>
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
                <button class="btn-pj" id="btnPJ" type="button" onclick="moveToLoginPage()">Login</button>
                <button class="menu-btn" id="menuBtn" type="button">☰</button>
            </div>
        </div>
    </header>

    <main class="wadah">
        <section class="bagian-utama-beranda" aria-labelledby="judul-beranda">
            <div class="teks-utama">
                <h1 id="judul-beranda">Temukan ruang.<span>Pastikan jadwalnya.</span></h1>
                <p class="paragraf-utama">Satu tempat untuk menemukan ruang kuliah, laboratorium komputer, dan layanan
                    kampus dengan informasi jadwal yang lebih pasti.</p>
                <p class="keterangan-utama">Lihat jadwal tanpa login. PJ dan Admin masuk menggunakan email serta password akun yang ditetapkan Admin.</p>

                <div class="tombol-utama-beranda">
                    <a class="tombol-ruang-utama" href="cariRuang&Lab.html">
                        Cari Ruang & Lab
                    </a>
                    <a class="tombol-kalender-utama" href="jadwalRuangan.html">
                        Lihat Kalender
                    </a>
                </div>
            </div>

            <div class="gambar-utama" aria-label="Ilustrasi mahasiswa MATRA">
                <img class="tokoh-utama" src="{{ asset('assets/images/main.webp') }}" alt="#">
            </div>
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
                    <a href="loginPJ.html">Login</a>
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
