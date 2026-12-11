   
function moveToLoginPage(){
    window.location.href = "loginPJ.html";
}    
const menuBtn = document.getElementById("menuBtn");
const menu = document.querySelector("nav");

if(menuBtn){
    menuBtn.addEventListener("click", function () {
        menu.classList.toggle("open");
    });
}

const inputs = document.querySelectorAll(".input");

function addFocusClass(){
    let parent = this.parentNode;
    parent.classList.add("focus");
}

function blurFunc() {
    let parent = this.parentNode;

    if(this.value == ""){
        parent.classList.remove("focus");
    }
}

inputs.forEach((input) => {
    input.addEventListener("focus", addFocusClass);
    input.addEventListener("blur", blurFunc);

});

const daftarRuang = [
    {nama: "GDS 613", jenis: "kelas", gedung: "Gedung Dewi Sartika", lantai: 6, kapasitas: 40, terverifikasi: true, jadwal: [[1, "13:00", "15:00"]]},
    {nama: "GHA 109", jenis: "kelas", gedung: "Gedung Hasan Alwi", lantai: 1, kapasitas: 60, terverifikasi: true, jadwal: [[1, "07:00", "09:00"]]},
    {nama: "GDS 601", jenis: "kelas", gedung: "Gedung Dewi Sartika", lantai: 6, kapasitas: 40, terverifikasi: true, jadwal: [[1, "08:00", "10:00"]]},
    {nama: "GDS 602", jenis: "kelas", gedung: "Gedung Dewi Sartika", lantai: 6, kapasitas: 36, terverifikasi: true, jadwal: [[1, "10:00", "12:00"]]},
    {nama: "GDS 612", jenis: "kelas", gedung: "Gedung Dewi Sartika", lantai: 6, kapasitas: 48, terverifikasi: true, jadwal: [[1, "07:00", "09:30"]]},
    {nama: "GHA 101", jenis: "kelas", gedung: "Gedung Hasan Alwi", lantai: 1, kapasitas: 80, terverifikasi: true, jadwal: [[1, "09:00", "11:00"]]},
    {nama: "GHA 105", jenis: "kelas", gedung: "Gedung Hasan Alwi", lantai: 1, kapasitas: 50, terverifikasi: true, jadwal: [[1, "09:30", "12:00"]]},
    {nama: "GHA 110", jenis: "kelas", gedung: "Gedung Hasan Alwi", lantai: 1, kapasitas: 45, terverifikasi: true, jadwal: [[1, "10:30", "13:00"]]},
    {nama: "GDS 507", jenis: "lab", gedung: "Gedung Dewi Sartika", lantai: 5, komputer: 32, terverifikasi: true, jadwal: [[1, "08:00", "12:00"]]},
    {nama: "GDS 508", jenis: "lab", gedung: "Gedung Dewi Sartika", lantai: 5, komputer: 28, terverifikasi: true, jadwal: [[1, "09:00", "11:00"]]},
    {nama: "GDS 509", jenis: "lab", gedung: "Gedung Dewi Sartika", lantai: 5, komputer: 0, terverifikasi: false, jadwal: []},
    {nama: "GDS 510", jenis: "lab", gedung: "Gedung Dewi Sartika", lantai: 5, komputer: 30, terverifikasi: true, jadwal: [[1, "07:00", "10:00"]]},
    {nama: "GDS 511", jenis: "lab", gedung: "Gedung Dewi Sartika", lantai: 5, komputer: 24, terverifikasi: true, jadwal: [[1, "10:00", "12:00"]]},
    {nama: "GDS 512", jenis: "lab", gedung: "Gedung Dewi Sartika", lantai: 5, komputer: 0, terverifikasi: false, jadwal: []},
    {nama: "GHA 201", jenis: "lab", gedung: "Gedung Hasan Alwi", lantai: 2, komputer: 36, terverifikasi: true, jadwal: [[1, "08:00", "11:00"]]},
    {nama: "GHA 202", jenis: "lab", gedung: "Gedung Hasan Alwi", lantai: 2, komputer: 20, terverifikasi: true, jadwal: [[1, "09:00", "10:00"]]}
];

const formCari = document.getElementById("form");

function ubahKeMenit(waktu){
    const [jam, menit] = waktu.split(":").map(Number);
    return jam * 60 + menit;
}

function cekStatus(ruang, hari, mulai, selesai){
    if(!ruang.terverifikasi){
        return "belum";
    }
    const bentrok = ruang.jadwal.some((j) => {
        return j[0] === hari && mulai < ubahKeMenit(j[2]) && ubahKeMenit(j[1]) < selesai;
    });
    return bentrok ? "dipakai" : "tersedia";
}

function buatKartu(ruang, status, tanggalWaktu, parameter){
    const label = {tersedia: "Tersedia", dipakai: "Dialokasikan", belum: "Belum Terverifikasi"}[status];
    const keterangan = {
        tersedia: tanggalWaktu,
        dipakai: "Dipakai jadwal Semester 125",
        belum: "Belum ada jadwal terverifikasi"
    }[status];

    let jenis = "Ruang Kuliah";
    let gambar = "ruang-kuliah.webp";
    let ikon = "fa-users";
    let isi = ruang.kapasitas + " orang";

    if(ruang.jenis === "lab"){
        jenis = "Laboratorium Komputer";
        gambar = "lab-komputer.webp";
        ikon = "fa-desktop";
        isi = ruang.komputer ? ruang.komputer + " komputer" : "Komputer belum terdata";
    }

    return `
        <a href="detailRuang.html?ruang=${encodeURIComponent(ruang.nama)}&${parameter}" class="Kelas">
            <div class="kelas-gambar">
                <img class="kelas-gambar-gambar" src="assets/${gambar}" alt="">
            </div>
            <div class="barisKelas">
                <p class="ayam">${jenis}</p>
                <span class="kambing ${status}">${label}</span>
            </div>
            <h3 class="kucing">${ruang.nama}</h3>
            <p class="anjing">${ruang.gedung}</p>
            <div class="singa">
                <i class="fas fa-map-marker-alt"></i>
                <p class="anjing">Lantai ${ruang.lantai}</p>
                <i class="fas ${ikon}"></i>
                <p class="anjing">${isi}</p>
            </div>
            <p class="tikus">${keterangan}</p>
        </a>`;
}

function cariRuang(){
    const jenis = document.getElementById("type").value;
    const tanggal = document.getElementById("date").value;
    const mulai = document.getElementById("start").value;
    const selesai = document.getElementById("end").value;
    const pesanError = document.getElementById("error");

    pesanError.classList.remove("tampil");

    if(!tanggal || !mulai || !selesai){
        pesanError.textContent = "Lengkapi tanggal, waktu mulai, dan waktu selesai.";
        pesanError.classList.add("tampil");
        return;
    }
    if(ubahKeMenit(selesai) <= ubahKeMenit(mulai)){
        pesanError.textContent = "Waktu selesai harus lebih besar dari waktu mulai.";
        pesanError.classList.add("tampil");
        return;
    }

    const parameter = new URLSearchParams({date: tanggal, start: mulai, end: selesai, type: jenis}).toString();

    try{
        history.replaceState(null, "", "?" + parameter);
    }catch(e){}

    const date = new Date(tanggal + "T00:00");
    const tanggalTeks = date.toLocaleDateString("id-ID", {day: "numeric", month: "long", year: "numeric"});
    const tanggalWaktu = tanggalTeks + " · " + mulai + "–" + selesai + " WIB";

    const hasilCek = daftarRuang
        .filter((ruang) => jenis === "all" || ruang.jenis === jenis)
        .map((ruang) => ({ruang: ruang, status: cekStatus(ruang, date.getDay(), ubahKeMenit(mulai), ubahKeMenit(selesai))}));

    const tersedia = hasilCek.filter((item) => item.status === "tersedia");
    const lain = hasilCek.filter((item) => item.status !== "tersedia");

    document.getElementById("judulHasil").textContent = tersedia.length + " opsi tersedia dari " + hasilCek.length + " ruangan";
    document.getElementById("ketHasil").textContent = tanggalWaktu;

    document.getElementById("hasil").innerHTML = tersedia.length
        ? tersedia.map((item) => buatKartu(item.ruang, item.status, tanggalWaktu, parameter)).join("")
        : `<p class="kosong">Tidak ada ruangan yang kosong pada interval ini. Coba ubah waktu atau tanggal.</p>`;

    document.getElementById("hasilLain").innerHTML = lain.map((item) => buatKartu(item.ruang, item.status, tanggalWaktu, parameter)).join("");
    document.getElementById("bagianLain").hidden = lain.length === 0;
}

if(formCari){
    const parameter = new URLSearchParams(window.location.search);

    document.getElementById("type").value = parameter.get("type") || "all";
    document.getElementById("date").value = parameter.get("date") || "2026-11-02";
    document.getElementById("start").value = parameter.get("start") || "09:00";
    document.getElementById("end").value = parameter.get("end") || "11:00";

    formCari.addEventListener("submit", function (e) {
        e.preventDefault();
        cariRuang();
    });

    cariRuang();
}

const detailRuang = document.getElementById("detailRuang");

function ambilNilai(parameter, nama, pola, bawaan){
    const nilai = parameter.get(nama);
    return pola.test(nilai) ? nilai : bawaan;
}

