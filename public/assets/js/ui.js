window.MatraUI = (() => {
    const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"})[c]);
    const labels = {PENDING_CONFIRMATION:"Menunggu konfirmasi", CONFIRMED:"Dikonfirmasi", AVAILABLE:"Tersedia", RESERVED:"Dipesan", IN_PROGRESS:"Sedang berlangsung", COMPLETED:"Selesai", PENDING:"Menunggu keputusan", APPROVED:"Disetujui", REJECTED:"Ditolak", CANCELLED:"Dibatalkan"};
    const colors = {PENDING_CONFIRMATION:"belum", CONFIRMED:"sudah", AVAILABLE:"tersedia", RESERVED:"dialokasikan", IN_PROGRESS:"dialokasikan", COMPLETED:"sudah", PENDING:"menunggu", APPROVED:"disetujui", REJECTED:"ditolak", CANCELLED:"dibatalkan"};
    const days = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
    function today() {
        const parts = new Intl.DateTimeFormat("en-CA", {timeZone:"Asia/Jakarta", year:"numeric", month:"2-digit", day:"2-digit"}).formatToParts(new Date());
        const value = type => parts.find(part => part.type === type).value;
        return `${value("year")}-${value("month")}-${value("day")}`;
    }
    function addDays(value, amount) {
        const date = new Date(value + "T12:00:00Z");
        date.setUTCDate(date.getUTCDate() + amount);
        return date.toISOString().slice(0,10);
    }
    const date = value => new Date(value + "T00:00:00+07:00").toLocaleDateString("id-ID", {timeZone:"Asia/Jakarta", day:"numeric", month:"short", year:"numeric"});
    const stamp = value => value ? new Date(value).toLocaleString("id-ID", {timeZone:"Asia/Jakarta", dateStyle:"medium", timeStyle:"short"}) + " WIB" : "Belum diproses";
    const time = value => String(value).slice(0,5);
    const interval = row => `${escape(date(row.occurrence_date))}<small>${escape(time(row.start_time))}–${escape(time(row.end_time))} WIB</small>`;
    const badge = status => `<span class="dash-lencana ${colors[status] || "belum"}">${escape(labels[status] || status)}</span>`;
    const empty = text => `<p class="dash-kosong">${escape(text)}</p>`;
    const button = (label, action, id = "", primary = false) => `<button type="button" class="${primary ? "dash-tombol-utama" : "dash-tombol-garis"}" data-live-action="${action}" data-id="${escape(id)}">${escape(label)}</button>`;
    const table = (columns, rows, message = "Belum ada data yang sesuai dengan filter. Ubah filter atau tambahkan data melalui Admin.") => rows.length
        ? `<div class="dash-tabel-wadah"><table class="dash-tabel"><thead><tr>${columns.map(label=>`<th scope="col">${escape(label)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : empty(message);
    function field(name, label, value = "", type = "text", attrs = "") {
        return `<div class="master-field"><label for="live-${name}">${escape(label)}</label><input id="live-${name}" name="${name}" type="${type}" value="${escape(value)}" ${attrs}></div>`;
    }
    function select(name, label, options, value = "", attrs = "") {
        return `<div class="master-field"><label for="live-${name}">${escape(label)}</label><select id="live-${name}" name="${name}" ${attrs}>${options.map(([key,label])=>`<option value="${escape(key)}" ${String(key) === String(value) ? "selected" : ""}>${escape(label)}</option>`).join("")}</select></div>`;
    }
    function query(path, params = {}) {
        const search = new URLSearchParams(Object.entries(params).filter(([,value])=>value !== "" && value !== null && value !== undefined));
        return path + (search.size ? (path.includes("?") ? "&" : "?") + search : "");
    }
    async function all(path, params = {}) {
        const rows = [];
        let page = 1, result;
        do {
            result = await MatraAuth.request(query(path, {...params, page}));
            rows.push(...result.data);
            page++;
        } while (page <= result.last_page);
        return rows;
    }
    function error(error) {
        return Object.values(error.errors || {}).flat().join(" ") || error.message;
    }
    function bindForm(form, handler) {
        let saving = false;
        form.addEventListener("submit", async event => {
            event.preventDefault();
            if (saving) return;
            saving = true;
            const buttons = [...form.querySelectorAll("button")];
            const errorBox = form.querySelector('[role="alert"]');
            if (errorBox) errorBox.textContent = "";
            form.setAttribute("aria-busy", "true");
            buttons.forEach(button=>{ button.disabled = true; });
            try { await handler(Object.fromEntries(new FormData(form))); }
            catch (failure) {
                if (errorBox) errorBox.textContent = error(failure);
            } finally {
                saving = false;
                buttons.forEach(button=>{ button.disabled = false; });
                form.setAttribute("aria-busy", "false");
            }
        });
        return () => saving;
    }
    function dialog(title, body, submitLabel, handler, description = "") {
        const element = document.getElementById("dialogDashboard");
        element.setAttribute("aria-labelledby", "live-dialog-title");
        element.innerHTML = `<h2 id="live-dialog-title">${escape(title)}</h2>${description ? `<p>${escape(description)}</p>` : ""}<form class="dash-form live-form">${body}<p class="penuh master-error" role="alert"></p><div class="dash-baris-tombol penuh"><button type="submit" class="dash-tombol-utama">${escape(submitLabel)}</button><button type="button" class="dash-tombol-garis" data-live-cancel>Batal</button></div></form>`;
        const form = element.querySelector("form");
        const isSaving = bindForm(form, async data => {
            await handler(data);
            element.close();
        });
        element.oncancel = event => { if (isSaving()) event.preventDefault(); };
        element.querySelector("[data-live-cancel]").onclick = () => element.close();
        element.showModal();
        return element;
    }
    function pager(host, data, change) {
        host.innerHTML = `<div class="dash-baris-tombol"><button type="button" class="dash-tombol-garis" data-page="${data.current_page-1}" ${data.current_page <= 1 ? "disabled" : ""}>Sebelumnya</button><span>Halaman ${data.current_page} dari ${data.last_page} (${data.total} data)</span><button type="button" class="dash-tombol-garis" data-page="${data.current_page+1}" ${data.current_page >= data.last_page ? "disabled" : ""}>Berikutnya</button></div>`;
        host.querySelectorAll("[data-page]").forEach(button=>button.onclick=()=>change(Number(button.dataset.page)));
    }
    return {escape, labels, days, today, addDays, date, stamp, time, interval, badge, empty, button, table, field, select, query, all, error, bindForm, dialog, pager};
})();
