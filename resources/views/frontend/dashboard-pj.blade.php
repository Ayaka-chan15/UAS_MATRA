<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Matra - Dashboard PJ</title>
    @include('partials.favicon')
    <script src="{{ asset('assets/js/auth.js') }}" defer></script>
    <script src="{{ asset('assets/js/ui.js') }}" defer></script>
    <script src="{{ asset('assets/js/rooms.js') }}" defer></script>
    <script src="{{ asset('assets/js/extras.js') }}" defer></script>
    <script src="{{ asset('assets/js/workflow.js') }}" defer></script>
    <script src="{{ asset('assets/js/master-data.js') }}" defer></script>
    <script src="{{ asset('assets/js/index.js') }}" defer></script>
    <link rel="stylesheet" href="{{ asset('assets/css/style.css') }}">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="dash" id="dashboardPJ">
        <div class="dash-tirai" id="tirai"></div>
        <aside class="dash-sidebar">
            <div class="dash-sidebar-atas">
                <a href="#beranda" class="dash-merek"><span class="dash-logo-huruf">M</span> MATRA</a>
                <button class="dash-tombol-ikon" id="tombolSidebar" type="button" aria-label="Buka atau tutup sidebar">◫</button>
            </div>
            <div class="dash-sidebar-tengah">
                <div class="dash-portal">
                    <p class="dash-portal-label">PORTAL PJ</p>
                    <p class="dash-portal-nama">Memeriksa sesi...</p>
                    <p class="dash-portal-ket">Akses sesuai kewenangan</p>
                </div>
                    <button class="dash-menu-induk" type="button" aria-controls="submenu0" aria-expanded="false">
                        <span class="dash-menu-ikon">▦</span>
                        <span class="dash-menu-teks">Dashboard PJ</span>
                        <span class="dash-chevron">⌄</span>
                    </button>
                    <div class="dash-submenu" id="submenu0" hidden>
                        <a href="#beranda">Beranda PJ</a>
                    </div>
                    <button class="dash-menu-induk" type="button" aria-controls="submenu1" aria-expanded="false">
                        <span class="dash-menu-ikon">▣</span>
                        <span class="dash-menu-teks">Konfirmasi</span>
                        <span class="dash-chevron">⌄</span>
                    </button>
                    <div class="dash-submenu" id="submenu1" hidden>
                        <a href="#konfirmasi">Konfirmasi & Pelepasan</a>
                    </div>
                    <button class="dash-menu-induk" type="button" aria-controls="submenu2" aria-expanded="false">
                        <span class="dash-menu-ikon">⌕</span>
                        <span class="dash-menu-teks">Cari & Pinjam</span>
                        <span class="dash-chevron">⌄</span>
                    </button>
                    <div class="dash-submenu" id="submenu2" hidden>
                        <a href="#cari">Cari Ruang & Kalender</a>
                        <a href="#ajukan">Ajukan Peminjaman</a>
                    </div>
                    <button class="dash-menu-induk" type="button" aria-controls="submenu3" aria-expanded="false">
                        <span class="dash-menu-ikon">▤</span>
                        <span class="dash-menu-teks">Pengajuan Saya</span>
                        <span class="dash-chevron">⌄</span>
                    </button>
                    <div class="dash-submenu" id="submenu3" hidden>
                        <a href="#pengajuan">Daftar & Status Pengajuan</a>
                    </div>
                    <button class="dash-menu-induk" type="button" aria-controls="submenu4" aria-expanded="false">
                        <span class="dash-menu-ikon">♧</span>
                        <span class="dash-menu-teks">Laporan & Akun</span>
                        <span class="dash-chevron">⌄</span>
                    </button>
                    <div class="dash-submenu" id="submenu4" hidden>
                        <a href="#lapor">Lapor Ketidaksesuaian (belum tersedia)</a>
                        <a href="#identitas">Identitas & Akses</a>
                        <a href="#password">Ganti Password</a>
                    </div>
            </div>
            <div class="dash-sidebar-bawah">
                <button class="dash-menu-item" type="button" onclick="keluarDashboard()"><span class="dash-menu-ikon">↪</span><span class="dash-menu-teks">Keluar / Login ulang</span></button>
            </div>
        </aside>
        <div class="dash-isi">
            <div class="dash-atas">
                <button class="dash-tombol-ikon dash-tombol-mobile" id="tombolSidebarMobile" type="button" aria-label="Buka sidebar">☰</button>
                <div class="dash-judul-atas">
                    <p class="dash-jejak">MATRA / Penanggung Jawab</p>
                    <h2 class="dash-judul-halaman">Dashboard PJ</h2>
                </div>
                <div class="dash-aksi-atas">
                    <a class="dash-tombol-cari" href="#cari" aria-label="Cari ruang">⌕</a>
                    <span class="dash-avatar">PJ</span>
                </div>
            </div>
            <main class="dash-konten" id="isiDashboard" aria-busy="true"><p role="status">Memeriksa sesi...</p></main>
        </div>
    </div>
    <dialog class="dash-dialog" id="dialogDashboard"></dialog>
</body>
</html>