function buatDetail(ruang, status, tanggalWaktu, kembali){
    const label = {tersedia: "Tersedia", dipakai: "Dialokasikan", belum: "Belum Terverifikasi"}[status];
    const teksStatus = {
        tersedia: "Tidak tercatat kelas luring, peminjaman disetujui, atau penutupan pada interval ini menurut data Semester 125 dan simulasi lokal; bukan jaminan ketersediaan real-time.",
        dipakai: "Slot digunakan atau dilindungi oleh jadwal Semester 125 / peminjaman yang disetujui.",
        belum: "Ruangan ini belum memiliki entri jadwal dengan lokasi yang dapat diverifikasi dari dokumen Semester 125. Jangan menganggapnya tersedia tanpa konfirmasi pengelola."
    }[status];

    let jenis = "Ruang Kuliah";
    let judul = "Ruang " + ruang.nama;
    let gambar = "ruang-kuliah.webp";
    let isi = ruang.kapasitas + " kursi";
    let standar = "Fasilitas ruangan: Smart TV, AC, dan Wi-Fi. Gunakan kalender untuk memeriksa pemakaian.";

    if(ruang.jenis === "lab"){
        jenis = "Lab Komputer";
        judul = "Lab " + ruang.nama;
        gambar = "ruang-kuliah.webp";
        isi = ruang.komputer ? ruang.komputer + " komputer" : "Komputer belum terdata";
        deskripsi = ruang.komputer
            ? "Laboratorium komputer " + ruang.nama + " memiliki " + ruang.komputer + " komputer."
            : "Laboratorium komputer " + ruang.nama + " belum memiliki data jumlah komputer.";
        standar = "Fasilitas laboratorium: komputer, AC, dan Wi-Fi. Gunakan kalender untuk memeriksa pemakaian.";
    }

    return `
        <p class="RKTop">
            <a class="fromBeranda" href="index.html">Beranda</a>
            <span>/</span>
            <a class="fromBeranda" href="cariRuang&Lab.html?${kembali}">${jenis}</a>
            <span>/</span>
            <span class="current">${ruang.nama}</span>
        </p>

        <div class="bagian-detail">
            <div class="teks-detail">
                <h1 class="judul-detail">${judul}</h1>
                <p class="lokasi-detail"><i class="fas fa-map-marker-alt"></i> ${ruang.gedung} · Lantai ${ruang.lantai}</p>
                <p class="keterangan-status">${tanggalWaktu}</p>
                <div class="info-detail">
                    <span>Kapasitas :</span>
                    <span>${isi}</span>
                </div>
                <div class="kiri-detail">
                    <p class="catatan-detail">${standar}</p>
                </div>
                <div class="baris-status">
                    <span>Ketersediaan</span>
                    <span class="kambing ${status}">${label}</span>
                </div>
                <div class="tombol-utama-beranda">
                    <a href="#"><button class="tombol-ruang-utama" type="button"><i class="far fa-calendar-alt"></i> Lihat kalender</button></a>
                    <button class="tombol-ruang-utama" type="button" onclick="moveToLoginPage()" ${status === "tersedia" ? "" : "disabled"}>Ajukan melalui PJ</button>
                </div>
            </div>
            <div class="gambar-detail">
                <img class="gambar-detail-gambar" src="assets/${gambar}" alt="">
                <span class="label-gambar"><span class="titik"></span>${jenis}</span>
                
            </div>
        </div>`;
}

function tampilkanDetail(){
    const parameter = new URLSearchParams(window.location.search);
    const ruang = daftarRuang.find((r) => r.nama === parameter.get("ruang"));

    if(!ruang){
        detailRuang.innerHTML = `
            <p class="RKTop">
                <a class="fromBeranda" href="index.html">Beranda</a>
                <span>/</span>
                <span class="current">Ruangan tidak ditemukan</span>
            </p>
            <h1 class="judul-detail">Ruangan tidak ditemukan</h1>
            <p class="paragraf-detail">Kembali ke <a class="fromBeranda" href="cariRuang&Lab.html">pencarian ruang & lab</a> lalu pilih ruangan lagi.</p>`;
        return;
    }

    const tanggal = ambilNilai(parameter, "date", /^\d{4}-\d{2}-\d{2}$/, "2026-11-02");
    const mulai = ambilNilai(parameter, "start", /^\d{2}:\d{2}$/, "09:00");
    const selesai = ambilNilai(parameter, "end", /^\d{2}:\d{2}$/, "11:00");

    const date = new Date(tanggal + "T00:00");
    const tanggalTeks = date.toLocaleDateString("id-ID", {day: "numeric", month: "long", year: "numeric"});
    const tanggalWaktu = tanggalTeks + " · " + mulai + "–" + selesai + " WIB";
    const status = cekStatus(ruang, date.getDay(), ubahKeMenit(mulai), ubahKeMenit(selesai));
    const kembali = new URLSearchParams({date: tanggal, start: mulai, end: selesai, type: ruang.jenis}).toString();

    document.title = "Matra - " + ruang.nama;
    detailRuang.innerHTML = buatDetail(ruang, status, tanggalWaktu, kembali);
}

if(detailRuang){
    tampilkanDetail();
}

const kodePJ = "MATRA-DEMO-PJ";
const akunAdmin = {username: "admin", password: "admin123"};

const formLogin = document.querySelector(".form-login");

function tampilkanError(pesan){
    const pesanError = document.getElementById("error");
    pesanError.textContent = pesan;
    pesanError.classList.add("tampil");
}

function loginPJ(){
    const kode = formLogin.querySelector('input[name="name"]').value.trim();

    if(!kode){
        tampilkanError("Kode unik PJ tidak boleh kosong.");
        return;
    }
    if(kode !== kodePJ){
        tampilkanError("Kode unik PJ salah.");
        return;
    }

    localStorage.setItem("matraAkses", "PJ");
    window.location.href = "dashboardPJ.html";
}

function loginAdmin(){
    const username = formLogin.querySelector('input[name="name"]').value.trim();
    const password = formLogin.querySelector('input[name="password"]').value;

    if(!username || !password){
        tampilkanError("Username dan password tidak boleh kosong.");
        return;
    }
    if((username !== akunAdmin.username && username !== "admin@matra.demo") || password !== akunAdmin.password){
        tampilkanError("Username atau password salah.");
        return;
    }

    localStorage.setItem("matraAkses", "Admin");
    window.location.href = "dashboardAdmin.html";
}

if(formLogin){
    const formAdmin = formLogin.querySelector('input[name="password"]') !== null;

    formLogin.addEventListener("submit", function (e) {
        e.preventDefault();
        document.getElementById("error").classList.remove("tampil");

        if(formAdmin){
            loginAdmin();
        }else{
            loginPJ();
        }
    });
}

const daftarPertemuan = [
    {mataKuliah: "Komputer dan Masyarakat · Kelas A", ruang: "GDS 607", tanggal: "2026-11-11", mulai: "13:30", selesai: "15:10", terkonfirmasi: false}
];

const daftarPengajuan = [
    {kode: "REQ-004", ruang: "GDS 508", tanggal: "2026-11-11", mulai: "13:00", selesai: "15:00", status: "disetujui"},
    {kode: "REQ-003", ruang: "GDS 507", tanggal: "2026-11-10", mulai: "09:00", selesai: "11:00", status: "ditolak", alasan: "Contoh: jadwal beririsan"},
    {kode: "REQ-002", ruang: "GDS 507", tanggal: "2026-11-02", mulai: "09:00", selesai: "11:00", status: "menunggu", urut: 2, diterima: "8 Nov 2026, 09.10"},
    {kode: "REQ-001", ruang: "GDS 507", tanggal: "2026-11-02", mulai: "13:00", selesai: "15:00", status: "menunggu", urut: 1, diterima: "8 Nov 2026, 08.30"}
];

const dashboardPJ = document.getElementById("dashboardPJ");

function formatTanggal(tanggal, bulan){
    const date = new Date(tanggal + "T00:00");
    return date.toLocaleDateString("id-ID", {day: "numeric", month: bulan, year: "numeric"});
}

function buatStatistik(judul, angka, keterangan, ikon, warna){
    return `
        <div class="dash-statistik-kartu">
            <div>
                <p class="dash-statistik-judul">${judul}</p>
                <h3 class="dash-statistik-angka">${angka}</h3>
                <p class="dash-statistik-ket">${keterangan}</p>
            </div>
            <span class="dash-statistik-ikon ${warna}"><span aria-hidden="true">${ikon}</span></span>
        </div>`;
}

function buatPertemuan(pertemuan){
    const konfirmasi = pertemuan.terkonfirmasi
        ? `<span class="dash-lencana sudah">Sudah Dikonfirmasi</span>`
        : `<span class="dash-lencana belum">Belum Dikonfirmasi</span>`;
    const tombol = pertemuan.terkonfirmasi
        ? ""
        : `<button class="dash-tombol-garis" type="button" onclick="bukaHalaman('konfirmasi')">Konfirmasi kelas</button>`;

    return `
        <div class="dash-pertemuan">
            <div class="dash-pertemuan-atas">
                <div>
                    <h3 class="dash-pertemuan-judul">${pertemuan.mataKuliah}</h3>
                    <p class="dash-pertemuan-ket">${pertemuan.ruang} · ${formatTanggal(pertemuan.tanggal, "long")} · ${pertemuan.mulai}–${pertemuan.selesai} WIB</p>
                </div>
                ${tombol}
            </div>
            <div class="dash-pertemuan-badge">
                <span class="dash-lencana dialokasikan">Dialokasikan</span>
                ${konfirmasi}
            </div>
        </div>`;
}

