   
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

    window.location.href = "dashboardPJ.html";
}

function loginAdmin(){
    const username = formLogin.querySelector('input[name="name"]').value.trim();
    const password = formLogin.querySelector('input[name="password"]').value;

    if(!username || !password){
        tampilkanError("Username dan password tidak boleh kosong.");
        return;
    }
    if(username !== akunAdmin.username || password !== akunAdmin.password){
        tampilkanError("Username atau password salah.");
        return;
    }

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
    {kode: "REQ-004", ruang: "GDS 508", tanggal: "2026-11-11", status: "disetujui"},
    {kode: "REQ-003", ruang: "GDS 507", tanggal: "2026-11-10", status: "ditolak"},
    {kode: "REQ-002", ruang: "GDS 507", tanggal: "2026-11-02", status: "menunggu"},
    {kode: "REQ-001", ruang: "GHA 201", tanggal: "2026-10-28", status: "menunggu"}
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
            <span class="dash-statistik-ikon ${warna}"><i class="${ikon}"></i></span>
        </div>`;
}

function buatPertemuan(pertemuan){
    const konfirmasi = pertemuan.terkonfirmasi
        ? `<span class="dash-lencana sudah">Sudah Dikonfirmasi</span>`
        : `<span class="dash-lencana belum">Belum Dikonfirmasi</span>`;
    const tombol = pertemuan.terkonfirmasi
        ? ""
        : `<button class="dash-tombol-garis" type="button">Konfirmasi kelas</button>`;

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
    const label = {disetujui: "Disetujui", ditolak: "Ditolak", menunggu: "Menunggu Keputusan"}[pengajuan.status];

    return `
        <a href="" class="dash-pengajuan">
            <div>
                <p class="dash-pengajuan-kode">${pengajuan.kode}</p>
                <p class="dash-pengajuan-ket">${pengajuan.ruang} · ${formatTanggal(pengajuan.tanggal, "short")}</p>
            </div>
            <div class="dash-pengajuan-kanan">
                <span class="dash-lencana ${pengajuan.status}">${label}</span>
                <i class="fas fa-arrow-right"></i>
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
        buatStatistik("Konfirmasi diperlukan", perluKonfirmasi.length, ketKonfirmasi, "far fa-calendar-days", "kuning") +
        buatStatistik("Pengajuan menunggu", menunggu.length, "Menunggu keputusan Admin", "far fa-clipboard", "hijau") +
        buatStatistik("Total pengajuan", daftarPengajuan.length, "Buka detail pengajuan terbaru", "far fa-circle-check", "hijau");

    document.getElementById("daftarPertemuan").innerHTML = perluKonfirmasi.length
        ? perluKonfirmasi.map(buatPertemuan).join("")
        : `<p class="dash-kosong">Semua pertemuan sudah dikonfirmasi.</p>`;

    document.getElementById("daftarPengajuan").innerHTML = daftarPengajuan.length
        ? daftarPengajuan.slice(0, 3).map(buatPengajuan).join("")
        : `<p class="dash-kosong">Belum ada pengajuan.</p>`;
}

function ubahSidebar(){
    if(window.innerWidth <= 850){
        dashboardPJ.classList.toggle("buka");
    }else{
        dashboardPJ.classList.toggle("ciut");
    }
}

if(dashboardPJ){
    tampilkanDashboardPJ();

    document.getElementById("tombolSidebar").addEventListener("click", ubahSidebar);
    document.getElementById("tombolSidebarMobile").addEventListener("click", ubahSidebar);
    document.getElementById("tirai").addEventListener("click", function () {
        dashboardPJ.classList.remove("buka");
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
