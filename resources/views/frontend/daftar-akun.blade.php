<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MATRA - Informasi Akun PJ</title>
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

    <main>
    <div class="wadah">
       <p class="RKTop">
        <a class="fromBeranda" href="index.html">Beranda</a>
        <span>/</span>
        <a class="fromBeranda" href="loginPJ.html">Login PJ</a>
        <span>/</span>
        <span class="current">Daftar Akun PJ</span>
       </p>
    </div>
    
    <section class="wadah account-info">
        <h1 class="RKP1">Akun PJ ditetapkan oleh Admin</h1>
        <p>Hubungi Admin untuk pembuatan akun dan penugasan mata kuliah. Admin menentukan periode tugas PJ agar kewenangan sesuai jadwal yang menjadi tanggung jawabnya.</p>
        <p>Jika akun sudah tersedia, masuk menggunakan email dan password yang diberikan Admin.</p>
        <a class="dash-tombol-utama" href="loginPJ.html">Masuk dengan akun PJ</a>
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
