<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MATRA - Jadwal Ruangan Publik</title>
    @include('partials.favicon')
    <script src="{{ asset('assets/js/auth.js') }}" defer></script>
    <script src="{{ asset('assets/js/ui.js') }}" defer></script>
    <script src="{{ asset('assets/js/rooms.js') }}" defer></script>
    <script src="{{ asset('assets/js/index.js') }}" defer></script>
    <link rel="stylesheet" href="{{ asset('assets/css/style.css') }}">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body>
    <header>
        <div class="KiriHeader"><img class="imgMatra" src="{{ asset('assets/images/matra-logo.svg') }}" width="46" height="46" alt="Logo MATRA"><a href="index.html" class="Matra">Matra</a></div>
        <div class="KananHeader">
            <nav><a href="index.html">Beranda</a><a href="cariRuang&Lab.html">Cari Ruang & Lab</a><a href="FAQ.html">Petunjuk</a></nav>
            <div class="actions"><button class="btn-pj" type="button" onclick="moveToLoginPage()">Login</button><button class="menu-btn" id="menuBtn" type="button" aria-label="Buka navigasi" aria-expanded="false">☰</button></div>
        </div>
    </header>
    <main class="wadah public-calendar">
        <p class="RKTop"><a class="fromBeranda" href="index.html">Beranda</a><span>/</span><span class="current">Jadwal Ruangan</span></p>
        <h1 class="RKP1">Jadwal Ruangan</h1>
        <p class="RKdesk">Lihat jadwal tujuh hari dan status terkini tanpa login. Semua waktu menggunakan WIB.</p>
        <div id="publicCalendar"></div>
    </main>
    <footer><div class="wadah"><a class="NamaFooter" href="index.html">MATRA</a><p>Informasi jadwal dan pemanfaatan ruang akademik.</p><a class="public-footer-link" href="cariRuang&Lab.html">Cari ruangan</a></div></footer>
</body>
</html>
