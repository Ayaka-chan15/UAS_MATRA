window.MatraRooms = (() => {
    const U = MatraUI;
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
    function cards(rooms, slots, filters, privateView = false, admin = false) {
        const eligible = slot => slot.bookable && slot.start_time.slice(0,5) <= filters.start && slot.end_time.slice(0,5) >= filters.end;
        const future = Date.parse(filters.date + "T" + filters.start + ":00+07:00") > Date.now();
        const records = rooms.map(room => ({room, slots:slots.filter(slot=>slot.room_code === room.room_code)}));
        records.sort((a,b)=>Number(b.slots.some(eligible) || (future && !b.slots.length))-Number(a.slots.some(eligible) || (future && !a.slots.length)));
        if (!records.length) return U.empty("Belum ada ruangan yang sesuai. Admin perlu mencatat data ruang terlebih dahulu.");
        return `<div class="dash-kartu-grid">${records.map(({room,slots}) => {
            const available = slots.filter(eligible);
            const free = future && !slots.length;
            const description = available.length ? "Terdapat slot yang dilepas dan mencakup interval pencarian." : free ? "Ruang kosong pada interval pilihan; dapat diajukan dengan persetujuan Admin." : slots.length ? "Tidak ada slot yang dapat diajukan untuk seluruh interval pilihan." : "Interval sudah dimulai atau berlalu.";
            const detail = U.query("/detailRuang.html", {ruang:room.room_code,date:filters.date,start:filters.start,end:filters.end});
            return `<section class="dash-panel room-card"><h3>${U.escape(room.room_code)}</h3><p>${U.escape(room.type)} · ${U.escape(room.capacity)} orang</p><p>${U.escape(room.building || "Gedung belum dicatat")}${room.floor == null ? "" : ` · Lantai ${U.escape(room.floor)}`}</p><p class="dash-keterangan">${U.escape((room.facilities || []).join(", ") || "Fasilitas belum dicatat")}</p><p>${description}</p>${available.map(slot=>`<div class="room-slot">${U.badge(slot.status)}<p>Slot #${slot.id}: ${U.escape(U.time(slot.start_time))}–${U.escape(U.time(slot.end_time))} WIB</p>${!admin ? `<a class="dash-tombol-utama" href="${U.escape(bookingLink(slot,privateView))}">${privateView ? "Ajukan slot ini" : "Login PJ untuk mengajukan"}</a>` : ""}</div>`).join("")}${free && !admin ? `<div class="room-slot"><a class="dash-tombol-utama" href="${U.escape(freeLink(room,filters,privateView))}">${privateView ? "Ajukan ruang kosong" : "Login PJ untuk mengajukan ruang kosong"}</a></div>` : ""}<a class="dash-lihat-semua" href="${U.escape(detail)}">Detail dan jadwal ruang</a></section>`;
        }).join("")}</div>`;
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
        let sequence = 0;
        async function search(values) {
            if (values.end <= values.start) throw new Error("Waktu selesai harus setelah waktu mulai.");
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
                results.innerHTML = `<h2 class="dash-panel-judul room-results-title">${U.escape(U.date(values.date))}, ${U.escape(values.start)}–${U.escape(values.end)} WIB</h2>${cards(rooms,slots,values,privateView,admin)}`;
            } catch (error) {
                if (view.isConnected && requestNumber === sequence) results.innerHTML = U.empty("Data belum berhasil dimuat. Periksa koneksi, lalu tekan Cari ketersediaan untuk mencoba lagi.");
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
                    U.escape(slot.room_code),U.escape(slot.subject_name),U.interval(slot),U.badge(slot.status),`<a class="dash-lihat-semua" href="${U.escape(U.query('/detailRuang.html',{ruang:slot.room_code,date:slot.occurrence_date}))}">Lihat ruang</a>`,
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
            container.innerHTML = `<p class="RKTop"><a class="fromBeranda" href="index.html">Beranda</a><span>/</span><a class="fromBeranda" href="cariRuang&Lab.html">Cari Ruang & Lab</a></p><section class="dash-panel"><h1 class="judul-detail">${U.escape(room.room_code)}</h1><p>${U.escape(room.type)} · kapasitas ${U.escape(room.capacity)} orang</p><p>Gedung: ${U.escape(room.building || "Belum dicatat")} · Lantai: ${U.escape(room.floor ?? "-")}</p><p>Fasilitas: ${U.escape((room.facilities || []).join(", ") || "Belum dicatat")}</p><p class="dash-keterangan">PJ dapat mengajukan slot yang dilepas atau interval kosong yang belum dimulai. Peminjaman slot yang dilepas mengikuti waktu asal.</p><div class="dash-baris-tombol"><a class="dash-tombol-garis" href="${U.escape(U.query('/cariRuang&Lab.html',{date}))}">Cari interval kosong</a><a class="dash-tombol-garis" href="#room-schedule">Lihat jadwal tanggal ini</a><a class="dash-tombol-garis" href="${U.escape(U.query('/jadwalRuangan.html',{date,ruang:code}))}">Lihat kalender mingguan</a></div></section><section class="dash-panel" id="room-schedule"><h2>Jadwal ${U.escape(U.date(date))}</h2>${U.table(["Slot","Mata kuliah / kegiatan","Waktu","Status","Tindakan"],slots.map(slot=>[
                '#'+slot.id,U.escape(slot.subject_name),`${U.escape(U.time(slot.start_time))}–${U.escape(U.time(slot.end_time))} WIB`,U.badge(slot.status),slot.bookable?`<a class="dash-tombol-utama" href="${U.escape(bookingLink(slot,false))}">Ajukan melalui PJ</a>`:"Pengajuan ditutup",
            ]),"Belum ada jadwal pada tanggal ini. Pilih tanggal lain melalui kalender mingguan.")}</section>`;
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
