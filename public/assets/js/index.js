function moveToLoginPage() { window.location.href = "/loginPJ.html"; }
const menuBtn = document.getElementById("menuBtn");
if (menuBtn) {
    const nav = document.querySelector("header nav");
    nav.id ||= "navigasi-utama";
    menuBtn.setAttribute("aria-controls", nav.id);
    function setMenu(open) {
        nav.classList.toggle("open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Tutup navigasi" : "Buka navigasi");
    }
    setMenu(false);
    menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
    document.addEventListener("keydown", event => {
        if (event.key !== "Escape" || !nav.classList.contains("open")) return;
        setMenu(false);
        menuBtn.focus();
    });
}
document.querySelectorAll(".input").forEach(input => {
    const sync = () => input.parentElement.classList.toggle("focus", input === document.activeElement || input.value !== "");
    input.addEventListener("focus", sync);
    input.addEventListener("blur", sync);
    sync();
});

const dashboardAktif = document.querySelector("#dashboardPJ, #dashboardAdmin");
const isiDashboard = document.getElementById("isiDashboard");
const roleDashboard = dashboardAktif?.id === "dashboardPJ" ? "PJ" : "ADMIN";
const titles = {beranda:"Beranda", akun:"Akun Pengguna", matakuliah:"Mata Kuliah", dosen:"Dosen", fasilitas:"Daftar Fasilitas", penugasan:"Daftar Penugasan PJ", identitas:"Identitas & Akses", jadwal:"Jadwal & Pola Kelas", konfirmasi:"Konfirmasi & Pelepasan", monitor:"Monitoring Pertemuan", kalender:"Kalender Ruangan", cari:"Cari Ruang & Lab", ajukan:"Ajukan Peminjaman", pengajuan:"Pengajuan Saya", antrean:"Pengajuan & Riwayat", lapor:"Laporan Ketidaksesuaian", laporan:"Laporan Ketidaksesuaian", operasional:"Operasional Ruang", aktivitas:"Riwayat Aktivitas", password:"Ganti Password"};

function syncSidebar() {
    const small = innerWidth <= 850;
    const open = small && dashboardAktif.classList.contains("buka");
    dashboardAktif.querySelector("aside").inert = small && !open;
    dashboardAktif.querySelector(".dash-isi").inert = open;
    document.getElementById("tombolSidebarMobile").setAttribute("aria-expanded",String(open));
}

function tampilkanHalaman() {
    if (!isiDashboard || !MatraAuth.user) return;
    const admin = MatraAuth.user.role === "ADMIN";
    const allowed = admin ? ["beranda","akun","matakuliah","dosen","fasilitas","penugasan","jadwal","monitor","kalender","antrean","laporan","operasional","aktivitas","password"] : ["beranda","identitas","konfirmasi","cari","ajukan","pengajuan","lapor","password"];
    let page = location.hash.slice(1) || "beranda";
    if (!allowed.includes(page)) page = "beranda";
    document.querySelectorAll(".dash-submenu").forEach(submenu => {
        const link = submenu.querySelector(`a[href="#${page}"]`);
        const parent = document.querySelector(`[aria-controls="${submenu.id}"]`);
        submenu.querySelectorAll("a").forEach(item => {
            item.classList.toggle("aktif", item === link);
            if (item === link) item.setAttribute("aria-current", "page"); else item.removeAttribute("aria-current");
        });
        if (link) { submenu.hidden = false; parent.setAttribute("aria-expanded", "true"); }
        parent.classList.toggle("aktif", Boolean(link));
    });
    isiDashboard.innerHTML = `<h1 class="dash-judul-subhalaman">${titles[page]}</h1><p class="dash-keterangan-halaman">Data terhubung ke server MATRA. Waktu ditampilkan dalam WIB.</p>`;
    if (MatraMaster.handles(page, MatraAuth.user.role)) MatraMaster.render(isiDashboard, page);
    else MatraWorkflow.render(isiDashboard, page);
    dashboardAktif.classList.remove("buka");
    syncSidebar();
}

