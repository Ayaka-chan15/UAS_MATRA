window.MatraExtras = (() => {
    const ui = MatraUI;

    function password(view) {
        const fields = [
            ui.field("current_password", "Password saat ini", "", "password", 'required autocomplete="current-password"'),
            ui.field("password", "Password baru (minimal 8 karakter)", "", "password", 'required minlength="8" maxlength="72" autocomplete="new-password"'),
            ui.field("password_confirmation", "Konfirmasi password baru", "", "password", 'required minlength="8" maxlength="72" autocomplete="new-password"'),
        ].join("");

        view.innerHTML = '<section class="dash-panel">'
            + '<h2>Ganti password</h2>'
            + '<p>Masukkan password saat ini. Setelah berhasil, Anda harus login kembali.</p>'
            + `<form class="dash-form live-form">${fields}`
            + '<p class="penuh master-error" role="alert"></p>'
            + '<button type="submit" class="dash-tombol-utama">Simpan password</button>'
            + '</form></section>';

        ui.bindForm(view.querySelector("form"), async values => {
            if (values.password !== values.password_confirmation) {
                throw new Error("Konfirmasi password tidak sesuai.");
            }

            await MatraAuth.request("/api/change-password", {method: "POST", body: values});
            location.replace(MatraAuth.user.role === "ADMIN" ? "/loginAdmin.html" : "/loginPJ.html");
        });
    }

    function audit(view) {
        view.innerHTML = '<section class="dash-panel">'
            + '<h2>Riwayat aktivitas</h2>'
            + '<p class="dash-keterangan">Aktivitas penting tercatat tanpa password atau token keamanan.</p>'
            + '<button type="button" class="dash-tombol-garis" data-audit-refresh>Perbarui</button>'
            + '<div data-audit-results></div><div data-audit-pager></div></section>';

        const results = view.querySelector("[data-audit-results]");
        let requestSequence = 0;

        async function load(page = 1) {
            const requestId = ++requestSequence;
            results.textContent = "Memuat riwayat...";

            try {
                const response = await MatraAuth.request(ui.query("/api/audit-logs", {page}));
                if (!view.isConnected || requestId !== requestSequence) return;

                const rows = response.data.map(row => [
                    ui.escape(ui.stamp(row.created_at)),
                    ui.escape(row.actor_name),
                    ui.escape(row.action),
                    `${ui.escape(row.object_type)} #${ui.escape(row.object_id)}`,
                    `<details><summary>Lihat detail</summary><pre class="audit-values">${ui.escape(JSON.stringify({sebelum: row.before, sesudah: row.after}, null, 2))}</pre></details>`,
                ]);

                results.innerHTML = ui.table(["Waktu", "Pengguna", "Aktivitas", "Objek", "Perubahan"], rows);
                ui.pager(view.querySelector("[data-audit-pager]"), response, load);
            } catch (error) {
                if (view.isConnected && requestId === requestSequence) {
                    results.textContent = ui.error(error);
                }
            }
        }

        view.querySelector("[data-audit-refresh]").onclick = () => load();
        load();
    }

    function calendar(view) {
        const dailyCalendar = document.createElement("section");
        dailyCalendar.className = "dash-panel";
        dailyCalendar.innerHTML = '<h2>Kalender konflik harian</h2>'
            + '<p>Memuat jadwal, reservasi, dan pengajuan yang bersaing. Konflik potensial bukan alokasi ganda yang sudah disetujui.</p>'
            + `<form class="dash-form live-form">${ui.field("date", "Tanggal", ui.today(), "date", "required")}`
            + '<div data-room-choice>'
            + ui.select("room_code", "Ruang", [["", "Semua ruangan"]])
            + '</div><p role="alert" class="penuh master-error"></p>'
            + '<button type="submit" class="dash-tombol-utama">Periksa konflik</button>'
            + '</form><div data-conflict-results></div>';

        view.append(dailyCalendar);

        const form = dailyCalendar.querySelector("form");
        const results = dailyCalendar.querySelector("[data-conflict-results]");
        let requestSequence = 0;

        async function load(values) {
            const requestId = ++requestSequence;
            results.textContent = "Memuat kalender...";

            try {
                const response = await MatraAuth.request(ui.query("/api/calendar", values));
                if (!view.isConnected || requestId !== requestSequence) return;

                const rows = response.data.map(row => [
                    ui.escape(row.room_code),
                    `${ui.escape(ui.time(row.start_time))}–${ui.escape(ui.time(row.end_time))}`,
                    `${ui.escape(row.subject)}<small>${ui.escape(row.lecturer || "")}</small>`,
                    ui.badge(row.status),
                    String(Number(row.pending)),
                    row.conflicts.length
                        ? `<strong class="master-error">${row.conflicts.map(ui.escape).join("<br>")}</strong>`
                        : "Tidak ada",
                ]);

                results.innerHTML = ui.table(
                    ["Ruang", "Waktu", "Mata kuliah / kegiatan", "Status", "Pengajuan", "Konflik"],
                    rows,
                );
            } catch (error) {
                if (view.isConnected && requestId === requestSequence) {
                    results.textContent = ui.error(error);
                }
            }
        }

        ui.bindForm(form, load);
        ui.all("/api/public/rooms")
            .then(rooms => {
                if (!view.isConnected) return;

                dailyCalendar.querySelector("[data-room-choice]").innerHTML = ui.select(
                    "room_code",
                    "Ruang",
                    [["", "Semua ruangan"], ...rooms.map(room => [room.room_code, room.room_code])],
                );
            })
            .catch(error => {
                form.querySelector('[role="alert"]').textContent = ui.error(error);
            });

        load({date: ui.today()});

        const weeklyCalendar = document.createElement("section");
        weeklyCalendar.innerHTML = "<h2>Kalender mingguan</h2>";
        view.append(weeklyCalendar);
        MatraRooms.mountCalendar(weeklyCalendar);
    }

    return {password, audit, calendar};
})();
