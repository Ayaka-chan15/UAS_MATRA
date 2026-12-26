/* Keterangan versi statis: penanda demo, tombol atur ulang data, dan daftar akun demo di halaman login. */
document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    function notice(className) {
        const element = document.createElement("p");
        element.className = className;
        element.dataset.staticNotice = "";
        element.append("Versi demo statis: data hanya tersimpan di browser ini dan tidak dibagikan ke perangkat lain. ");

        const reset = document.createElement("button");
        reset.type = "button";
        reset.textContent = "Atur ulang data demo";
        reset.style.cssText = "padding:0;border:0;background:none;color:inherit;font:inherit;font-weight:600;text-decoration:underline;cursor:pointer";
        reset.addEventListener("click", () => {
            if (!window.confirm("Hapus semua perubahan di browser ini dan kembalikan data contoh awal?")) return;
            MatraStatic.reset();
            location.reload();
        });
        element.append(reset);
        return element;
    }

    document.querySelector(".footer-bawah")?.append(notice(""));

    const dashboard = document.getElementById("isiDashboard");
    if (dashboard) {
        const element = notice("dash-keterangan");
        element.style.cssText = `margin:0;padding:0 ${getComputedStyle(dashboard).paddingLeft} 32px`;
        dashboard.after(element);
    }

    const form = document.querySelector("[data-login]");
    if (!form) return;

    const roles = form.dataset.loginRole === "PJ" ? ["PJ"] : ["ADMIN", "SUPER_ADMIN"];
    const box = document.createElement("div");
    box.dataset.staticAccounts = "";
    box.style.cssText = "padding:16px 2.2rem;border:1px solid #cbd3d3;border-top:0;text-align:center";
    box.innerHTML = '<p class="dash-keterangan" style="margin:0 0 10px">Akun demo, klik untuk mengisi formulir:</p><div class="dash-baris-tombol" style="justify-content:center"></div>';

    for (const account of MatraStatic.accounts.filter(item => roles.includes(item.role))) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "dash-tombol-garis";
        button.textContent = account.name;
        button.addEventListener("click", () => {
            for (const [name, value] of [["email", account.email], ["password", MatraStatic.password]]) {
                const input = form.elements.namedItem(name);
                input.value = value;
                input.dispatchEvent(new Event("blur")); // index.js memindahkan label saat kolom terisi.
            }
            form.querySelector('[type="submit"]').focus();
        });
        box.lastElementChild.append(button);
    }
    form.closest(".card-login-login").after(box);
});
