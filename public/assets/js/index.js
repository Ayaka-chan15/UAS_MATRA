function moveToLoginPage() {
    window.location.href = "/loginPJ.html";
}

const menuButton = document.getElementById("menuBtn");

if (menuButton) {
    const navigation = document.querySelector("header nav");
    navigation.id ||= "navigasi-utama";
    menuButton.setAttribute("aria-controls", navigation.id);

    function setNavigationOpen(open) {
        navigation.classList.toggle("open", open);
        menuButton.setAttribute("aria-expanded", String(open));
        menuButton.setAttribute("aria-label", open ? "Tutup navigasi" : "Buka navigasi");
    }

    setNavigationOpen(false);
    menuButton.addEventListener("click", () => {
        setNavigationOpen(!navigation.classList.contains("open"));
    });

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape" || !navigation.classList.contains("open")) return;

        setNavigationOpen(false);
        menuButton.focus();
    });
}

document.querySelectorAll(".input").forEach(input => {
    const syncFocusState = () => {
        const isFocusedOrFilled = input === document.activeElement || input.value !== "";
        input.parentElement.classList.toggle("focus", isFocusedOrFilled);
    };

    input.addEventListener("focus", syncFocusState);
    input.addEventListener("blur", syncFocusState);
    syncFocusState();
});

const dashboardRoot = document.querySelector("#dashboardPJ, #dashboardAdmin");
const dashboardContent = document.getElementById("isiDashboard");
const dashboardRole = dashboardRoot?.id === "dashboardPJ" ? "PJ" : "ADMIN";

const pageTitles = {
    beranda: "Beranda",
    akun: "Akun Pengguna",
    matakuliah: "Mata Kuliah",
    dosen: "Dosen",
    fasilitas: "Daftar Fasilitas",
    penugasan: "Daftar Penugasan PJ",
    identitas: "Identitas & Akses",
    jadwal: "Jadwal & Pola Kelas",
    konfirmasi: "Konfirmasi & Pelepasan",
    monitor: "Monitoring Pertemuan",
    kalender: "Kalender Ruangan",
    cari: "Cari Ruang & Lab",
    ajukan: "Ajukan Peminjaman",
    pengajuan: "Pengajuan Saya",
    antrean: "Pengajuan & Riwayat",
    lapor: "Laporan Ketidaksesuaian",
    laporan: "Laporan Ketidaksesuaian",
    operasional: "Operasional Ruang",
    aktivitas: "Riwayat Aktivitas",
    password: "Ganti Password",
};

const pagesByRole = {
    ADMIN: [
        "beranda", "akun", "matakuliah", "dosen", "fasilitas", "penugasan", "jadwal",
        "monitor", "kalender", "antrean", "laporan", "operasional", "aktivitas", "password",
    ],
    PJ: ["beranda", "identitas", "konfirmasi", "cari", "ajukan", "pengajuan", "lapor", "password"],
};

function syncSidebar() {
    const isMobile = innerWidth <= 850;
    const isOpen = isMobile && dashboardRoot.classList.contains("buka");

    dashboardRoot.querySelector("aside").inert = isMobile && !isOpen;
    dashboardRoot.querySelector(".dash-isi").inert = isOpen;
    document.getElementById("tombolSidebarMobile").setAttribute("aria-expanded", String(isOpen));
}

function tampilkanHalaman() {
    if (!dashboardContent || !MatraAuth.user) return;

    const pageRole = MatraAuth.user.role;
    const allowedPages = pagesByRole[pageRole === "ADMIN" ? "ADMIN" : "PJ"];
    let page = location.hash.slice(1) || "beranda";

    if (!allowedPages.includes(page)) page = "beranda";

    document.querySelectorAll(".dash-submenu").forEach(submenu => {
        const activeLink = submenu.querySelector(`a[href="#${page}"]`);
        const parentButton = document.querySelector(`[aria-controls="${submenu.id}"]`);

        submenu.querySelectorAll("a").forEach(link => {
            const isActive = link === activeLink;
            link.classList.toggle("aktif", isActive);

            if (isActive) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });

        if (activeLink) {
            submenu.hidden = false;
            parentButton.setAttribute("aria-expanded", "true");
        }

        parentButton.classList.toggle("aktif", Boolean(activeLink));
    });

    dashboardContent.innerHTML = `<h1 class="dash-judul-subhalaman">${pageTitles[page]}</h1>`
        + `<p class="dash-keterangan-halaman">Data terhubung ke server MATRA. Waktu ditampilkan dalam WIB.</p>`;

    if (MatraMaster.handles(page, pageRole)) MatraMaster.render(dashboardContent, page);
    else MatraWorkflow.render(dashboardContent, page);

    dashboardRoot.classList.remove("buka");
    syncSidebar();
}

