window.MatraExtras = (() => {
    const U=MatraUI;
    function password(view) {
        view.innerHTML=`<section class="dash-panel"><h2>Ganti password</h2><p>Masukkan password saat ini. Setelah berhasil, Anda harus login kembali.</p><form class="dash-form live-form">${U.field("current_password","Password saat ini","","password",'required autocomplete="current-password"')}${U.field("password","Password baru (minimal 8 karakter)","","password",'required minlength="8" maxlength="72" autocomplete="new-password"')}${U.field("password_confirmation","Konfirmasi password baru","","password",'required minlength="8" maxlength="72" autocomplete="new-password"')}<p class="penuh master-error" role="alert"></p><button type="submit" class="dash-tombol-utama">Simpan password</button></form></section>`;
        U.bindForm(view.querySelector("form"),async values=>{
            if(values.password!==values.password_confirmation) throw new Error("Konfirmasi password tidak sesuai.");
            await MatraAuth.request("/api/change-password",{method:"POST",body:values});
            location.replace(MatraAuth.user.role==="ADMIN"?"/loginAdmin.html":"/loginPJ.html");
        });
    }
    function audit(view) {
        view.innerHTML=`<section class="dash-panel"><h2>Riwayat aktivitas</h2><p class="dash-keterangan">Aktivitas penting tercatat tanpa password atau token keamanan.</p><button type="button" class="dash-tombol-garis" data-audit-refresh>Perbarui</button><div data-audit-results></div><div data-audit-pager></div></section>`;
        const results=view.querySelector("[data-audit-results]");
        let sequence=0;
        async function load(page=1){
            const request=++sequence;results.textContent="Memuat riwayat...";
            try{const response=await MatraAuth.request(U.query("/api/audit-logs",{page}));if(!view.isConnected || request!==sequence)return;
                results.innerHTML=U.table(["Waktu","Pengguna","Aktivitas","Objek","Perubahan"],response.data.map(row=>[U.escape(U.stamp(row.created_at)),U.escape(row.actor_name),U.escape(row.action),`${U.escape(row.object_type)} #${U.escape(row.object_id)}`,`<details><summary>Lihat detail</summary><pre class="audit-values">${U.escape(JSON.stringify({sebelum:row.before,sesudah:row.after},null,2))}</pre></details>`]));
                U.pager(view.querySelector("[data-audit-pager]"),response,load);
            }catch(error){if(view.isConnected && request===sequence)results.textContent=U.error(error);}
        }
        view.querySelector("[data-audit-refresh]").onclick=()=>load();load();
    }
    function calendar(view) {
        const daily=document.createElement("section");daily.className="dash-panel";
        daily.innerHTML=`<h2>Kalender konflik harian</h2><p>Memuat jadwal, reservasi, dan pengajuan yang bersaing. Konflik potensial bukan alokasi ganda yang sudah disetujui.</p><form class="dash-form live-form">${U.field("date","Tanggal",U.today(),"date","required")}<div data-room-choice>${U.select("room_code","Ruang",[["","Semua ruangan"]])}</div><p role="alert" class="penuh master-error"></p><button type="submit" class="dash-tombol-utama">Periksa konflik</button></form><div data-conflict-results></div>`;
        view.append(daily);const form=daily.querySelector("form"),results=daily.querySelector("[data-conflict-results]");let sequence=0;
        async function load(values){const request=++sequence;results.textContent="Memuat kalender...";try{const response=await MatraAuth.request(U.query("/api/calendar",values));if(!view.isConnected || request!==sequence)return;
            results.innerHTML=U.table(["Ruang","Waktu","Mata kuliah / kegiatan","Status","Pengajuan","Konflik"],response.data.map(row=>[U.escape(row.room_code),`${U.escape(U.time(row.start_time))}–${U.escape(U.time(row.end_time))}`,`${U.escape(row.subject)}<small>${U.escape(row.lecturer || "")}</small>`,U.badge(row.status),String(Number(row.pending)),row.conflicts.length?`<strong class="master-error">${row.conflicts.map(U.escape).join("<br>")}</strong>`:"Tidak ada"]));
        }catch(error){if(view.isConnected && request===sequence)results.textContent=U.error(error);}}
        U.bindForm(form,load);U.all("/api/public/rooms").then(rooms=>{if(view.isConnected)daily.querySelector("[data-room-choice]").innerHTML=U.select("room_code","Ruang",[["","Semua ruangan"],...rooms.map(r=>[r.room_code,r.room_code])]);}).catch(error=>{form.querySelector('[role="alert"]').textContent=U.error(error);});load({date:U.today()});
        const weekly=document.createElement("section");weekly.innerHTML="<h2>Kalender mingguan</h2>";view.append(weekly);MatraRooms.mountCalendar(weekly);
    }
    return {password,audit,calendar};
})();