async function periksaSesiDashboard(background = false) {
    const previous = MatraAuth.user;
    if (!background) {
        isiDashboard.setAttribute("aria-busy", "true");
        isiDashboard.innerHTML = '<p role="status">Memeriksa sesi...</p>';
    }
    try {
        const user = await MatraAuth.currentUser();
        if (!user) { location.replace(roleDashboard === "ADMIN" ? "/loginAdmin.html" : "/loginPJ.html"); return; }
        if (user.role !== roleDashboard) { location.replace(MatraAuth.dashboardUrl(user.role)); return; }
        document.querySelector(".dash-portal-nama").textContent = user.name;
        isiDashboard.querySelector("[data-session-error]")?.remove();
        if (background && previous?.id === user.id) return;
        const dialog = document.getElementById("dialogDashboard");
        if (dialog.open) dialog.close();
        tampilkanHalaman();
    } catch (error) {
        if (!background) isiDashboard.innerHTML = '<p role="alert" data-session-error></p><button type="button" class="dash-tombol-utama" onclick="periksaSesiDashboard()">Coba lagi</button>';
        let message = isiDashboard.querySelector("[data-session-error]");
        if (!message) { message = document.createElement("p"); message.dataset.sessionError = ""; message.setAttribute("role", "alert"); isiDashboard.prepend(message); }
        message.textContent = error.message;
    } finally { isiDashboard.setAttribute("aria-busy", "false"); }
}

async function keluarDashboard() {
    const buttons = document.querySelectorAll('[onclick="keluarDashboard()"]');
    buttons.forEach(button => { button.disabled = true; });
    try { await MatraAuth.logout(); location.replace(roleDashboard === "ADMIN" ? "/loginAdmin.html" : "/loginPJ.html"); }
    catch (error) {
        let message = document.querySelector("[data-session-error]");
        if (!message) { message = document.createElement("p"); message.dataset.sessionError = ""; message.setAttribute("role", "alert"); isiDashboard.prepend(message); }
        message.textContent = error.message;
        buttons.forEach(button => { button.disabled = false; });
    }
}

if (dashboardAktif) {
    const mobile = document.getElementById("tombolSidebarMobile");
    const sidebar = dashboardAktif.querySelector("aside");
    sidebar.id = "sidebarDashboard";
    mobile.setAttribute("aria-controls",sidebar.id);
    const toggle = () => {
        if (innerWidth <= 850) {
            const open = dashboardAktif.classList.toggle("buka");
            syncSidebar();
            (open ? document.getElementById("tombolSidebar") : mobile).focus();
        }
        else document.getElementById("tombolSidebar").setAttribute("aria-expanded", String(!dashboardAktif.classList.toggle("ciut")));
    };
    document.getElementById("tombolSidebar").addEventListener("click", toggle);
    mobile.addEventListener("click", toggle);
    document.getElementById("tirai").onclick = () => { dashboardAktif.classList.remove("buka"); syncSidebar(); mobile.focus(); };
    document.addEventListener("keydown", event => {
        if (!dashboardAktif.classList.contains("buka")) return;
        if (event.key === "Escape") { dashboardAktif.classList.remove("buka"); syncSidebar(); mobile.focus(); }
        if (event.key === "Tab") {
            const controls = [...sidebar.querySelectorAll("button,a[href]")].filter(element => element.offsetParent && !element.disabled);
            const first = controls[0], last = controls.at(-1);
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
    });
    window.addEventListener("resize",syncSidebar);
    syncSidebar();
    document.querySelectorAll(".dash-menu-induk").forEach(button => button.onclick = () => {
        const submenu = document.getElementById(button.getAttribute("aria-controls"));
        submenu.hidden = !submenu.hidden;
        button.setAttribute("aria-expanded", String(!submenu.hidden));
    });
    periksaSesiDashboard();
    window.addEventListener("hashchange", tampilkanHalaman);
    window.addEventListener("pageshow", event => { if (event.persisted) periksaSesiDashboard(); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) periksaSesiDashboard(true); });
    window.addEventListener("matra-session-expired", () => location.replace(roleDashboard === "ADMIN" ? "/loginAdmin.html" : "/loginPJ.html"));
}
