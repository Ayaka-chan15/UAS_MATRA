<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MATRA - Login Admin</title>
    @include('partials.favicon')
    <script src="{{ asset('assets/js/auth.js') }}" defer></script>
    <script src="{{ asset('assets/js/index.js') }}" defer></script>
    <link rel="stylesheet" href="{{ asset('assets/css/style.css') }}">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&display=swap" rel="stylesheet">
</head>
<body class="auth-page">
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
        <span class="current">Login Admin</span>
       </p>
    </div>
    
    <div class="container">
        <div class="content">
            <div class="contact-info">
                <p class="info-title">Selamat datang, Admin</p>
                <div class="gambar-info" aria-label="Ilustrasi mahasiswa MATRA">
                    <img class="tokoh-utama-info" src="{{ asset('assets/images/main.webp') }}" alt="#">
                </div>
            </div>

            <div class="card-login">
                <div class="frameBtnLogin">
                    <a class="BtnLogin" href="loginPJ.html">Login PJ</a>
                    <a class="chosenBtnLogin" href="loginAdmin.html">Login Admin</a>
                </div>
                <div class="card-login-login">
                    <form action="/api/login" method="post" class="form-login" data-login data-login-role="ADMIN">
                    <h1 class="title">Masuk dengan akun Admin Anda</h1>
                    <div class="input-box">
                        <input id="admin-email" type="email" name="email" class="input" autocomplete="username" maxlength="255" required>
                        <label for="admin-email">Email</label>
                        <span aria-hidden="true">Email</span>
                    </div>
                    <div class="input-box">
                        <input id="admin-password" type="password" name="password" class="input" autocomplete="current-password" required>
                        <label for="admin-password">Password</label>
                        <span aria-hidden="true">Password</span>
                    </div>
                    <p class="pesanError" id="error" role="alert"></p>
                    <a class="dash-lihat-semua" href="/forgotPassword.html">Lupa password?</a>
                    <input type="submit" value="Login" class="btn-submit">
                </form>
                </div>
            </div>
        </div>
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