async function periksaSesiDashboard(background = false) {
    const previousUser = MatraAuth.user;

    if (!background) {
        dashboardContent.setAttribute("aria-busy", "true");
        dashboardContent.innerHTML = '<p role="status">Memeriksa sesi...</p>';
    }

    try {
        const user = await MatraAuth.currentUser();

        if (!user) {
            location.replace(dashboardRole === "ADMIN" ? "/loginAdmin.html" : "/loginPJ.html");
            return;
        }

        if (user.role !== dashboardRole) {
            location.replace(MatraAuth.dashboardUrl(user.role));
            return;
        }

        document.querySelector(".dash-portal-nama").textContent = user.name;
        dashboardContent.querySelector("[data-session-error]")?.remove();

        if (background && previousUser?.id === user.id) return;

        const dialog = document.getElementById("dialogDashboard");
        if (dialog.open) dialog.close();
        tampilkanHalaman();
    } catch (error) {
        if (!background) {
            dashboardContent.innerHTML = '<p role="alert" data-session-error></p>'
                + '<button type="button" class="dash-tombol-utama" onclick="periksaSesiDashboard()">Coba lagi</button>';
        }

        let message = dashboardContent.querySelector("[data-session-error]");
        if (!message) {
            message = document.createElement("p");
            message.dataset.sessionError = "";
            message.setAttribute("role", "alert");
            dashboardContent.prepend(message);
        }

        message.textContent = error.message;
    } finally {
        dashboardContent.setAttribute("aria-busy", "false");
    }
}

async function keluarDashboard() {
    const buttons = document.querySelectorAll('[onclick="keluarDashboard()"]');
    buttons.forEach(button => {
        button.disabled = true;
    });

    try {
        await MatraAuth.logout();
        location.replace(dashboardRole === "ADMIN" ? "/loginAdmin.html" : "/loginPJ.html");
    } catch (error) {
        let message = document.querySelector("[data-session-error]");

        if (!message) {
            message = document.createElement("p");
            message.dataset.sessionError = "";
            message.setAttribute("role", "alert");
            dashboardContent.prepend(message);
        }

        message.textContent = error.message;
        buttons.forEach(button => {
            button.disabled = false;
        });
    }
}

if (dashboardRoot) {
    const mobileMenuButton = document.getElementById("tombolSidebarMobile");
    const sidebar = dashboardRoot.querySelector("aside");
    const sidebarButton = document.getElementById("tombolSidebar");

    sidebar.id = "sidebarDashboard";
    mobileMenuButton.setAttribute("aria-controls", sidebar.id);

    const toggleSidebar = () => {
        if (innerWidth <= 850) {
            const isOpen = dashboardRoot.classList.toggle("buka");
            syncSidebar();
            (isOpen ? sidebarButton : mobileMenuButton).focus();
        } else {
            sidebarButton.setAttribute("aria-expanded", String(!dashboardRoot.classList.toggle("ciut")));
        }
    };

    sidebarButton.addEventListener("click", toggleSidebar);
    mobileMenuButton.addEventListener("click", toggleSidebar);
    document.getElementById("tirai").onclick = () => {
        dashboardRoot.classList.remove("buka");
        syncSidebar();
        mobileMenuButton.focus();
    };

    document.addEventListener("keydown", event => {
        if (!dashboardRoot.classList.contains("buka")) return;

        if (event.key === "Escape") {
            dashboardRoot.classList.remove("buka");
            syncSidebar();
            mobileMenuButton.focus();
        }

        if (event.key === "Tab") {
            const controls = [...sidebar.querySelectorAll("button,a[href]")]
                .filter(element => element.offsetParent && !element.disabled);
            const first = controls[0];
            const last = controls.at(-1);

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    window.addEventListener("resize", syncSidebar);
    syncSidebar();

    document.querySelectorAll(".dash-menu-induk").forEach(button => {
        button.onclick = () => {
            const submenu = document.getElementById(button.getAttribute("aria-controls"));
            submenu.hidden = !submenu.hidden;
            button.setAttribute("aria-expanded", String(!submenu.hidden));
        };
    });

    periksaSesiDashboard();
    window.addEventListener("hashchange", tampilkanHalaman);
    window.addEventListener("pageshow", event => {
        if (event.persisted) periksaSesiDashboard();
    });
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) periksaSesiDashboard(true);
    });
    window.addEventListener("matra-session-expired", () => {
        location.replace(dashboardRole === "ADMIN" ? "/loginAdmin.html" : "/loginPJ.html");
    });
}
