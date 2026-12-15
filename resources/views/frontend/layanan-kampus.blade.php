<!DOCTYPE html>
<html lang="in">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MATRA - Layanan Kampus</title>
    @include('partials.favicon')
    <script src="{{ asset('assets/js/index.js') }}" defer></script>
    <link rel="stylesheet" href="{{ asset('assets/css/style.css') }}">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&display=swap" rel="stylesheet">
    <script src="https://kit.fontawesome.com/1c7d7a4d73.js"></script>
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
        <span class="current">Layanan Kampus</span>
       </p>

       <h1 class="RKP1">Pusat Informasi Layanan Kampus</h1>
       <p class="RKdesk">Pusat informasi lokasi, jam pelayanan, dan persyaratan. Pilih layanan untuk mempelajari ketentuannya.</p>
    </div>

    <div class="displayKelas">
        <a href="layananAkademik.html" class="layanan">
            <div class="layanan-gambar">
                <img class="layanan-gambar-kiri" src="{{ asset('assets/images/layanan-akademik.webp') }}" alt="">
            </div>
            <div class="macan">
                <i class="fa-solid fa-book-open"></i>
                <p class="domba">Akademik</p>
            </div>
            
            <div class="ikan">
                <h3 class="kucing">Layanan Akademik</h3>
                <p class="anjing">Informasi administrasi dan bantuan akademik untuk mahasiswa.</p>
            </div>
            
            <div class="singaLaut">
                <i class="fas fa-map-marker-alt"></i>
                <p class="anjing">Sekretariat Rumpun Matematika</p>
            </div>
            <p class="singaTerbang">Klik untuk lihat detail layanan!</p>
        </a>
        <a href="layananFasilitas.html" class="layanan">
            <div class="layanan-gambar">
                <img class="layanan-gambar-tengah" src="{{ asset('assets/images/informasi-laboratorium.webp') }}" alt="">
            </div>
            <div class="macan">
                <i class="fa-solid fa-book-open"></i>
                <p class="domba">Fasilitas</p>
            </div>
            
            <div class="ikan">
                <h3 class="kucing">Informasi Laboratorium</h3>
                <p class="anjing">Petunjuk akses dan penggunaan fasilitas laboratorium.</p>
            </div>
            
            <div class="singaLaut">
                <i class="fas fa-map-marker-alt"></i>
                <p class="anjing">Gedung laboratorium FMIPA</p>
            </div>
            <p class="singaTerbang">Klik untuk lihat detail layanan!</p>
        </a>
        <a href="layananPeminjaman.html" class="layanan">
            <div class="layanan-gambar">
                <img class="layanan-gambar-kanan" src="{{ asset('assets/images/bantuan-peminjaman-ruangan.webp') }}" alt="">
            </div>
            <div class="macan">
                <i class="fa-solid fa-book-open"></i>
                <p class="domba">Peminjaman</p>
            </div>
            
            <div class="ikan">
                <h3 class="kucing">Bantuan Peminjaman Ruang</h3>
                <p class="anjing">Bantuan mengajukan ruangan dan menangani bentrokan jadwal.</p>
            </div>
            
            <div class="singaLaut">
                <i class="fas fa-map-marker-alt"></i>
                <p class="anjing">Pengelola fasilitas akademik</p>
            </div>
            <p class="singaTerbang">Klik untuk lihat detail layanan!</p>
            </div>
        </a>
    </div>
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