function buatPengajuan(pengajuan){
    const label = {disetujui: "Disetujui", ditolak: "Ditolak", dibatalkan: "Dibatalkan", menunggu: "Menunggu Keputusan"}[pengajuan.status];

    return `
        <a href="#pengajuan" class="dash-pengajuan" onclick="event.preventDefault(); detailPengajuan('${pengajuan.kode}')">
            <div>
                <p class="dash-pengajuan-kode">${pengajuan.kode}</p>
                <p class="dash-pengajuan-ket">${pengajuan.ruang} · ${formatTanggal(pengajuan.tanggal, "short")}</p>
            </div>
            <div class="dash-pengajuan-kanan">
                <span class="dash-lencana ${pengajuan.status}">${label}</span>
                <span aria-hidden="true">→</span>
            </div>
        </a>`;
}

function tampilkanDashboardPJ(){
    const perluKonfirmasi = daftarPertemuan.filter((p) => !p.terkonfirmasi);
    const menunggu = daftarPengajuan.filter((p) => p.status === "menunggu");

    const ketKonfirmasi = perluKonfirmasi.length
        ? "Pertemuan " + formatTanggal(perluKonfirmasi[0].tanggal, "short")
        : "Tidak ada pertemuan";

    document.getElementById("statistikPJ").innerHTML =
        buatStatistik("Konfirmasi diperlukan", perluKonfirmasi.length, ketKonfirmasi, "▦", "kuning") +
        buatStatistik("Pengajuan menunggu", menunggu.length, "Menunggu keputusan Admin", "▤", "hijau") +
        buatStatistik("Total pengajuan", daftarPengajuan.length, "Buka detail pengajuan terbaru", "✓", "hijau");

    document.getElementById("daftarPertemuan").innerHTML = perluKonfirmasi.length
        ? perluKonfirmasi.map(buatPertemuan).join("")
        : `<p class="dash-kosong">Semua pertemuan sudah dikonfirmasi.</p>`;

    document.getElementById("daftarPengajuan").innerHTML = daftarPengajuan.length
        ? daftarPengajuan.slice(0, 3).map(buatPengajuan).join("")
        : `<p class="dash-kosong">Belum ada pengajuan.</p>`;
}

function ubahSidebar(){
    if(window.innerWidth <= 850){
        dashboardAktif.classList.toggle("buka");
    }else{
        dashboardAktif.classList.toggle("ciut");
    }
}

const dashboardAktif = dashboardPJ || document.getElementById("dashboardAdmin");

if(dashboardAktif){

    document.getElementById("tombolSidebar").addEventListener("click", ubahSidebar);
    document.getElementById("tombolSidebarMobile").addEventListener("click", ubahSidebar);
    document.getElementById("tirai").addEventListener("click", function () {
        dashboardAktif.classList.remove("buka");
    });

    document.querySelectorAll(".dash-menu-induk").forEach((tombol) => {
        tombol.addEventListener("click", function () {
            const submenu = document.getElementById(this.getAttribute("aria-controls"));
            const terbuka = this.getAttribute("aria-expanded") === "true";
            this.setAttribute("aria-expanded", String(!terbuka));
            submenu.hidden = terbuka;
        });
    });
}

const judulDashboard = {
    beranda: "Beranda", konfirmasi: "Konfirmasi & Pelepasan", cari: "Cari Ruang & Kalender",
    ajukan: "Ajukan Peminjaman", pengajuan: "Daftar & Status Pengajuan", lapor: "Lapor Ketidaksesuaian", identitas: "Identitas & Akses",
    antrean: "Pengajuan & Riwayat", jadwal: "Jadwal & Pola Kelas", kalender: "Kalender & Konflik", fasilitas: "Daftar Fasilitas",
    operasional: "Operasional Ruang", aktivitas: "Riwayat Aktivitas", penugasan: "Daftar Penugasan PJ", monitor: "Konfirmasi H-1", laporan: "Laporan Ketidaksesuaian"
};
const roleDashboard = dashboardPJ ? "PJ" : "Admin";
const isiDashboard = document.getElementById("isiDashboard");
const dialogDashboard = document.getElementById("dialogDashboard");
const labelStatus = {menunggu: "Menunggu Keputusan", disetujui: "Disetujui", ditolak: "Ditolak", dibatalkan: "Dibatalkan", dialokasikan: "Dialokasikan", tersedia: "Tersedia", konflik: "Konflik", belum: "Belum Terverifikasi", sudah: "Sudah Dikonfirmasi"};
const fasilitasDemo = [
    {nama: "GDS 517", jenis: "kelas", gedung: "Gedung Dewi Sartika", lantai: 5},
    {nama: "GDS 607", jenis: "kelas", gedung: "Gedung Dewi Sartika", lantai: 6},
    {nama: "GDS 608", jenis: "kelas", gedung: "Gedung Dewi Sartika", lantai: 6},
    {nama: "GDS 613", jenis: "kelas", gedung: "Gedung Dewi Sartika", lantai: 6, kapasitas: 13},
    {nama: "GdM 215", jenis: "kelas", gedung: "Gedung M", lantai: 2},
    {nama: "GHA 109", jenis: "kelas", gedung: "Gedung Hasyim Asy’arie", lantai: 1},
    ...[507,508,509,510,511,512,513,514,515].map((n) => ({nama: "GDS " + n, jenis: "lab", gedung: "Gedung Dewi Sartika", lantai: 5, terverifikasi: ![509,510,511].includes(n)}))
];
const jadwalDemo = [
    ["Metode Simulasi Statistika", "S 24 A – Statistika 2024 A", "FL/MA", "GDS 508", "07:45", "10:15"],
    ["Perancangan dan Analisis Sistem *)", "IK 24 A – Ilmu Komputer 2024 A", "SA", "GDS 512", "07:45", "10:15"],
    ["Dasar–Dasar Pemrograman", "IK 26 B – Ilmu Komputer 2026 B", "MI/AR", "GDS 514", "07:45", "10:15"],
    ["Analisis Peubah Ganda", "S 24 B – Statistika 2024 B", "SR/NN", "GDS 515", "07:45", "10:15"],
    ["Aljabar Linier", "PM 26 A – Pend. Matematika 2026 A", "AS/NP", "GDS 608", "07:45", "10:15"],
    ["Bahasa Inggris", "M 26 A – Matematika 2026 A", "DB", "GdM 215", "08:00", "09:40"],
    ["Aljabar Abstrak (Sesi 1)", "M 24 A – Matematika 2024 A", "IH", "GDS 607", "08:00", "09:40"],
    ["Pengantar Animasi Komputer", "PM 25 C – Pend. Matematika 2025 C", "AA/KR", "GDS 507", "10:15", "12:45"],
    ["Teori Bilangan", "M 26 A – Matematika 2026 A", "DE/KZ", "GDS 607", "13:00", "14:40"]
].map((j,i) => ({id: i+1, mataKuliah: j[0], kelas: j[1], dosen: j[2], ruang: j[3], mulai: j[4], selesai: j[5], tanggal: "2026-11-02"}));
const dataAwal = {
    pengajuan: daftarPengajuan, pertemuan: daftarPertemuan[0], fasilitas: fasilitasDemo, jadwal: jadwalDemo,
    penutupan: [{id: "CL-001", ruang: "GDS 608", tanggal: "2026-11-05", mulai: "08:00", selesai: "17:00", alasan: "Pemeliharaan fasilitas (data simulasi)"}],
    laporan: [{id: "LAP-001", ruang: "GDS 607", tanggal: "2026-11-11", mulai: "13:30", uraian: "Terindikasi bentrokan informasi penggunaan ruangan.", selesai: false}],
    aktivitas: [{waktu: "8 Nov 2026, 09.15 WIB", pelaku: "Sistem Demo", tindakan: "Data contoh dimuat", ket: "Semua data simulasi untuk evaluasi frontend.", jenis: "semua"}]
};
let dataDashboard;
try{
    dataDashboard = JSON.parse(localStorage.getItem("matraDataDashboard")) || JSON.parse(JSON.stringify(dataAwal));
}catch(e){
    dataDashboard = JSON.parse(JSON.stringify(dataAwal));
}
let halamanDashboard = "beranda";
let tabDashboard = 0;
let pesanDashboard = "";
let filterDashboard = {jenis: "all", tanggal: "2026-11-02", mulai: "09:00", selesai: "11:00", ruang: "all"};
let awalPekan = "2026-11-02";

