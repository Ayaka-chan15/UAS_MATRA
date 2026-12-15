window.MatraRooms = (() => {
    const U = MatraUI;
    function roomImage(type) {
        const file = type === "Lab Komputer" ? "lab-komputer.webp" : "ruang-kuliah.webp";
        return `<img class="room-illustration" src="/assets/images/${file}" alt="" width="1200" height="800">`;
    }

    function readDate(value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return U.today();
        const parsed = new Date(value + "T12:00:00Z");
        return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0,10) === value ? value : U.today();
    }
    function bookingLink(slot, privateView) {
        return privateView
            ? U.query("/dashboardPJ.html", {occurrence:slot.id, date:slot.occurrence_date}) + "#ajukan"
            : U.query("/loginPJ.html", {occurrence:slot.id, date:slot.occurrence_date});
    }
    function freeLink(room, filters, privateView) {
        return U.query(privateView ? "/dashboardPJ.html" : "/loginPJ.html", {room:room.room_code,date:filters.date,start:filters.start,end:filters.end}) + (privateView ? "#ajukan" : "");
    }
    function coversInterval(slot, filters) {
        return slot.bookable && slot.start_time.slice(0, 5) <= filters.start && slot.end_time.slice(0, 5) >= filters.end;
    }

    function cards(rooms, slots, filters, privateView = false, admin = false) {
        const eligible = slot => coversInterval(slot, filters);
        const future = Date.parse(filters.date + "T" + filters.start + ":00+07:00") > Date.now();
        const records = rooms.map(room => ({room, slots:slots.filter(slot=>slot.room_code === room.room_code)}));
        records.sort((a,b)=>Number(b.slots.some(eligible) || (future && !b.slots.length))-Number(a.slots.some(eligible) || (future && !a.slots.length)));
        if (!records.length) return U.empty("Belum ada ruangan yang sesuai. Admin perlu mencatat data ruang terlebih dahulu.");
        const interval = `${U.date(filters.date)} · ${filters.start}–${filters.end} WIB`;
        const calendar = U.query("/jadwalRuangan.html", {date: filters.date});
        const items = records.map(({room, slots}) => {
            const available = slots.filter(eligible);
            const free = future && !slots.length;
            const detail = U.query("/detailRuang.html", {
                ruang: room.room_code, type: filters.type, date: filters.date, start: filters.start, end: filters.end
            });
            const [tone, label] = roomStatus(slots, free || available.length, future);
            const actions = [];
            if (free && !admin) {
                actions.push(`<a class="room-book" href="${U.escape(freeLink(room, filters, privateView))}">
                    ${privateView ? "Ajukan ruang kosong" : "Login PJ untuk mengajukan"}
                </a>`);
            }
            if (!admin) {
                for (const slot of available) {
                    const hours = U.time(slot.start_time) + "–" + U.time(slot.end_time);
                    actions.push(`<a class="room-book" href="${U.escape(bookingLink(slot, privateView))}">
                        ${privateView ? "Ajukan slot" : "Login PJ untuk mengajukan slot"} ${U.escape(hours)} WIB
                    </a>`);
                }
            }
            return `<article class="room-card">
                <a class="room-detail-link" href="${U.escape(detail)}">
                    <div class="room-art">${roomImage(room.type)}</div>
                    <div class="room-info">
                        <div class="room-kind">${room.type === "Ruang Kelas" ? "Ruang Kuliah" : U.escape(room.type)}
                            <span class="room-state ${tone}">${label}</span>
                        </div>
                        <h3>${U.escape(room.room_code)}</h3>
                        <p>${U.escape(room.building || "Gedung belum dicatat")}</p>
                        <p class="room-location">
                            ${room.floor == null ? "" : `<svg width="16" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
                            </svg>Lantai ${U.escape(room.floor)} · `}${U.escape(room.capacity)} orang
                        </p>
                        <p class="room-time">${U.escape(interval)}</p>
                        <span class="room-more">Lihat detail <span aria-hidden="true">→</span></span>
                    </div>
                </a>
                ${actions.join("")}
            </article>`;
        });
        return `<div class="room-results-head">
            <div><h2>${rooms.length} ${filters.type === "lab" ? "lab komputer" : filters.type === "kelas" ? "ruang kuliah" : "ruangan"} ditemukan</h2>
            <p>${U.escape(interval)}</p></div>
            <a class="dash-tombol-garis" href="${U.escape(calendar)}">
                <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18"/>
                </svg> Lihat kalender
            </a>
        </div><div class="room-grid">${items.join("")}</div>`;
    }

    function roomStatus(slots, bookable, future) {
        if (bookable) return ["open", "Tersedia"];
        if (slots.some(slot => slot.status === "IN_PROGRESS")) return ["allocated", "Berlangsung"];
        if (!future) return ["closed", "Ditutup"];
        if (slots.some(slot => slot.status === "RESERVED")) return ["allocated", "Dipesan"];
        if (slots.some(slot => ["CONFIRMED", "PENDING_CONFIRMATION"].includes(slot.status))) {
            return ["allocated", "Dialokasikan"];
        }
        return ["closed", "Tidak tersedia"];
    }

    function searchForm(filters) {
        return `<form class="dash-form live-form" data-room-search>${U.select("type","Jenis ruang",[["all","Semua fasilitas"],["kelas","Ruang Kelas"],["lab","Lab Komputer"]],filters.type)}${U.field("date","Tanggal",filters.date,"date","required")}${U.field("start","Waktu mulai",filters.start,"time","required")}${U.field("end","Waktu selesai",filters.end,"time","required")}<p class="penuh master-error" role="alert"></p><div class="penuh"><button class="dash-tombol-utama" type="submit">Cari ketersediaan</button></div></form>`;
    }
    function mountSearch(container, {privateView = false, admin = false} = {}) {
        const params = new URLSearchParams(location.search);
        const filters = {type: ["kelas","lab"].includes(params.get("type")) ? params.get("type") : "all",date:readDate(params.get("date")),start:params.get("start") || "09:00",end:params.get("end") || "11:00"};
        const view = document.createElement("section");
        view.className = "live-data room-search";
        view.innerHTML = `<div class="dash-panel"><p class="dash-keterangan">Pilih ruang kosong atau slot yang dilepas. Slot yang dilepas dipinjam sesuai interval asal; ruang kosong dapat diajukan sesuai interval pilihan. Persetujuan Admin tetap diperlukan.</p>${searchForm(filters)}</div><div data-room-results aria-busy="true"></div>`;
        container.append(view);
        const form = view.querySelector("form");
        const results = view.querySelector("[data-room-results]");
        // Restore the search from the URL, not a second browser copy of the fields.
        form.autocomplete = "off";
        let sequence = 0;
        function clearResults() {
            ++sequence;
            results.replaceChildren();
            results.setAttribute("aria-busy", "false");
            form.querySelector('[role="alert"]').textContent = "";
        }
        form.addEventListener("input", clearResults);
        form.addEventListener("invalid", clearResults, true);
        async function search(values) {
            if (!form.checkValidity()) return;
            if (values.end <= values.start) {
                clearResults();
                throw new Error("Waktu selesai harus setelah waktu mulai.");
            }
            if (!privateView && !admin) {
                const url = new URL(location.href);
                for (const key of ["type", "date", "start", "end"]) {
                    url.searchParams.set(key, values[key]);
                }
                history.replaceState(history.state, "", url);
            }
            const requestNumber = ++sequence;
            results.setAttribute("aria-busy","true");
            results.innerHTML = '<p role="status">Memuat ruangan dan status slot dari server...</p>';
            try {
                const type = {kelas:"Ruang Kelas",lab:"Lab Komputer"}[values.type];
                const [rooms, slots] = await Promise.all([
                    U.all("/api/public/rooms",{type}),
                    U.all("/api/public/occurrences",{date:values.date,start_time:values.start,end_time:values.end}),
                ]);
                if (!view.isConnected || requestNumber !== sequence) return;
                results.innerHTML = cards(rooms, slots, values, privateView, admin);
            } catch (error) {
                if (!view.isConnected || requestNumber !== sequence) return;
                results.innerHTML = U.empty("Data belum berhasil dimuat. Periksa koneksi, lalu tekan Cari ketersediaan untuk mencoba lagi.");
                throw error;
            } finally { if (requestNumber === sequence) results.setAttribute("aria-busy","false"); }
        }
        U.bindForm(form,search);
        search(filters).catch(error=>{ form.querySelector('[role="alert"]').textContent = U.error(error); });
    }

    function mountCalendar(container, roomCode = "") {
        const view = document.createElement("section");
        view.className = "dash-panel live-data";
        container.append(view);
        let from = readDate(new URLSearchParams(location.search).get("date"));
        let room = roomCode;
        let page = 1, sequence = 0;
        view.innerHTML = `<form class="dash-form live-form" data-calendar-form>${U.field("from","Awal pekan",from,"date","required")}<div data-calendar-room>${U.select("room_code","Ruangan",[["","Semua ruangan"]])}</div><p class="penuh master-error" role="alert"></p><div class="dash-baris-tombol penuh"><button type="button" class="dash-tombol-garis" data-week="-1">Pekan sebelumnya</button><button type="submit" class="dash-tombol-utama">Tampilkan jadwal</button><button type="button" class="dash-tombol-garis" data-week="1">Pekan berikutnya</button></div></form><p class="dash-keterangan" data-calendar-period></p><div data-calendar-results></div><div data-calendar-pagination></div>`;
        const results = view.querySelector("[data-calendar-results]");
        const form = view.querySelector("form");
        async function load() {
            const requestNumber = ++sequence;
            results.setAttribute("aria-busy","true");
            results.innerHTML = '<p role="status">Memuat jadwal tujuh hari...</p>';
            view.querySelector("[data-calendar-pagination]").replaceChildren();
            try {
                const data = await MatraAuth.request(U.query("/api/public/occurrences",{from,to:U.addDays(from,6),room_code:room,page}));
                if (!view.isConnected || requestNumber !== sequence) return;
                view.querySelector("[data-calendar-period]").textContent = `${U.date(from)} sampai ${U.date(U.addDays(from,6))}, WIB`;
                results.innerHTML = U.table(["Ruang","Mata kuliah / kegiatan","Tanggal dan waktu","Status","Detail"],data.data.map(slot=>[
                    U.escape(slot.room_code),U.escape(slot.subject_name),U.interval(slot),U.badge(slot.status),`<a class="dash-lihat-semua" href="${U.escape(U.query('/detailRuang.html',{ruang:slot.room_code,date:slot.occurrence_date,start:U.time(slot.start_time),end:U.time(slot.end_time)}))}">Lihat ruang</a>`,
                ]),"Belum ada jadwal pada pekan dan ruangan pilihan. Ubah pekan atau ruang untuk melihat jadwal lain.");
                U.pager(view.querySelector("[data-calendar-pagination]"),data,next=>{page=next;load();});
            } catch (error) {
                if (view.isConnected && requestNumber === sequence) results.innerHTML = `<p role="alert">${U.escape(U.error(error))}</p><button class="dash-tombol-garis" type="button" data-calendar-retry>Muat ulang jadwal</button>`;
                results.querySelector("[data-calendar-retry]")?.addEventListener("click",load);
            } finally { if (requestNumber === sequence) results.setAttribute("aria-busy","false"); }
        }
        U.bindForm(form,async values=>{from=values.from;room=values.room_code;page=1;await load();});
        view.querySelectorAll("[data-week]").forEach(button=>button.onclick=()=>{
            if (!form.elements.from.value || !form.reportValidity()) return;
            from=U.addDays(form.elements.from.value,Number(button.dataset.week)*7);form.elements.from.value=from;room=form.elements.room_code.value;page=1;load();
        });
        U.all("/api/public/rooms").then(rooms=>{
            if (!view.isConnected) return;
            view.querySelector("[data-calendar-room]").innerHTML=U.select("room_code","Ruangan",[["","Semua ruangan"],...rooms.map(r=>[r.room_code,r.room_code])],room);
        }).catch(error=>{form.querySelector('[role="alert"]').textContent=U.error(error);view.querySelector("[data-calendar-room]").innerHTML=U.select("room_code","Ruangan",[["","Semua ruangan"]],"");});
        load();
    }

    async function detail(container) {
        const params = new URLSearchParams(location.search);
        const code = params.get("ruang") || "";
        const date = readDate(params.get("date"));
        container.classList.add("live-data");
        container.setAttribute("aria-busy","true");
        container.innerHTML = '<p role="status">Memuat detail ruangan...</p>';
        try {
            if (!code) throw new Error("Pilih ruangan melalui halaman pencarian terlebih dahulu.");
            const [roomResult, slots] = await Promise.all([MatraAuth.request('/api/public/rooms/'+encodeURIComponent(code)),U.all('/api/public/occurrences',{date,room_code:code})]);
            const room = roomResult.data;
            document.title = "MATRA - " + room.room_code;
            const start = params.get("start");
            const end = params.get("end");
            const clock = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
            const hasInterval = clock.test(start) && clock.test(end) && start < end && params.get("date") === date;
            const filters = {date, type: params.get("type") || "all"};
            const lab = room.type === "Lab Komputer";
            const kind = lab ? "Lab Komputer" : "Ruang Kuliah";
            const day = new Date(date + "T00:00:00+07:00").toLocaleDateString("id-ID", {
                timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric"
            });
            let status = "";
            let action = '<a class="tombol-ruang-utama" href="#room-schedule">Lihat jadwal tanggal ini</a>';
            if (hasInterval) {
                Object.assign(filters, {start, end});
                const matches = slots.filter(slot => slot.start_time.slice(0, 5) < end && slot.end_time.slice(0, 5) > start);
                const future = Date.parse(date + "T" + start + ":00+07:00") > Date.now();
                const released = matches.find(slot => coversInterval(slot, filters));
                const url = released ? bookingLink(released, false)
                    : future && !matches.length ? freeLink(room, filters, false) : null;
                const [tone, label] = roomStatus(matches, Boolean(url), future);
                status = `<div class="baris-status">Ketersediaan <span class="room-state ${tone}">${label}</span></div>`;
                action = url
                    ? `<a class="tombol-ruang-utama" href="${U.escape(url)}">Ajukan melalui PJ</a>`
                    : '<button class="tombol-ruang-utama" disabled>Ajukan melalui PJ</button>';
            }
            const searchUrl = U.query("/cariRuang&Lab.html", filters);
            const calendarUrl = U.query("/jadwalRuangan.html", {date, ruang: code});
            container.innerHTML = `
                <p class="breadcrumb">
                    <a class="breadcrumb-link" href="index.html">Beranda</a> /
                    <a class="breadcrumb-link" href="${U.escape(searchUrl)}">${kind}</a> /
                    <span class="current">${U.escape(room.room_code)}</span>
                </p>
                <section class="bagian-detail">
                    <div class="teks-detail">
                        <h1 class="judul-detail">${lab ? "Lab" : "Ruang"} ${U.escape(room.room_code)}</h1>
                        <p class="lokasi-detail">
                            <svg width="13" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path fill-rule="evenodd" d="M12 23S3 13 3 9a9 9 0 1 1 18 0c0 4-9 14-9 14ZM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/>
                            </svg>
                            ${U.escape(room.building || "Gedung belum dicatat")}${room.floor == null ? "" : " · Lantai " + U.escape(room.floor)}
                        </p>
                        <p class="keterangan-status">${day}${hasInterval ? ` · ${start}–${end} WIB` : ""}</p>
                        <div class="info-detail"><span>Kapasitas :</span><span>${U.escape(room.capacity)} ${lab ? "orang" : "kursi"}</span></div>
                        <p class="catatan-detail">${room.facilities?.length ? "Fasilitas ruangan: " + U.escape(room.facilities.join(", ")) + "." : "Fasilitas belum dicatat."} Gunakan kalender untuk memeriksa pemakaian.</p>
                        ${status}
                        <div class="room-detail-actions">
                            <a class="tombol-ruang-utama" href="${U.escape(calendarUrl)}">
                                <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true">
                                    <rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18"/>
                                </svg>Lihat kalender
                            </a>
                            ${action}
                        </div>
                    </div>
                    <div class="gambar-detail">
                        ${roomImage(room.type)}
                        <span class="label-gambar"><span class="titik"></span>${kind}</span>
                    </div>
                </section>
                <details id="room-schedule" ${hasInterval ? "" : "open"}>
                    <summary>Jadwal ${day}</summary>
                    ${U.table(["Slot","Mata kuliah / kegiatan","Waktu","Status","Tindakan"], slots.map(slot => [
                        "#" + slot.id, U.escape(slot.subject_name), `${U.escape(U.time(slot.start_time))}–${U.escape(U.time(slot.end_time))} WIB`,
                        U.badge(slot.status), slot.bookable ? `<a class="dash-tombol-utama" href="${U.escape(bookingLink(slot,false))}">Ajukan melalui PJ</a>` : "Pengajuan ditutup"
                    ]), "Belum ada jadwal pada tanggal ini.")}
                </details>`;
        } catch (error) {
            container.innerHTML = `<h1 class="judul-detail">Detail ruangan belum tersedia</h1><p role="alert">${U.escape(error.status===404 ? "Ruangan tidak ditemukan." : U.error(error))}</p><div class="dash-baris-tombol"><button type="button" class="dash-tombol-garis" data-detail-retry>Coba lagi</button><a href="cariRuang&Lab.html">Kembali ke pencarian</a></div>`;
            container.querySelector("[data-detail-retry]").onclick=()=>detail(container);
        } finally { container.setAttribute("aria-busy","false"); }
    }
    document.addEventListener("DOMContentLoaded",()=>{
        const search=document.getElementById("publicSearch"); if(search) mountSearch(search);
        const detailView=document.getElementById("detailRuang"); if(detailView) detail(detailView);
        const calendar=document.getElementById("publicCalendar"); if(calendar) mountCalendar(calendar,new URLSearchParams(location.search).get("ruang")||"");
    });
    return {mountSearch,mountCalendar};
})();