function aman(teks){
    return String(teks ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function simpanData(tindakan, ket, jenis){
    dataDashboard.aktivitas.unshift({waktu: new Date().toLocaleString("id-ID", {timeZone: "Asia/Jakarta"}) + " WIB", pelaku: roleDashboard === "PJ" ? "PJ Demo MATRA" : "Admin", tindakan: tindakan, ket: ket, jenis: jenis});
    localStorage.setItem("matraDataDashboard", JSON.stringify(dataDashboard));
}
function keluarDashboard(){
    localStorage.removeItem("matraAkses");
    window.location.href = "login" + roleDashboard + ".html";
}
function resetSimulasi(){
    if(roleDashboard === "Admin" && confirm("Reset semua data simulasi MATRA?")){
        localStorage.removeItem("matraDataDashboard");
        dataDashboard = JSON.parse(JSON.stringify(dataAwal));
        pesanDashboard = "Data simulasi dikembalikan ke awal.";
        bukaHalaman("beranda");
    }
}
function bukaHalaman(nama){
    if(window.location.hash === "#" + nama){
        tampilkanHalaman();
    }else{
        window.location.hash = nama;
    }
}
function gantiTab(nomor){
    tabDashboard = nomor;
    tampilkanHalaman();
}
function buatTab(daftar){
    return `<div class="dash-tab">${daftar.map((nama,i) => `<button type="button" class="${tabDashboard === i ? "aktif" : ""}" onclick="gantiTab(${i})">${nama}</button>`).join("")}</div>`;
}
function lencanaDashboard(status, teks){
    return `<span class="dash-lencana ${status}">${teks || labelStatus[status] || status}</span>`;
}
function buatTabel(kolom, baris){
    return `<div class="dash-tabel-wadah"><table class="dash-tabel"><thead><tr>${kolom.map((k) => `<th scope="col">${k}</th>`).join("")}</tr></thead><tbody>${baris.length ? baris.map((b) => `<tr>${b.map((isi) => `<td>${isi}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${kolom.length}">Belum ada data.</td></tr>`}</tbody></table></div>`;
}
function tombolDashboard(teks, aksi, utama){
    return `<button type="button" class="${utama ? "dash-tombol-utama" : "dash-tombol-garis"}" onclick="${aksi}">${teks}</button>`;
}
function panelDashboard(judul, ket, isi, kelas = ""){
    return `<section class="dash-panel ${kelas}"><h2 class="dash-panel-judul">${judul}</h2>${ket ? `<p class="dash-keterangan">${ket}</p>` : ""}${isi}</section>`;
}
function pilihanRuang(terpilih, semua = false){
    return (semua ? `<option value="all">Semua ruangan</option>` : "") + dataDashboard.fasilitas.map((r) => `<option value="${aman(r.nama)}" ${r.nama === terpilih ? "selected" : ""}>${aman(r.nama)}</option>`).join("");
}
function buatInput(label, nama, tipe, nilai = "", tambahan = ""){
    return `<label>${label}<input type="${tipe}" name="${nama}" value="${aman(nilai)}" ${tambahan}></label>`;
}
function buatSelectRuang(label, nama, nilai){
    return `<label>${label}<select name="${nama}">${pilihanRuang(nilai)}</select></label>`;
}
function buatForm(nama, isi, tombol, kelas = ""){
    return `<form class="dash-form ${kelas}" onsubmit="prosesFormDashboard(event, '${nama}')">${isi}<div class="penuh dash-baris-tombol"><button class="dash-tombol-utama" type="submit">${tombol}</button></div></form>`;
}
function judulHalamanDashboard(judul){
    return `<div class="dash-jejak-halaman"><a href="#beranda">Dashboard ${roleDashboard}</a><span>›</span><span>${judul}</span></div><h1 class="dash-judul-subhalaman">${judul}</h1><p class="dash-keterangan-halaman">${roleDashboard === "PJ" ? "Area penanggung jawab mata kuliah · Data dan interaksi dalam mode simulasi frontend." : "Pusat pengelolaan MATRA · Semua aksi dan perubahan adalah simulasi browser."}</p>`;
}
function buatTabelPengajuan(data, admin){
    return buatTabel([admin ? "NOMOR / URUT" : "NOMOR", "RUANGAN", "JADWAL", "STATUS", "TINDAKAN"], data.map((p) => [
        `<strong>${aman(p.kode)}</strong>${admin && p.urut ? `<small>#${p.urut} · ${aman(p.diterima)}</small>` : ""}`, aman(p.ruang), `<strong>${formatTanggal(p.tanggal,"short")}</strong><small>${p.mulai}–${p.selesai} WIB</small>`, lencanaDashboard(p.status), tombolDashboard(admin && p.status === "menunggu" ? "Verifikasi" : "Lihat detail", `detailPengajuan('${p.kode}')`)
    ]));
}
function berandaPJ(){
    const p = dataDashboard.pertemuan;
    const menunggu = dataDashboard.pengajuan.filter((p) => p.status === "menunggu");
    return `<div class="dash-sambutan"><div><p class="dash-label">BERANDA PJ</p><h1 class="dash-judul-besar">Selamat datang, PJ Demo</h1><p class="dash-sub-judul">Pantau konfirmasi kelas dan pengajuan tanpa menu yang berulang.</p></div><a class="dash-tombol-utama" href="#cari">Cari ruang　→</a></div>
        <div class="dash-statistik">${buatStatistik("Konfirmasi diperlukan", p.terkonfirmasi ? 0 : 1, "Pertemuan 11 Nov 2026", "▣", "kuning")}${buatStatistik("Pengajuan menunggu",menunggu.length,"Menunggu keputusan Admin","▤","hijau")}${buatStatistik("Total pengajuan",dataDashboard.pengajuan.length,"Buka detail pengajuan terbaru","✓","hijau")}</div>
        <div class="dash-panel-grid"><section class="dash-panel"><div class="dash-panel-kepala"><h2 class="dash-panel-judul">Pertemuan yang perlu diperhatikan</h2><a class="dash-lihat-semua" href="#konfirmasi">Lihat semua →</a></div>${p.terkonfirmasi ? `<p class="dash-kosong">Semua pertemuan sudah dikonfirmasi.</p>` : buatPertemuan(p)}<div class="dash-pengingat"><span class="dash-pengingat-ikon">ⓘ</span><div><h3 class="dash-pengingat-judul">Pengingat H-1</h3><p class="dash-pengingat-teks">Tanpa konfirmasi, alokasi resmi tetap dilindungi.</p></div></div></section><section class="dash-panel"><div class="dash-panel-kepala"><h2 class="dash-panel-judul">Pengajuan terbaru</h2><a href="#pengajuan" class="dash-lihat-semua">Lihat semua →</a></div>${dataDashboard.pengajuan.slice(0,3).map(buatPengajuan).join("")}<div class="dash-aksi-cepat"><a href="#cari">▣　Cari ruangan</a><a href="#ajukan">▤　Ajukan peminjaman</a><a href="#lapor">▧　Lapor ketidaksesuaian</a><a href="#konfirmasi">✓　Konfirmasi pelaksanaan</a></div></section></div>`;
}
function berandaAdmin(){
    const antrean = dataDashboard.pengajuan.filter((p) => p.status === "menunggu").sort((a,b) => a.urut-b.urut);
    return `<div class="dash-sambutan"><div><p class="dash-label">PUSAT PENGELOLAAN</p><h1 class="dash-judul-besar">Ringkasan Dashboard</h1><p class="dash-sub-judul">Prioritaskan keputusan peminjaman, bentrokan jadwal, dan konfirmasi kelas.</p></div><a class="dash-tombol-utama" href="#antrean">Buka antrean　→</a></div><div class="dash-statistik admin">${buatStatistik("Pengajuan menunggu",antrean.length,"Perlu verifikasi dan keputusan","▤","kuning")}${buatStatistik("Klaim ruang beririsan",52,"Entri contoh potensi konflik","⚠","merah")}${buatStatistik("PJ belum konfirmasi",dataDashboard.pertemuan.terkonfirmasi ? 0 : 1,"Alokasi tetap dilindungi","◷","hijau")}${buatStatistik("Laporan masuk",dataDashboard.laporan.filter((l) => !l.selesai).length,"Perlu tindak lanjut","▧","hijau")}</div><div class="dash-panel-grid admin"><section class="dash-panel"><div class="dash-panel-kepala"><div><h2 class="dash-panel-judul">Antrean terbaru</h2><p class="dash-keterangan">Urutan penerimaan permohonan valid (data simulasi).</p></div><a class="dash-lihat-semua" href="#antrean">Lihat semua →</a></div>${buatTabelPengajuan(antrean.slice(0,3),true)}</section><section class="dash-panel"><h2 class="dash-panel-judul">Perlu perhatian</h2><br><a class="dash-pengajuan" href="#kalender"><div><strong>⚠　Konflik jadwal GDS 613</strong><p class="dash-pengajuan-ket">Dua klaim alokasi pada interval yang beririsan.</p></div>›</a><a class="dash-pengajuan" href="#monitor"><div><strong>◷　Konfirmasi H-1 belum masuk</strong><p class="dash-pengajuan-ket">Tindak lanjuti kelas tanpa melepas alokasi.</p></div>›</a><a class="dash-pengajuan" href="#laporan"><div><strong>▧　Laporan ketidaksesuaian</strong><p class="dash-pengajuan-ket">Catat pemeriksaan sebelum melakukan koreksi.</p></div>›</a></section></div>`;
}
function halamanKonfirmasi(){
    const p = dataDashboard.pertemuan;
    return `<section class="dash-panel"><p class="dash-label">KOMPUTER DAN MASYARAKAT A</p><h2 class="dash-panel-judul" style="margin:12px 0">${aman(p.ruang)}</h2><p class="dash-keterangan">11 November 2026 · 13:30–15:10 WIB</p>${lencanaDashboard(p.dilepas ? "tersedia" : "dialokasikan",p.dilepas ? "Dilepas" : "Dialokasikan")} ${lencanaDashboard(p.terkonfirmasi ? "sudah" : "belum",p.mode || "Belum Dikonfirmasi")}</section><section class="dash-panel"><h3 class="dash-judul-kecil">Konfirmasi pelaksanaan</h3><p class="dash-keterangan">Pengingat H-1: alokasi tetap dilindungi walaupun PJ belum mengonfirmasi.</p><form onsubmit="prosesFormDashboard(event,'konfirmasi')"><div class="dash-pilihan"><label><input type="radio" name="mode" value="Tetap Offline" ${p.mode !== "Berubah Online" ? "checked" : ""} ${p.dilepas ? "disabled" : ""}><strong>Tetap Offline</strong><p>Kelas tetap menggunakan ruangan sesuai jadwal resmi.</p></label><label><input type="radio" name="mode" value="Berubah Online" ${p.mode === "Berubah Online" ? "checked" : ""} ${p.dilepas ? "disabled" : ""}><strong>Berubah Online</strong><p>Kelas dilaksanakan daring. Ruangan tidak otomatis dilepas.</p></label></div><button class="dash-tombol-utama" ${p.dilepas ? "disabled" : ""}>Simpan konfirmasi</button></form></section><section class="dash-panel"><h3 class="dash-judul-kecil">Lepaskan alokasi (opsional)</h3><p class="dash-keterangan">Tindakan pelepasan berbeda dari konfirmasi online. Setelah dilepas, ruang dapat diajukan pihak lain.</p><button class="dash-tombol-merah" onclick="lepasAlokasi()" ${p.mode !== "Berubah Online" || p.dilepas ? "disabled" : ""}>Lepaskan alokasi ⚠</button><p class="dash-keterangan">${p.dilepas ? "Alokasi telah dilepas." : "Simpan pilihan Berubah Online terlebih dahulu sebelum melepas ruangan."}</p></section>`;
}
function halamanAjukan(){
    return `<div class="dash-pengingat"><span>ⓘ</span><div><h3 class="dash-pengingat-judul">Pengajuan tidak sama dengan persetujuan</h3><p class="dash-pengingat-teks">Setelah dikirim, status awal adalah Menunggu Keputusan. Hanya admin yang dapat menyetujui atau menolak.</p></div></div><section class="dash-panel">${buatForm("ajukan",buatInput("Penanggung jawab","pj","text","PJ Demo MATRA","readonly")+buatInput("Kelas mata kuliah","kelas","text","Komputer dan Masyarakat A","readonly")+buatSelectRuang("Ruang / lab *","ruang",filterDashboard.ruang === "all" ? "GDS 507" : filterDashboard.ruang)+buatInput("Tanggal *","tanggal","date",filterDashboard.tanggal,"required")+buatInput("Waktu mulai (WIB) *","mulai","time",filterDashboard.mulai,"required")+buatInput("Waktu selesai (WIB) *","selesai","time",filterDashboard.selesai,"required")+`<label class="penuh">Keperluan peminjaman *<textarea name="alasan" minlength="10" required placeholder="Contoh: kelas pengganti untuk perkuliahan Komputer dan Masyarakat..."></textarea><span class="dash-keterangan">Jelaskan tujuan dan kebutuhan penggunaan (minimal 10 karakter).</span></label>`,"Kirim pengajuan")}<a class="dash-lihat-semua" href="#cari">Cari ruangan lain →</a></section>`;
}
function halamanPengajuan(){
    const status = ["semua","menunggu","disetujui","ditolak","dibatalkan"][tabDashboard];
    return `<section class="dash-panel"><div class="dash-panel-kepala"><div><h2 class="dash-panel-judul">Pengajuan Saya</h2><p class="dash-keterangan">Satu tempat untuk memantau status, keputusan, alasan penolakan, dan pembatalan pengajuan.</p></div><a class="dash-lihat-semua" href="#ajukan">Ajukan baru →</a></div>${buatTab(["Semua","Menunggu","Disetujui","Ditolak","Dibatalkan"])}${buatTabelPengajuan(dataDashboard.pengajuan.filter((p) => status === "semua" || p.status === status),false)}</section>`;
}
function halamanLapor(){
    return panelDashboard("Laporan ketidaksesuaian ruang atau jadwal","Laporan masuk ke admin untuk diperiksa; tidak mengubah hak alokasi secara otomatis.",buatForm("lapor",`<div class="penuh">${buatSelectRuang("Ruang terkait","ruang","GDS 607")}</div>`+buatInput("Tanggal","tanggal","date","2026-11-02","required")+buatInput("Waktu (WIB)","mulai","time","09:00","required")+`<label class="penuh">Uraian laporan<textarea name="uraian" required minlength="10" placeholder="Tuliskan kondisi sebenarnya dan apa yang tidak sesuai..."></textarea></label>`,"Kirim laporan"),"sempit");
}
function halamanIdentitas(){
    const data = [["Nama","PJ Demo MATRA (simulasi)"],["Program Studi","S1 Ilmu Komputer"],["Mata kuliah","Komputer dan Masyarakat"],["Kelas","A"],["Semester","2026/2027 Ganjil (contoh)"],["Status akses","Aktif"],["Batas akses","Hanya penugasan sendiri"]];
    return `<section class="dash-panel sempit"><h3 class="dash-judul-kecil">Identitas dan lingkup penugasan PJ</h3><br>${data.map((d) => `<div class="dash-identitas"><span>${d[0]}</span><span>${d[1]}</span></div>`).join("")}</section>`;
}
function bentrokWaktu(a,mulai,selesai){
    return a.mulai < selesai && mulai < a.selesai;
}
function statusRuangDashboard(ruang,tanggal,mulai,selesai,kecuali = ""){
    const r = dataDashboard.fasilitas.find((f) => f.nama === ruang);
    const penutupan = dataDashboard.penutupan.filter((p) => p.ruang === ruang && p.tanggal === tanggal && bentrokWaktu(p,mulai,selesai));
    const jadwal = dataDashboard.jadwal.filter((j) => j.ruang === ruang && j.tanggal === tanggal && bentrokWaktu(j,mulai,selesai));
    const pengajuan = dataDashboard.pengajuan.filter((p) => p.kode !== kecuali && p.status === "disetujui" && p.ruang === ruang && p.tanggal === tanggal && bentrokWaktu(p,mulai,selesai));
    const p = dataDashboard.pertemuan;
    const kelas = !p.dilepas && p.ruang === ruang && p.tanggal === tanggal && bentrokWaktu(p,mulai,selesai) ? 1 : 0;
    const jumlah = jadwal.length + pengajuan.length + kelas;
    if(jumlah > 1 || (jumlah && penutupan.length)) return "konflik";
    if(penutupan.length) return "dibatalkan";
    if(tanggal === "2026-11-02" && ["GDS 512","GDS 515"].includes(ruang) && mulai < "10:15" && selesai > "09:00") return "konflik";
    if(jumlah) return "dialokasikan";
    if(!r || r.terverifikasi === false) return "belum";
    return "tersedia";
}
function halamanCari(){
    const f = filterDashboard;
    const ruang = dataDashboard.fasilitas.filter((r) => f.jenis === "all" || f.jenis === r.jenis).sort((a,b) => (a.jenis === "lab" ? 0 : 1)-(b.jenis === "lab" ? 0 : 1));
    const ket = {tersedia:"Belum terdapat pemakaian terjadwal pada tanggal dan interval pilihan (data simulasi).", dialokasikan:"Slot digunakan atau dilindungi oleh jadwal Semester 125 / peminjaman yang disetujui.", belum:"Ruangan ini belum memiliki entri jadwal dengan lokasi yang dapat diverifikasi. Jangan menganggapnya tersedia tanpa konfirmasi pengelola.", konflik:"Terdapat kegiatan atau penutupan yang beririsan dalam ruangan fisik yang sama.", dibatalkan:"Ruangan ditutup pada interval pilihan."};
    return `<section class="dash-panel" style="background:#f0f3f5">${buatForm("cari",`<label>Jenis fasilitas<select name="jenis"><option value="all" ${f.jenis==="all"?"selected":""}>Semua fasilitas</option><option value="kelas" ${f.jenis==="kelas"?"selected":""}>Ruang Kuliah</option><option value="lab" ${f.jenis==="lab"?"selected":""}>Lab Komputer</option></select></label>`+buatInput("Tanggal","tanggal","date",f.tanggal,"required")+buatInput("Waktu mulai","mulai","time",f.mulai,"required")+buatInput("Waktu selesai","selesai","time",f.selesai,"required"),"Perbarui hasil","lima")}</section>${buatTab(["Hasil Pencarian","Kalender Ketersediaan"])}${tabDashboard === 1 ? buatKalender() : `<div class="dash-kartu-grid">${ruang.map((r) => {const status = statusRuangDashboard(r.nama,f.tanggal,f.mulai,f.selesai); return `<section class="dash-panel"><div class="dash-kartu-atas"><h3>${r.nama}</h3>${lencanaDashboard(status,status === "dibatalkan" ? "Tidak Tersedia" : undefined)}</div><p class="dash-keterangan">${r.gedung} · ${r.jenis === "lab" ? "Lab komputer" : "Ruang kuliah"}</p><p class="dash-keterangan">${ket[status]}</p>${status === "tersedia" ? `<a class="dash-lihat-semua" href="#ajukan" onclick="pilihRuangAjukan('${r.nama}')">Ajukan peminjaman →</a>` : ""}${tombolDashboard("Lihat kalender",`lihatKalenderRuang('${r.nama}')`)}</section>`}).join("")}</div>`}`;
}
function pilihRuangAjukan(ruang){filterDashboard.ruang = ruang;}
function lihatKalenderRuang(ruang){filterDashboard.ruang = ruang; tabDashboard = 1; tampilkanHalaman();}
function halamanAntrean(){
    let isi;
    if(tabDashboard === 0){
        isi = panelDashboard("Antrean pengajuan valid","Permohonan diproses berdasarkan waktu penerimaan dan nomor urut pada data simulasi.",buatTabelPengajuan(dataDashboard.pengajuan.filter((p) => p.status === "menunggu").sort((a,b)=>a.urut-b.urut),true));
    }else if(tabDashboard === 1){
        isi = panelDashboard("Riwayat pengajuan","Daftar keputusan dan pembatalan pengajuan.",buatTabelPengajuan(dataDashboard.pengajuan.filter((p) => p.status !== "menunggu"),true));
    }else{
        isi = panelDashboard("Alternatif ruangan","Pilih permohonan yang menunggu untuk melihat alternatif berdasarkan interval yang diajukan.",buatTabel(["NOMOR","RUANG","TINDAKAN"],dataDashboard.pengajuan.filter((p)=>p.status==="menunggu").map((p)=>[p.kode,p.ruang,tombolDashboard("Lihat alternatif",`alternatifRuang('${p.kode}')`)])));
    }
    return buatTab(["Perlu Keputusan","Riwayat Pengajuan","Alternatif Ruangan"]) + isi;
}
function halamanFasilitas(){
    const jenis = tabDashboard === 0 ? "kelas" : "lab";
    return buatTab(["Ruang Kuliah","Lab Komputer"]) + `<div class="dash-kartu-grid">${dataDashboard.fasilitas.filter((r)=>r.jenis===jenis).map((r)=>`<section class="dash-panel"><div class="dash-kartu-atas"><div><h3>▧　${r.nama}</h3><p class="dash-keterangan">${r.gedung} · lantai ${r.lantai}</p></div></div>${r.kapasitas ? `<div class="dash-identitas"><span>Kursi</span><span>${r.kapasitas} kursi</span></div>` : ""}<div class="dash-identitas"><span>Catatan admin</span><span>${aman(r.catatan || "Belum ada catatan tambahan")}</span></div>${tombolDashboard("Ubah catatan fasilitas",`ubahCatatanFasilitas('${r.nama}')`)}</section>`).join("")}</div>`;
}
function halamanOperasional(){
    let isi;
    if(tabDashboard === 0){
        isi = panelDashboard("Catat penutupan ruang","Penutupan memengaruhi pencarian dan pemeriksaan konflik pada simulasi.",buatForm("tutup",buatSelectRuang("Fasilitas","ruang","GDS 608")+buatInput("Tanggal","tanggal","date","2026-11-05","required")+buatInput("Mulai","mulai","time","09:00","required")+buatInput("Selesai","selesai","time","11:00","required")+buatInput("Alasan","alasan","text","Pemeliharaan fasilitas (contoh)","required"),"Tambahkan penutupan","lima"))+buatTabel(["ID","FASILITAS","TANGGAL","INTERVAL","ALASAN"],dataDashboard.penutupan.map((p)=>[p.id,p.ruang,formatTanggal(p.tanggal,"short"),`${p.mulai}–${p.selesai} WIB`,aman(p.alasan)]));
    }else{
        isi = panelDashboard("Pemindahan alokasi","Pemindahan jadwal tidak mengubah waktu perkuliahan.",buatForm("pindah",`<label>Jadwal<select name="id">${dataDashboard.jadwal.map((j)=>`<option value="${j.id}">${aman(j.mataKuliah)} · ${j.ruang}</option>`).join("")}</select></label>`+buatSelectRuang("Ruang tujuan","ruang","GDS 607"),"Pindahkan alokasi"));
    }
    return buatTab(["Penutupan Ruang","Pemindahan Alokasi"]) + isi;
}
function halamanAktivitas(){
    const jenis = ["semua","fasilitas","peminjaman"][tabDashboard];
    return buatTab(["Semua Aktivitas","Perubahan Fasilitas","Keputusan Peminjaman"])+panelDashboard("Riwayat sistem demo","Catatan simulasi ini tidak menggantikan audit log server pada sistem produksi.",buatTabel(["WAKTU","PELAKU","TINDAKAN","KETERANGAN"],dataDashboard.aktivitas.filter((a)=>jenis==="semua"||jenis===a.jenis).map((a)=>[aman(a.waktu),aman(a.pelaku),aman(a.tindakan),aman(a.ket)])));
}
function halamanPenugasan(){
    return panelDashboard("Daftar penugasan PJ","Daftar penugasan dan lingkup akses PJ.",buatTabel(["KELAS","PROGRAM STUDI","PJ","SEMESTER","HAK"],[["Komputer dan Masyarakat · 2025 B","S1 Ilmu Komputer","PJ Demo MATRA","2026/2027 Ganjil","Tetap Offline"],["Basis Data · 2025 B","S1 Ilmu Komputer","PJ Kelas B","2026/2027 Ganjil","Penugasan contoh"],["Perancangan dan Pemrograman Web · 2025 A","S1 Ilmu Komputer","PJ Kelas A","2026/2027 Ganjil","Penugasan contoh"]])+`<div class="dash-pengingat" style="margin-top:20px"><div><h3 class="dash-pengingat-judul">Lingkup akses terpisah</h3><p>PJ hanya boleh bertindak pada kelas yang ditugaskan.</p></div></div>`);
}
function halamanMonitor(){
    const p = dataDashboard.pertemuan;
    return `<div class="dash-pengingat"><div><h3 class="dash-pengingat-judul">Konfirmasi tidak otomatis membebaskan ruangan</h3><p class="dash-pengingat-teks">Saat PJ belum menjawab H-1, alokasi tetap Dialokasikan. Admin dapat meninjau tanpa menghapusnya sepihak.</p></div></div>${buatTabel(["KELAS","RUANG","PERTEMUAN","KONFIRMASI PJ","ALOKASI"],[[aman(p.mataKuliah),p.ruang,`${formatTanggal(p.tanggal,"short")} · ${p.mulai}–${p.selesai} WIB`,lencanaDashboard(p.terkonfirmasi ? "sudah" : "belum",p.mode || "Belum Dikonfirmasi"),lencanaDashboard(p.dilepas ? "tersedia" : "dialokasikan",p.dilepas ? "Dilepas" : "Dialokasikan")]])}`;
}
function halamanLaporan(){
    return panelDashboard("Laporan ketidaksesuaian","Laporan tidak otomatis mengubah jadwal resmi ataupun alokasi.",buatTabel(["NOMOR","RUANGAN","TANGGAL","KETERANGAN","STATUS","TINDAKAN"],dataDashboard.laporan.map((l)=>[l.id,l.ruang,formatTanggal(l.tanggal,"short"),aman(l.uraian),lencanaDashboard(l.selesai ? "sudah" : "menunggu",l.selesai ? "Ditindaklanjuti" : "Belum ditindaklanjuti"),tombolDashboard(l.selesai ? "Lihat catatan" : "Tindak lanjuti",`detailLaporan('${l.id}')`)])));
}
function halamanJadwal(){
    let isi;
    if(tabDashboard === 0){
        const f = filterDashboard;
        const jadwal = dataDashboard.jadwal.filter((j)=>j.tanggal===f.tanggal && (f.ruang==="all" || j.ruang===f.ruang));
        isi = panelDashboard("Jadwal Semester 125 — alokasi ruangan","Data contoh transkripsi jadwal mahasiswa v01; waktu WIB dan kode dosen sesuai sumber. Tidak mencakup ujian UTS/UAS.",`<div class="dash-filter"><label>Tanggal<input type="date" value="${f.tanggal}" onchange="filterJadwal('tanggal',this.value)"></label><label>Ruang<select onchange="filterJadwal('ruang',this.value)">${pilihanRuang(f.ruang,true)}</select></label><span>${jadwal.length} alokasi contoh pada tanggal terpilih</span><button class="dash-tombol-garis" onclick="gantiTab(1)">Tambah jadwal simulasi →</button></div>`+buatTabel(["MATA KULIAH / KELAS","KODE DOSEN","RUANG","TANGGAL","WAKTU","STATUS"],jadwal.map((j)=>[`<strong>${aman(j.mataKuliah)}</strong><small>${aman(j.kelas)}</small>`,aman(j.dosen),j.ruang,formatTanggal(j.tanggal,"short"),`${j.mulai}–${j.selesai} WIB`,lencanaDashboard("dialokasikan")])));
    }else if(tabDashboard === 1){
        isi = panelDashboard("Tambah jadwal simulasi","Masukkan alokasi jadwal baru.",buatForm("jadwal",buatInput("Mata kuliah","mataKuliah","text","","required")+buatInput("Kelas","kelas","text","","required")+buatInput("Kode dosen","dosen","text","","required")+buatSelectRuang("Ruang","ruang","GDS 607")+buatInput("Tanggal","tanggal","date","2026-11-02","required")+buatInput("Mulai","mulai","time","09:00","required")+buatInput("Selesai","selesai","time","11:00","required"),"Tambah jadwal"));
    }else{
        isi = panelDashboard("Pola perkuliahan","Contoh pola Semester 125.",buatTabel(["PEKAN","GRUP LURING"],[["Pekan 10","X dan A"],["Pekan 11","Contoh pola belum tersedia"]]));
    }
    return buatTab(["Jadwal Resmi","Tambah Jadwal","Pola Perkuliahan"]) + isi;
}
function filterJadwal(nama,nilai){filterDashboard[nama] = nilai; tampilkanHalaman();}
function tambahHari(tanggal,jumlah){
    const d = new Date(tanggal + "T12:00:00Z"); d.setUTCDate(d.getUTCDate()+jumlah); return d.toISOString().slice(0,10);
}
function pindahPekan(arah){awalPekan=tambahHari(awalPekan,arah*7);tampilkanHalaman();}
function buatKalender(){
    const tanggal = Array.from({length:5},(_,i)=>tambahHari(awalPekan,i));
    const waktu = [["07:45","10:15"],["08:00","09:40"],["08:00","17:00"],["09:00","11:00"],["10:00","11:40"],["11:00","12:40"],["13:00","14:40"],["14:45","17:15"]];
    const ruang = filterDashboard.ruang === "all" ? "GdM 215" : filterDashboard.ruang;
    return `<section class="dash-panel"><div class="dash-panel-kepala"><div><h3 class="dash-judul-kecil">▣ Jadwal & ketersediaan ruangan</h3><p class="dash-keterangan">Pilih slot untuk melihat mata kuliah, kode dosen, dan jam selesai.</p><strong style="color:#006569">Pekan simulasi · Grup luring: X dan A</strong></div><div class="dash-filter"><label>Ruang<select onchange="filterJadwal('ruang',this.value)">${pilihanRuang(filterDashboard.ruang,true)}</select></label><button class="dash-tombol-garis" onclick="pindahPekan(-1)">‹</button><span>${formatTanggal(tanggal[0],"short")} – ${formatTanggal(tanggal[4],"short")}</span><button class="dash-tombol-garis" onclick="pindahPekan(1)">›</button></div></div><div class="dash-kalender"><table><thead><tr><th>Ruangan / Jam (WIB)</th>${tanggal.map((d,i)=>`<th>${["Sen","Sel","Rab","Kam","Jum"][i]}, ${formatTanggal(d,"short")}</th>`).join("")}</tr></thead><tbody>${waktu.map((w,i)=>`<tr><td>${i===0?`<strong>${ruang}</strong><br>`:""}${w[0]}–${w[1]}</td>${tanggal.map((d)=>{const s=statusRuangDashboard(ruang,d,w[0],w[1]); return `<td><button class="dash-slot ${s}" onclick="detailSlot('${ruang}','${d}','${w[0]}','${w[1]}')">${s==="dibatalkan"?"Tidak Tersedia":labelStatus[s]}</button></td>`}).join("")}</tr>`).join("")}</tbody></table></div><div class="dash-baris-tombol">${lencanaDashboard("tersedia")}${lencanaDashboard("dialokasikan")}${lencanaDashboard("dibatalkan","Tidak Tersedia")}${lencanaDashboard("konflik")}</div></section>`;
}
function halamanKalender(){
    return buatTab(["Kalender Bersama","Tinjauan Konflik"])+(tabDashboard===0?buatKalender():panelDashboard("Tinjauan Konflik","Daftar contoh potensi konflik, bukan 52 entri jadwal lengkap.",buatTabel(["RUANG","KETERANGAN","TINDAKAN"],[["GDS 613","Dua klaim alokasi pada interval yang beririsan.",tombolDashboard("Lihat jadwal","gantiTab(0)")],["GDS 512","Potensi konflik data simulasi.",tombolDashboard("Lihat jadwal","gantiTab(0)")],["GDS 515","Potensi konflik data simulasi.",tombolDashboard("Lihat jadwal","gantiTab(0)")]])));
}

function bukaDialog(judul,isi){
    dialogDashboard.innerHTML = `<h2>${judul}</h2>${isi}<div class="dash-baris-tombol"><button class="dash-tombol-garis" onclick="dialogDashboard.close()">Tutup</button></div>`;
    if(!dialogDashboard.open) dialogDashboard.showModal();
}
function detailPengajuan(kode){
    const p = dataDashboard.pengajuan.find((p)=>p.kode===kode);
    if(!p) return;
    let aksi = "";
    if(p.status === "menunggu"){
        if(roleDashboard === "Admin"){
            const s = statusRuangDashboard(p.ruang,p.tanggal,p.mulai,p.selesai,p.kode);
            aksi = `<p>Status slot: ${lencanaDashboard(s,s === "dibatalkan" ? "Tidak Tersedia" : undefined)}</p><label>Catatan keputusan<textarea id="catatanKeputusan" placeholder="Alasan penolakan wajib diisi"></textarea></label><div class="dash-baris-tombol"><button class="dash-tombol-utama" onclick="putuskanPengajuan('${kode}','disetujui')" ${s !== "tersedia" ? "disabled" : ""}>Setujui</button><button class="dash-tombol-merah" onclick="putuskanPengajuan('${kode}','ditolak')">Tolak</button>${tombolDashboard("Alternatif ruang",`alternatifRuang('${kode}')`)}</div>`;
        }else{
            aksi = `<button class="dash-tombol-merah" onclick="batalkanPengajuan('${kode}')">Batalkan pengajuan</button>`;
        }
    }
    bukaDialog("Detail " + kode,`<p><strong>${p.ruang}</strong> · ${formatTanggal(p.tanggal,"long")}</p><p>${p.mulai}–${p.selesai} WIB</p><p>${lencanaDashboard(p.status)}</p><p>Keperluan: ${aman(p.keperluan || "Peminjaman ruang (data contoh)")}</p><p>Catatan: ${aman(p.alasan || "Belum ada catatan")}</p>${aksi}`);
}
function putuskanPengajuan(kode,status){
    if(roleDashboard !== "Admin") return;
    const p = dataDashboard.pengajuan.find((p)=>p.kode===kode);
    if(!p || p.status !== "menunggu") return;
    const alasan = document.getElementById("catatanKeputusan").value.trim();
    if(status === "ditolak" && !alasan){alert("Isi alasan penolakan terlebih dahulu.");return;}
    if(status === "disetujui" && statusRuangDashboard(p.ruang,p.tanggal,p.mulai,p.selesai,p.kode)!=="tersedia"){alert("Slot belum tersedia.");return;}
    p.status = status;
    p.alasan = alasan;
    simpanData("Keputusan peminjaman",kode + " " + labelStatus[status],"peminjaman");
    selesaiDashboard("Keputusan pengajuan berhasil disimpan.");
}
function batalkanPengajuan(kode){
    if(roleDashboard !== "PJ") return;
    const p=dataDashboard.pengajuan.find((p)=>p.kode===kode);
    if(p && p.status === "menunggu" && confirm("Batalkan pengajuan ini?")){
        p.status="dibatalkan";
        simpanData("Pembatalan pengajuan",kode,"peminjaman");
        selesaiDashboard("Pengajuan dibatalkan.");
    }
}
function alternatifRuang(kode){
    const p=dataDashboard.pengajuan.find((p)=>p.kode===kode);
    if(!p) return;
    const ruang=dataDashboard.fasilitas.filter((r)=>r.nama!==p.ruang && statusRuangDashboard(r.nama,p.tanggal,p.mulai,p.selesai)==="tersedia");
    bukaDialog("Alternatif ruangan",`<p>Untuk ${kode} · ${p.mulai}–${p.selesai} WIB</p>${ruang.length ? ruang.map((r)=>`<div class="dash-identitas"><strong>${r.nama}</strong><span>${r.gedung}</span></div>`).join("") : "<p>Tidak ada alternatif terverifikasi.</p>"}<p class="dash-keterangan">Alternatif tidak otomatis mengubah permohonan.</p>`);
}
function ubahCatatanFasilitas(nama){
    const r=dataDashboard.fasilitas.find((r)=>r.nama===nama);
    bukaDialog("Ubah catatan " + nama,`<form onsubmit="prosesFormDashboard(event,'catatan')"><input type="hidden" name="ruang" value="${nama}"><label>Catatan admin<textarea name="catatan">${aman(r.catatan || "")}</textarea></label><div class="dash-baris-tombol"><button class="dash-tombol-utama">Simpan catatan</button></div></form>`);
}
function detailLaporan(id){
    const l=dataDashboard.laporan.find((l)=>l.id===id);
    bukaDialog("Laporan " + id,`<p>${l.ruang} · ${formatTanggal(l.tanggal,"long")}</p><p>${aman(l.uraian)}</p>${l.selesai ? `<p>Catatan: ${aman(l.catatan)}</p>` : `<form onsubmit="prosesFormDashboard(event,'tindak')"><input type="hidden" name="id" value="${id}"><label>Catatan pemeriksaan<textarea name="catatan" required></textarea></label><div class="dash-baris-tombol"><button class="dash-tombol-utama">Simpan tindak lanjut</button></div></form>`}`);
}
function detailSlot(ruang,tanggal,mulai,selesai){
    const status=statusRuangDashboard(ruang,tanggal,mulai,selesai);
    const jadwal=dataDashboard.jadwal.filter((j)=>j.ruang===ruang && j.tanggal===tanggal && bentrokWaktu(j,mulai,selesai));
    const p=dataDashboard.pertemuan;
    if(!p.dilepas && p.ruang===ruang && p.tanggal===tanggal && bentrokWaktu(p,mulai,selesai)) jadwal.push(p);
    const pengajuan=dataDashboard.pengajuan.filter((p)=>p.ruang===ruang && p.tanggal===tanggal && p.status==="disetujui" && bentrokWaktu(p,mulai,selesai));
    const tutup=dataDashboard.penutupan.filter((p)=>p.ruang===ruang && p.tanggal===tanggal && bentrokWaktu(p,mulai,selesai));
    bukaDialog(ruang,`<p>${formatTanggal(tanggal,"long")} · ${mulai}–${selesai} WIB</p><p>${lencanaDashboard(status,status === "dibatalkan" ? "Tidak Tersedia" : undefined)}</p>${jadwal.map((j)=>`<p>${aman(j.mataKuliah)} · ${aman(j.dosen || "Kode dosen belum terdata")} · ${j.mulai}–${j.selesai}</p>`).join("")}${pengajuan.map((p)=>`<p>${p.kode} · Peminjaman disetujui · ${p.mulai}–${p.selesai}</p>`).join("")}${tutup.map((p)=>`<p>Penutupan: ${aman(p.alasan)} · ${p.mulai}–${p.selesai}</p>`).join("")}${!jadwal.length&&!pengajuan.length&&!tutup.length?"<p>Belum ada rincian alokasi pada data contoh.</p>":""}`);
}
function lepasAlokasi(){
    const p=dataDashboard.pertemuan;
    if(roleDashboard !== "PJ" || p.mode !== "Berubah Online" || p.dilepas) return;
    if(confirm("Lepaskan alokasi ruang untuk pertemuan ini?")){
        p.dilepas=true;
        simpanData("Pelepasan alokasi",p.ruang,"jadwal");
        selesaiDashboard("Alokasi berhasil dilepas.");
    }
}
function selesaiDashboard(pesan,halaman){
    if(dialogDashboard.open) dialogDashboard.close();
    pesanDashboard=pesan;
    if(halaman) bukaHalaman(halaman); else tampilkanHalaman();
}
function buatNomor(data,kunci,awalan){
    const nomor=Math.max(0,...data.map((d)=>Number(d[kunci].split("-")[1])||0))+1;
    return awalan + "-" + String(nomor).padStart(3,"0");
}
function prosesFormDashboard(e,nama){
    e.preventDefault();
    const f=Object.fromEntries(new FormData(e.target));
    if(f.mulai && f.selesai && f.selesai<=f.mulai){alert("Waktu selesai harus lebih besar dari waktu mulai.");return;}
    if(nama==="cari" && roleDashboard==="PJ"){
        Object.assign(filterDashboard,f); filterDashboard.ruang="all"; awalPekan=f.tanggal; tabDashboard=0; tampilkanHalaman(); return;
    }
    if(nama==="konfirmasi" && roleDashboard==="PJ"){
        if(dataDashboard.pertemuan.dilepas || !["Tetap Offline","Berubah Online"].includes(f.mode)) return;
        dataDashboard.pertemuan.terkonfirmasi=true; dataDashboard.pertemuan.mode=f.mode;
        simpanData("Konfirmasi perkuliahan",f.mode,"jadwal"); selesaiDashboard("Konfirmasi berhasil disimpan.");
    }else if(nama==="ajukan" && roleDashboard==="PJ"){
        if(f.alasan.trim().length<10){alert("Keperluan minimal 10 karakter.");return;}
        const kode=buatNomor(dataDashboard.pengajuan,"kode","REQ");
        const urut=Math.max(0,...dataDashboard.pengajuan.map((p)=>p.urut||0))+1;
        dataDashboard.pengajuan.unshift({kode:kode,urut:urut,diterima:new Date().toLocaleString("id-ID",{timeZone:"Asia/Jakarta"}),ruang:f.ruang,tanggal:f.tanggal,mulai:f.mulai,selesai:f.selesai,keperluan:f.alasan.trim(),status:"menunggu"});
        simpanData("Pengajuan peminjaman",kode,"peminjaman"); selesaiDashboard("Pengajuan berhasil dikirim. Menunggu keputusan Admin.","pengajuan");
    }else if(nama==="lapor" && roleDashboard==="PJ"){
        if(f.uraian.trim().length<10){alert("Uraian minimal 10 karakter.");return;}
        const id=buatNomor(dataDashboard.laporan,"id","LAP");
        dataDashboard.laporan.unshift({id:id,ruang:f.ruang,tanggal:f.tanggal,mulai:f.mulai,uraian:f.uraian.trim(),selesai:false});
        simpanData("Laporan masuk",id,"laporan"); selesaiDashboard("Laporan berhasil dikirim kepada Admin.");
    }else if(roleDashboard==="Admin"){
        if(nama==="catatan"){
            const r=dataDashboard.fasilitas.find((r)=>r.nama===f.ruang); r.catatan=f.catatan.trim();
            simpanData("Perubahan fasilitas",r.nama,"fasilitas"); selesaiDashboard("Catatan fasilitas berhasil disimpan.");
        }else if(nama==="tindak"){
            if(!f.catatan.trim()){alert("Isi catatan pemeriksaan.");return;}
            const l=dataDashboard.laporan.find((l)=>l.id===f.id); l.selesai=true; l.catatan=f.catatan.trim();
            simpanData("Tindak lanjut laporan",l.id,"laporan"); selesaiDashboard("Tindak lanjut berhasil disimpan.");
        }else if(nama==="tutup"){
            if(!f.alasan.trim()){alert("Isi alasan penutupan.");return;}
            dataDashboard.penutupan.push({...f,id:buatNomor(dataDashboard.penutupan,"id","CL")});
            simpanData("Penutupan ruang",f.ruang,"fasilitas"); selesaiDashboard("Penutupan ruang berhasil dicatat.");
        }else if(nama==="jadwal"){
            if(statusRuangDashboard(f.ruang,f.tanggal,f.mulai,f.selesai)!=="tersedia" && !confirm("Slot tidak tersedia atau belum terverifikasi. Catat sebagai simulasi konflik?")) return;
            dataDashboard.jadwal.push({...f,id:Math.max(0,...dataDashboard.jadwal.map((j)=>j.id))+1});
            simpanData("Tambah jadwal",f.mataKuliah,"jadwal"); filterDashboard.tanggal=f.tanggal; filterDashboard.ruang="all"; tabDashboard=0; selesaiDashboard("Jadwal simulasi berhasil ditambahkan.");
        }else if(nama==="pindah"){
            const j=dataDashboard.jadwal.find((j)=>j.id===Number(f.id));
            if(!j || j.ruang===f.ruang){alert("Pilih ruang tujuan yang berbeda.");return;}
            if(statusRuangDashboard(f.ruang,j.tanggal,j.mulai,j.selesai)!=="tersedia"){alert("Ruang tujuan belum tersedia.");return;}
            const lama=j.ruang; j.ruang=f.ruang;
            simpanData("Pemindahan alokasi",lama + " ke " + f.ruang,"jadwal"); selesaiDashboard("Alokasi berhasil dipindahkan.");
        }
    }
}
function tampilkanHalaman(){
    if(!isiDashboard) return;
    const daftarHalaman=roleDashboard==="PJ" ? {beranda:berandaPJ,konfirmasi:halamanKonfirmasi,cari:halamanCari,ajukan:halamanAjukan,pengajuan:halamanPengajuan,lapor:halamanLapor,identitas:halamanIdentitas} : {beranda:berandaAdmin,antrean:halamanAntrean,jadwal:halamanJadwal,kalender:halamanKalender,fasilitas:halamanFasilitas,operasional:halamanOperasional,aktivitas:halamanAktivitas,penugasan:halamanPenugasan,monitor:halamanMonitor,laporan:halamanLaporan};
    let nama=window.location.hash.slice(1)||"beranda";
    if(!Object.hasOwn(daftarHalaman,nama)) nama="beranda";
    if(nama!==halamanDashboard){tabDashboard=0;halamanDashboard=nama;window.scrollTo(0,0);}
    document.querySelectorAll(".dash-submenu").forEach((submenu)=>{
        const aktif=submenu.querySelector(`a[href="#${nama}"]`);
        const induk=document.querySelector(`[aria-controls="${submenu.id}"]`);
        submenu.querySelectorAll("a").forEach((a)=>a.classList.toggle("aktif",a===aktif));
        if(aktif){submenu.hidden=false;induk.setAttribute("aria-expanded","true");}
        induk.classList.toggle("aktif",!!aktif);
    });
    isiDashboard.innerHTML=(nama==="beranda"?"":judulHalamanDashboard(judulDashboard[nama]))+(pesanDashboard?`<p class="dash-notif" role="status">${aman(pesanDashboard)}</p>`:"")+daftarHalaman[nama]();
    pesanDashboard="";
    dashboardAktif.classList.remove("buka");
}
if(dashboardAktif){
    if(localStorage.getItem("matraAkses")!==roleDashboard){
        window.location.replace("login"+roleDashboard+".html");
    }else{
        tampilkanHalaman();
        window.addEventListener("hashchange",tampilkanHalaman);
        window.addEventListener("storage",function(e){
            if(e.key==="matraDataDashboard"){
                dataDashboard=e.newValue?JSON.parse(e.newValue):JSON.parse(JSON.stringify(dataAwal));
                tampilkanHalaman();
            }
            if(e.key==="matraAkses" && e.newValue!==roleDashboard) window.location.replace("login"+roleDashboard+".html");
        });
    }
}
if(formLogin && localStorage.getItem("matraAkses")){
    const roleLogin=formLogin.querySelector('input[name="password"]')?"Admin":"PJ";
    if(localStorage.getItem("matraAkses")===roleLogin) window.location.replace("dashboard"+roleLogin+".html");
}
