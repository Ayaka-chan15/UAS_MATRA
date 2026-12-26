/*
 * Backend MATRA untuk versi statis (Vercel).
 *
 * Versi Laravel melayani /api/* dari server dan MySQL. Vercel hanya menyajikan file statis,
 * jadi berkas ini mencegat fetch("/api/...") dan menjalankan aturan yang sama di browser.
 * Data disimpan di localStorage (per browser), sesi login di sessionStorage (per tab).
 *
 * Aturan di sini mengikuti app/Http/Controllers dan app/Support. Jika aturan di Laravel berubah,
 * ubah juga handler yang sesuai di berkas ini.
 */
(() => {
    "use strict";

    const DB_KEY = "matra-static-db-v1";
    const SESSION_KEY = "matra-static-session-v1";
    const MAX_AUDITS = 500;

    // Akun khusus versi statis. Kata sandi ini terbaca publik, jangan pakai di server sungguhan.
    const DEMO_PASSWORD = "demo12345";
    const DEMO_ACCOUNTS = [
        {name: "Admin MATRA", email: "admin@matra.test", role: "ADMIN"},
        {name: "PJ Demo Satu", email: "pj1@matra.test", role: "PJ"},
        {name: "PJ Demo Dua", email: "pj2@matra.test", role: "PJ"},
        {name: "Super Admin MATRA", email: "superadmin@matra.test", role: "SUPER_ADMIN"},
    ];

    const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"];
    const ROOM_TYPES = ["Ruang Kelas", "Lab Komputer"];
    const BOOKING_STATUSES = ["PENDING", "APPROVED", "REJECTED", "CANCELLED"];
    const SLOT_STATUSES = ["PENDING_CONFIRMATION", "CONFIRMED", "AVAILABLE", "RESERVED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

    // ---------------------------------------------------------------- Waktu (WIB)

    // Semua waktu disimpan sebagai teks ISO +07:00 sehingga bisa dibandingkan langsung sebagai teks.
    function wibIso(ms) {
        return new Date(Math.floor(ms / 1000) * 1000 + 7 * 3600 * 1000).toISOString().slice(0, 19) + "+07:00";
    }

    function clock() {
        const iso = wibIso(Date.now());
        return {iso, date: iso.slice(0, 10), time: iso.slice(11, 19)};
    }

    function addDays(date, amount) {
        const value = new Date(date + "T12:00:00Z");
        value.setUTCDate(value.getUTCDate() + amount);
        return value.toISOString().slice(0, 10);
    }

    function subMonth(date) {
        // Sama dengan Carbon::subMonth(): tanggal 31 meluap ke bulan berikutnya.
        const value = new Date(date + "T12:00:00Z");
        value.setUTCMonth(value.getUTCMonth() - 1);
        return value.toISOString().slice(0, 10);
    }

    function isoWeekday(date) {
        return new Date(date + "T12:00:00Z").getUTCDay() || 7;
    }

    function weeklyDates(from, to, weekday) {
        const dates = [];
        for (let date = addDays(from, (weekday - isoWeekday(from) + 7) % 7); date <= to; date = addDays(date, 7)) {
            dates.push(date);
        }
        return dates;
    }

    const deadlineFor = date => `${addDays(date, -1)}T23:59:59+07:00`;

    // ---------------------------------------------------------------- Galat dan validasi

    class HttpError extends Error {
        constructor(status, message, errors) {
            super(message);
            this.status = status;
            this.errors = errors;
        }
    }

    function abort(status, message, errors) {
        throw new HttpError(status, message, errors);
    }

    function invalid(errors) {
        const messages = Object.fromEntries(Object.entries(errors).map(([field, message]) => [field, [message]]));
        abort(422, Object.values(errors)[0], messages);
    }

    const LABELS = {
        name: "Nama", email: "Email", password: "Password", current_password: "Password saat ini", phone: "Nomor telepon",
        role: "Role", subject_code: "Kode mata kuliah", lecturer_code: "Kode dosen", room_code: "Kode ruang",
        pj_code: "Kode penugasan", user_id: "Akun PJ", type: "Jenis ruang", building: "Gedung", floor: "Lantai",
        capacity: "Kapasitas", facilities: "Fasilitas", day_of_week: "Hari perkuliahan", start_time: "Waktu mulai",
        end_time: "Waktu selesai", effective_from: "Mulai berlaku", effective_to: "Akhir berlaku", date: "Tanggal",
        from: "Tanggal mulai", to: "Tanggal akhir", occurrence_date: "Tanggal penggunaan", occurrence_id: "Slot",
        purpose: "Tujuan penggunaan", reason: "Alasan", rejection_reason: "Alasan penolakan", status: "Status",
        token: "Token", bookable: "Filter ketersediaan",
    };
    const label = field => LABELS[field] || field;
    const blank = value => value === undefined || value === null || value === "" || (Array.isArray(value) && !value.length);

    function isDate(value) {
        if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
        const parsed = new Date(value + "T12:00:00Z");
        return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
    }

    // Setiap pemeriksaan mengembalikan pesan galat, atau undefined jika nilainya sah.
    const text = max => (value, name) => typeof value !== "string" ? `${name} harus berupa teks.`
        : [...value].length > max ? `${name} maksimal ${max} karakter.` : undefined;
    const minLength = min => (value, name) => [...String(value)].length < min ? `${name} minimal ${min} karakter.` : undefined;
    const email = (value, name) => /^[^\s@]+@[^\s@]+$/.test(value) ? undefined : `${name} harus berupa alamat email yang sah.`;
    const code = (value, name) => /^[A-Za-z0-9_-]+$/.test(value) ? undefined : `${name} hanya boleh berisi huruf, angka, tanda hubung, dan garis bawah.`;
    const day = (value, name) => isDate(value) ? undefined : `${name} harus berupa tanggal yang sah.`;
    const hour = (value, name) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? undefined : `${name} harus memakai format jam 00:00.`;
    const oneOf = list => (value, name) => list.includes(value) ? undefined : `${name} yang dipilih tidak sah.`;
    const integer = (min, max = Infinity) => (value, name) => !/^-?\d+$/.test(String(value)) ? `${name} harus berupa bilangan bulat.`
        : Number(value) < min || Number(value) > max ? `${name} harus antara ${min} dan ${max}.` : undefined;
    const notBefore = (limit, message) => value => limit && value < limit ? message : undefined;
    const after = (limit, message) => value => limit && value <= limit ? message : undefined;
    const sameText = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
    const unique = (rows, key, ignore) => (value, name) => rows.some(row => row !== ignore && sameText(row[key], value))
        ? `${name} sudah digunakan. Pilih yang lain.` : undefined;
    const exists = (rows, key) => (value, name) => rows.some(row => row[key] === value) ? undefined : `${name} yang dipilih tidak ditemukan.`;

    /*
     * rules: {field: [presence, ...checks]}
     * presence: "required", "sometimes" (boleh tidak dikirim, tetapi tidak boleh kosong),
     *           "nullable" (boleh kosong), atau "missing" (tidak boleh dikirim).
     */
    function validate(input, rules) {
        const data = {};
        const errors = {};
        for (const [field, [presence, ...checks]] of Object.entries(rules)) {
            const value = input[field];
            if (presence === "missing") {
                if (value !== undefined) errors[field] = `${label(field)} tidak dapat diubah.`;
                continue;
            }
            if (value === undefined && presence !== "required") continue;
            if (blank(value) && presence !== "nullable") {
                errors[field] = `${label(field)} wajib diisi.`;
                continue;
            }
            if (value !== null) {
                const failure = checks.map(check => check(value, label(field))).find(Boolean);
                if (failure) {
                    errors[field] = failure;
                    continue;
                }
            }
            data[field] = value;
        }
        if (Object.keys(errors).length) invalid(errors);
        return data;
    }

    // ---------------------------------------------------------------- Kata sandi

    const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");

    async function hashPassword(password, salt) {
        const encoder = new TextEncoder();
        const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
        const bits = await crypto.subtle.deriveBits({name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations: 100000}, key, 256);
        return hex(new Uint8Array(bits));
    }

    async function newCredential(password) {
        const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
        return {salt, password: await hashPassword(password, salt)};
    }

    // ---------------------------------------------------------------- Data contoh (DemoDataSeeder)

    async function seed() {
        const now = clock();
        const db = {
            expires_on: null,
            seq: {users: 0, schedules: 0, occurrences: 0, bookings: 0, audits: 0},
            users: [], subjects: [], lecturers: [], rooms: [], pjs: [], schedules: [], occurrences: [], bookings: [], audits: [],
        };
        const insert = (table, row) => {
            const record = {id: ++db.seq[table], ...row};
            db[table].push(record);
            return record;
        };

        const credential = await newCredential(DEMO_PASSWORD);
        const [, pj1, pj2] = DEMO_ACCOUNTS.map(account => insert("users", {...account, phone: null, deleted_at: null, ...credential}));

        db.rooms = [
            ["SIM-LAB-01", "Lab Komputer", "Gedung Simulasi Alfa", 1, 24],
            ["SIM-LAB-02", "Lab Komputer", "Gedung Simulasi Alfa", 1, 26],
            ["SIM-LAB-03", "Lab Komputer", "Gedung Simulasi Alfa", 1, 32],
            ["SIM-LAB-04", "Lab Komputer", "Gedung Simulasi Alfa", 2, 20],
            ["SIM-LAB-05", "Lab Komputer", "Gedung Simulasi Alfa", 2, 28],
            ["SIM-KLS-01", "Ruang Kelas", "Gedung Simulasi Beta", 1, 36],
            ["SIM-KLS-02", "Ruang Kelas", "Gedung Simulasi Beta", 1, 42],
            ["SIM-KLS-03", "Ruang Kelas", "Gedung Simulasi Beta", 1, 48],
            ["SIM-KLS-04", "Ruang Kelas", "Gedung Simulasi Beta", 2, 34],
            ["SIM-KLS-05", "Ruang Kelas", "Gedung Simulasi Beta", 2, 44],
        ].map(([room_code, type, building, floor, capacity]) => ({
            room_code, type, building, floor, capacity,
            facilities: type === "Lab Komputer" ? ["Komputer", "AC", "Wi-Fi", "Proyektor"] : ["Smart TV", "AC", "Wi-Fi"],
        }));

        db.subjects = Object.entries({
            "CS-101": "Interaksi Manusia dan Komputer",
            "CS-102": "Teknologi dan Masyarakat",
            "CS-103": "Pemrograman Berorientasi Objek",
            "CS-104": "Perancangan dan Pemrograman Web",
            "CS-105": "Metode Numerik",
            "CS-106": "Basis Data",
            "CS-107": "Pengantar Kecerdasan Buatan",
            "CS-108": "Etika Profesi TI",
        }).map(([subject_code, name]) => ({subject_code, name}));

        db.lecturers = Object.entries({
            "DSN-01": "Dr. Adi Nugroho",
            "DSN-02": "Rina Kusuma, M.Kom.",
            "DSN-03": "Budi Santoso, M.T.",
            "DSN-04": "Siti Rahmawati, M.Kom.",
            "DSN-05": "Hendra Wijaya, Ph.D.",
            "DSN-06": "Dewi Lestari, M.Cs.",
        }).map(([lecturer_code, name]) => ({lecturer_code, name}));

        db.pjs = [["PJ-001", pj1, "CS-104"], ["PJ-002", pj1, "CS-102"], ["PJ-003", pj2, "CS-106"]]
            .map(([pj_code, user, subject_code]) => ({pj_code, user_id: user.id, subject_code, effective_from: subMonth(now.date), effective_to: null}));

        const from = addDays(now.date, 1);
        const to = addDays(from, 56);
        for (const [subject_code, lecturer_code, room_code, day_of_week, start, end] of [
            ["CS-103", "DSN-01", "SIM-LAB-03", 1, "10:15", "12:45"],
            ["CS-106", "DSN-02", "SIM-LAB-02", 1, "13:15", "15:45"],
            ["CS-107", "DSN-04", "SIM-LAB-02", 2, "07:45", "10:15"],
            ["CS-105", "DSN-02", "SIM-LAB-03", 2, "10:15", "12:45"],
            ["CS-104", "DSN-03", "SIM-LAB-04", 3, "07:45", "10:15"],
            ["CS-102", "DSN-04", "SIM-KLS-02", 3, "13:30", "15:10"],
            ["CS-101", "DSN-05", "SIM-LAB-04", 4, "07:45", "10:15"],
        ]) {
            const schedule = insert("schedules", {
                subject_code, lecturer_code, room_code, day_of_week, start_time: start + ":00", end_time: end + ":00",
                effective_from: from, effective_to: to, cancelled_at: null, cancelled_by: null, cancellation_reason: null,
            });
            const slots = weeklyDates(from, to, day_of_week).map(date => insert("occurrences", newSlot(schedule, date, now)));

            // Contoh alur: satu pertemuan CS-102 dilepas PJ 1, lalu PJ 2 mengajukan peminjaman.
            if (subject_code === "CS-102") {
                slots[1].status = "AVAILABLE";
                insert("bookings", {
                    occurrence_id: slots[1].id, subject_code: "CS-106", requested_by: pj2.id, status: "PENDING",
                    purpose: "Kelas pengganti Basis Data (data contoh).", reviewed_by: null, reviewed_at: null,
                    rejection_reason: null, created_at: now.iso,
                });
            }
        }
        // Setelah seluruh jadwal contoh lewat, data dibuat ulang agar demo tidak kosong.
        db.expires_on = to;
        return db;
    }

    function newSlot(schedule, date, now) {
        const deadline = deadlineFor(date);
        return {
            academic_schedule_id: schedule.id, room_code: schedule.room_code, occurrence_date: date,
            start_time: schedule.start_time, end_time: schedule.end_time, confirmation_deadline: deadline,
            status: deadline < now.iso ? "AVAILABLE" : "PENDING_CONFIRMATION", confirmed_by: null, confirmed_at: null,
        };
    }

    // ---------------------------------------------------------------- Penyimpanan

    function readDb() {
        const raw = localStorage.getItem(DB_KEY);
        if (!raw) return null;
        try {
            const db = JSON.parse(raw);
            return db.expires_on >= clock().date ? db : null;
        } catch {
            return null;
        }
    }

    const writeDb = db => localStorage.setItem(DB_KEY, JSON.stringify(db));

    let seeding = null;
    async function ensureDb() {
        if (readDb()) return;
        seeding ||= seed().then(db => {
            if (!readDb()) writeDb(db);
        }).finally(() => {
            seeding = null;
        });
        await seeding;
    }

    function readSession() {
        try {
            return JSON.parse(sessionStorage.getItem(SESSION_KEY));
        } catch {
            return null;
        }
    }

    function sessionUser(db) {
        const session = readSession();
        const user = session && db.users.find(row => row.id === session.id && !row.deleted_at);
        // Kata sandi yang berubah mengakhiri sesi lama, seperti CheckPasswordSession.
        if (user && user.password === session.fingerprint) return user;
        if (session) sessionStorage.removeItem(SESSION_KEY);
        return null;
    }

    // ---------------------------------------------------------------- Audit dan perubahan data

    // Allowlist yang sama dengan App\Support\Audit: password, email, dan telepon tidak pernah dicatat.
    const AUDIT_FIELDS = ["name", "role", "room_code", "subject_code", "lecturer_code", "pj_code", "user_id", "day_of_week",
        "effective_from", "effective_to", "occurrence_date", "start_time", "end_time", "academic_schedule_id", "status",
        "confirmed_by", "confirmed_at", "confirmation_deadline", "occurrence_id", "requested_by", "reviewed_by", "reviewed_at",
        "cancelled_at", "cancelled_by", "cancellation_reason", "rejection_reason", "type", "building", "floor", "capacity",
        "facilities", "changed_fields"];

    const only = (row, keys) => Object.fromEntries(keys.map(key => [key, row[key] ?? null]));
    const auditable = row => row && Object.fromEntries(Object.entries(row).filter(([key]) => AUDIT_FIELDS.includes(key)));

    function record(ctx, action, type, id, before = null, after = null, actor = ctx.user) {
        ctx.db.audits.unshift({
            id: ++ctx.db.seq.audits, actor_id: actor?.id ?? null, actor_name: actor?.name ?? "Sistem", action,
            object_type: type, object_id: String(id), before: auditable(before), after: auditable(after), created_at: ctx.now.iso,
        });
        ctx.db.audits.length = Math.min(ctx.db.audits.length, MAX_AUDITS);
    }

    const TABLES = {
        users: ["User", "id"], subjects: ["Subject", "subject_code"], lecturers: ["Lecturer", "lecturer_code"],
        rooms: ["Room", "room_code"], pjs: ["Pj", "pj_code"], schedules: ["AcademicSchedule", "id"],
        occurrences: ["ScheduleOccurrence", "id"], bookings: ["BookingRequest", "id"],
    };

    function create(ctx, table, attributes) {
        const [type, key] = TABLES[table];
        const row = key === "id" ? {id: ++ctx.db.seq[table], ...attributes} : {...attributes};
        ctx.db[table].push(row);
        record(ctx, "CREATE", type, row[key], null, row);
        return row;
    }

    function update(ctx, table, row, changes) {
        const [type, key] = TABLES[table];
        const before = {...row};
        const changed = Object.keys(changes).filter(field => JSON.stringify(row[field] ?? null) !== JSON.stringify(changes[field] ?? null));
        Object.assign(row, changes);
        if (changed.length) record(ctx, "UPDATE", type, row[key], before, {...row, changed_fields: changed});
        return row;
    }

    function remove(ctx, table, row) {
        const [type, key] = TABLES[table];
        ctx.db[table].splice(ctx.db[table].indexOf(row), 1);
        record(ctx, "DELETE", type, row[key], row);
    }

    function find(ctx, table, id) {
        const key = TABLES[table][1];
        const row = ctx.db[table].find(item => String(item[key]) === String(id) && !item.deleted_at);
        return row || abort(404, "Data tidak ditemukan.");
    }

    function paginate(ctx, rows, size, map = row => row) {
        const page = Math.max(1, Number.parseInt(ctx.query.page, 10) || 1);
        const start = (page - 1) * size;
        const data = rows.slice(start, start + size).map(map);
        return {
            current_page: page, data, from: data.length ? start + 1 : null, last_page: Math.max(1, Math.ceil(rows.length / size)),
            per_page: size, to: data.length ? start + data.length : null, total: rows.length,
        };
    }

    const ok = (data, status = 200) => ({status, body: {data}});
    const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
    const sortBy = (rows, ...keys) => [...rows].sort((a, b) => keys.reduce((order, key) => order || compare(a[key], b[key]), 0));
    const newest = rows => [...rows].sort((a, b) => b.id - a.id);

    // ---------------------------------------------------------------- Jadwal (OccurrenceWindow, RoomAllocation, FrontendData)

    const startsAt = slot => `${slot.occurrence_date}T${slot.start_time}+07:00`;
    const endsAt = slot => `${slot.occurrence_date}T${slot.end_time}+07:00`;
    const isFuture = (slot, now) => startsAt(slot) > now.iso;

    function statusAt(slot, now) {
        if (slot.status === "CANCELLED") return "CANCELLED";
        if (slot.status === "COMPLETED" || endsAt(slot) <= now.iso) return "COMPLETED";
        if (["CONFIRMED", "RESERVED", "IN_PROGRESS"].includes(slot.status) && !isFuture(slot, now)) return "IN_PROGRESS";
        if (slot.status === "PENDING_CONFIRMATION" && slot.confirmation_deadline < now.iso) return "AVAILABLE";
        return slot.status;
    }

    const isBookable = (slot, now) => statusAt(slot, now) === "AVAILABLE" && isFuture(slot, now);
    const bookingsOf = (db, slot, ...statuses) => db.bookings.filter(row => row.occurrence_id === slot.id && statuses.includes(row.status));
    const isPublic = (db, slot) => slot.status !== "CANCELLED"
        && (slot.academic_schedule_id !== null || bookingsOf(db, slot, "APPROVED").length > 0);

    function overlaps(db, room, date, start, end) {
        return db.occurrences.filter(slot => slot.room_code === room && slot.occurrence_date === date
            && slot.start_time < end && slot.end_time > start && slot.status !== "CANCELLED");
    }

    const isAllocated = slot => slot.academic_schedule_id !== null || ["RESERVED", "IN_PROGRESS"].includes(slot.status);

    function activeAssignment(db, userId, subjectCode, date) {
        return db.pjs.find(row => row.user_id === userId && row.subject_code === subjectCode
            && row.effective_from <= date && (!row.effective_to || row.effective_to >= date));
    }

    function relations(db, slot) {
        const schedule = db.schedules.find(row => row.id === slot.academic_schedule_id);
        const subject = schedule && db.subjects.find(row => row.subject_code === schedule.subject_code);
        const lecturer = schedule && db.lecturers.find(row => row.lecturer_code === schedule.lecturer_code);
        return {schedule, subject, lecturer};
    }

    const ownsSlot = (db, user, slot) => {
        const {schedule} = relations(db, slot);
        return Boolean(schedule && activeAssignment(db, user.id, schedule.subject_code, slot.occurrence_date));
    };

    function slotData(ctx, slot, {detailed = false, canManage = false} = {}) {
        const {db, now} = ctx;
        const original = relations(db, slot).subject;
        const approved = bookingsOf(db, slot, "APPROVED")[0];
        const subject = approved ? db.subjects.find(row => row.subject_code === approved.subject_code) : original;
        const status = statusAt(slot, now);
        const data = {
            ...only(slot, ["id", "academic_schedule_id", "room_code", "start_time", "end_time", "occurrence_date"]),
            subject_code: subject?.subject_code ?? null,
            subject_name: subject?.name ?? "Peminjaman mandiri",
            original_subject_code: original?.subject_code ?? null,
            original_subject_name: original?.name ?? null,
            status,
            bookable: slot.academic_schedule_id !== null && isBookable(slot, now),
            independent: slot.academic_schedule_id === null,
        };
        if (detailed) {
            const manageable = canManage && isFuture(slot, now);
            data.confirmation_deadline = slot.academic_schedule_id === null ? null : slot.confirmation_deadline;
            data.can_confirm = manageable && status === "PENDING_CONFIRMATION";
            data.can_release = manageable && ["PENDING_CONFIRMATION", "CONFIRMED"].includes(status);
        }
        return data;
    }

    function bookingData(ctx, booking, admin) {
        const {db, now} = ctx;
        const slot = db.occurrences.find(row => row.id === booking.occurrence_id);
        const pending = booking.status === "PENDING";
        const person = id => {
            const user = db.users.find(row => row.id === id);
            return user ? only(user, ["id", "name"]) : null;
        };
        return {
            ...only(booking, ["id", "occurrence_id", "subject_code", "purpose", "status", "rejection_reason", "created_at", "reviewed_at"]),
            subject_name: db.subjects.find(row => row.subject_code === booking.subject_code).name,
            occurrence: slotData(ctx, slot),
            can_approve: admin && pending && isBookable(slot, now),
            can_cancel: !admin && pending,
            can_reject: admin && pending,
            ...(admin ? {requester: person(booking.requested_by), reviewer: person(booking.reviewed_by)} : {}),
        };
    }

    function scheduleData(db, schedule) {
        return {
            ...only(schedule, ["id", "subject_code", "lecturer_code", "room_code", "day_of_week", "start_time", "end_time",
                "effective_from", "effective_to", "cancelled_at", "cancellation_reason"]),
            subject_name: db.subjects.find(row => row.subject_code === schedule.subject_code).name,
            lecturer_name: db.lecturers.find(row => row.lecturer_code === schedule.lecturer_code).name,
            occurrences_count: db.occurrences.filter(row => row.academic_schedule_id === schedule.id).length,
        };
    }

    function filterSlots(ctx, slots) {
        const {query, now} = ctx;
        const hasDate = !blank(query.date);
        const forbidden = value => hasDate && value ? "Pilih tanggal tunggal atau rentang, bukan keduanya." : undefined;
        const filters = validate(query, {
            date: ["sometimes", day],
            from: [query.to ? "required" : "nullable", day, forbidden],
            to: [query.from ? "required" : "nullable", day, notBefore(query.from, "Tanggal akhir harus sama atau setelah tanggal mulai."), forbidden],
            room_code: ["sometimes", text(255)],
            status: ["sometimes", oneOf(SLOT_STATUSES)],
            start_time: [query.end_time ? "required" : "nullable", hour],
            end_time: [query.start_time ? "required" : "nullable", hour, after(query.start_time, "Waktu selesai harus setelah waktu mulai.")],
            bookable: ["sometimes", oneOf(["0", "1"])],
        });
        if (filters.from && filters.to > addDays(filters.from, 30)) invalid({to: "Pilih rentang maksimal 31 hari."});
        const from = filters.date || filters.from || now.date;
        const to = filters.date || filters.to || now.date;
        return sortBy(slots.filter(slot => slot.occurrence_date >= from && slot.occurrence_date <= to
            && (!filters.room_code || slot.room_code === filters.room_code)
            && (!filters.start_time || (slot.start_time < filters.end_time + ":00" && slot.end_time > filters.start_time + ":00"))
            && (!filters.status || statusAt(slot, now) === filters.status)
            && (filters.bookable !== "1" || (slot.academic_schedule_id !== null && isBookable(slot, now)))),
        "occurrence_date", "start_time", "id");
    }

    // ---------------------------------------------------------------- Akun

    async function prepareLogin({body}) {
        const user = readDb()?.users.find(row => sameText(row.email, body.email) && !row.deleted_at);
        return user && typeof body.password === "string" ? {hash: await hashPassword(body.password, user.salt)} : {};
    }

    function login(ctx) {
        const data = validate(ctx.body, {email: ["required", email, text(255)], password: ["required", text(Infinity)], role: ["sometimes", oneOf(["ADMIN", "PJ"])]});
        const roles = data.role === "ADMIN" ? ADMIN_ROLES : data.role === "PJ" ? ["PJ"] : [...ADMIN_ROLES, "PJ"];
        const user = ctx.db.users.find(row => sameText(row.email, data.email) && !row.deleted_at && roles.includes(row.role));
        if (!user || user.password !== ctx.prepared.hash) abort(401, "Email atau kata sandi tidak valid.");
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({id: user.id, fingerprint: user.password}));
        record(ctx, "LOGIN", "User", user.id, null, null, user);
        return ok(only(user, ["id", "name", "role"]));
    }

    function logout(ctx) {
        record(ctx, "LOGOUT", "User", ctx.user.id);
        sessionStorage.removeItem(SESSION_KEY);
        return {status: 204};
    }

    const passwordRules = body => ["required", text(72), minLength(8),
        value => value !== body.password_confirmation ? "Konfirmasi password tidak sesuai." : undefined];

    async function prepareChangePassword({body}) {
        const session = readSession();
        const user = session && readDb()?.users.find(row => row.id === session.id);
        if (!user || typeof body.current_password !== "string" || typeof body.password !== "string") return {};
        return {current: await hashPassword(body.current_password, user.salt), credential: await newCredential(body.password)};
    }

    function changePassword(ctx) {
        validate(ctx.body, {
            current_password: ["required", text(Infinity)],
            password: [...passwordRules(ctx.body), value => value === ctx.body.current_password ? "Password baru harus berbeda dari password saat ini." : undefined],
        });
        if (ctx.prepared.current !== ctx.user.password) invalid({current_password: "Password saat ini tidak benar."});
        Object.assign(ctx.user, ctx.prepared.credential);
        record(ctx, "PASSWORD_CHANGE", "User", ctx.user.id);
        sessionStorage.removeItem(SESSION_KEY);
        return {status: 200, body: {message: "Password berhasil diubah. Silakan login kembali."}};
    }

    function forgotPassword(ctx) {
        validate(ctx.body, {email: ["required", email, text(255)]});
        return abort(503, "Layanan reset belum dikonfigurasi. Hubungi Admin.");
    }

    function resetPassword(ctx) {
        validate(ctx.body, {email: ["required", email, text(255)], token: ["required", text(255)], password: passwordRules(ctx.body)});
        return invalid({email: "Tautan reset tidak valid atau kedaluwarsa."});
    }

    const USER_FIELDS = ["id", "name", "email", "phone", "role"];

    function manageableUser(ctx, id) {
        const target = find(ctx, "users", id);
        if (target.role === "SUPER_ADMIN") abort(403, "Akun Super Admin tidak dapat dikelola melalui endpoint ini.");
        if (target.id === ctx.user.id) abort(403, "Akun sendiri tidak dapat diubah atau dihapus melalui endpoint ini.");
        if (target.role === "ADMIN" && ctx.user.role !== "SUPER_ADMIN") abort(403, "Hanya Super Admin yang dapat mengelola akun Admin.");
        return target;
    }

    function listUsers(ctx) {
        const visible = ctx.user.role === "SUPER_ADMIN" ? ["ADMIN", "PJ"] : ["PJ"];
        const rows = sortBy(ctx.db.users.filter(row => !row.deleted_at && visible.includes(row.role)), "id");
        return {status: 200, body: paginate(ctx, rows, 25, row => only(row, ["id", "name", "email", "role"]))};
    }

    async function prepareCreateUser({body}) {
        return typeof body.password === "string" ? {credential: await newCredential(body.password)} : {};
    }

    function createUser(ctx) {
        if (ctx.body.role === "SUPER_ADMIN") abort(403, "Akun Super Admin tidak dapat dibuat melalui endpoint ini.");
        if (ctx.body.role === "ADMIN" && ctx.user.role !== "SUPER_ADMIN") abort(403, "Hanya Super Admin yang dapat membuat akun Admin.");
        const data = validate(ctx.body, {
            name: ["required", text(255)],
            email: ["required", email, text(255), unique(ctx.db.users, "email")],
            password: ["required", text(72), minLength(8)],
            phone: ["nullable", text(255)],
            role: ["required", oneOf(["ADMIN", "PJ"])],
        });
        const user = create(ctx, "users", {
            name: data.name, email: data.email, phone: data.phone ?? null, role: data.role, deleted_at: null, ...ctx.prepared.credential,
        });
        return ok(only(user, USER_FIELDS), 201);
    }

    function updateUser(ctx, id) {
        const user = manageableUser(ctx, id);
        const data = validate(ctx.body, {
            name: ["sometimes", text(255)],
            email: ["sometimes", email, text(255), unique(ctx.db.users, "email", user)],
            phone: ["nullable", text(255)],
            role: ["missing"],
            password: ["missing"],
        });
        return ok(only(update(ctx, "users", user, data), USER_FIELDS));
    }

    function deleteUser(ctx, id) {
        const {db} = ctx;
        const user = manageableUser(ctx, id);
        const referenced = db.pjs.some(row => row.user_id === user.id)
            || db.occurrences.some(row => row.confirmed_by === user.id)
            || db.bookings.some(row => row.requested_by === user.id || row.reviewed_by === user.id);
        if (user.role === "PJ" && referenced) abort(409, "Akun masih dipakai dan tidak bisa dihapus.");
        const hasHistory = user.role === "ADMIN" && (referenced
            || db.schedules.some(row => row.cancelled_by === user.id) || db.audits.some(row => row.actor_id === user.id));
        if (hasHistory) {
            // Hapus logis agar nama pada riwayat persetujuan tetap ada.
            user.deleted_at = ctx.now.iso;
            record(ctx, "DELETE", "User", user.id, user);
        } else {
            remove(ctx, "users", user);
        }
        return {status: 204};
    }

    // ---------------------------------------------------------------- Data master

    const ROOM_FIELDS = ["room_code", "type", "building", "floor", "capacity", "facilities"];

    function roomRules(presence) {
        return {
            type: [presence, oneOf(ROOM_TYPES)],
            building: ["nullable", text(255)],
            floor: ["nullable", integer(0, 100)],
            capacity: [presence, integer(1, 4294967295)],
            facilities: ["nullable", value => Array.isArray(value) ? undefined : "Fasilitas harus berupa daftar.",
                value => value.some(blank) ? "Fasilitas wajib diisi." : value.map(item => text(120)(item, "Fasilitas")).find(Boolean)],
        };
    }

    function roomValues(data) {
        for (const field of ["floor", "capacity"]) {
            if (!blank(data[field])) data[field] = Number(data[field]);
        }
        return data;
    }

    // Tabel turunan yang ikut berubah saat kode master diganti (ON UPDATE CASCADE).
    const MASTERS = {
        subjects: {
            key: "subject_code", fields: ["subject_code", "name"], children: ["pjs", "schedules", "bookings"],
            rules: presence => ({name: [presence, text(255)]}), inUse: "Mata kuliah masih dipakai dan tidak bisa dihapus.",
        },
        lecturers: {
            key: "lecturer_code", fields: ["lecturer_code", "name"], children: ["schedules"],
            rules: presence => ({name: [presence, text(255)]}), inUse: "Dosen masih dipakai dalam jadwal akademik.",
        },
        rooms: {
            key: "room_code", fields: ROOM_FIELDS, children: ["schedules", "occurrences"],
            rules: roomRules, values: roomValues, inUse: "Ruangan masih dipakai dalam jadwal.",
        },
    };

    function masterHandlers(table) {
        const {key, fields, children, rules, values = data => data, inUse} = MASTERS[table];
        return {
            list: ctx => ({status: 200, body: paginate(ctx, sortBy(ctx.db[table], key), 25, row => only(row, fields))}),
            show: (ctx, id) => ok(only(find(ctx, table, id), fields)),
            store(ctx) {
                const data = values(validate(ctx.body, {[key]: ["required", code, text(255), unique(ctx.db[table], key)], ...rules("required")}));
                return ok(only(create(ctx, table, only(data, fields)), fields), 201);
            },
            update(ctx, id) {
                const row = find(ctx, table, id);
                const data = values(validate(ctx.body, {[key]: ["sometimes", code, text(255), unique(ctx.db[table], key, row)], ...rules("sometimes")}));
                update(ctx, table, row, data);
                if (row[key] !== id) {
                    for (const child of children) {
                        ctx.db[child].filter(item => item[key] === id).forEach(item => { item[key] = row[key]; });
                    }
                }
                return ok(only(row, fields));
            },
            destroy(ctx, id) {
                const row = find(ctx, table, id);
                if (children.some(child => ctx.db[child].some(item => item[key] === id))) abort(409, inUse);
                remove(ctx, table, row);
                return {status: 204};
            },
        };
    }

    const PJ_FIELDS = ["pj_code", "user_id", "subject_code", "effective_from", "effective_to"];

    function assignmentData(db, row, withUser) {
        const user = db.users.find(item => item.id === row.user_id && !item.deleted_at);
        const subject = db.subjects.find(item => item.subject_code === row.subject_code);
        return {
            ...only(row, PJ_FIELDS),
            ...(withUser ? {user: user ? only(user, ["id", "name"]) : null} : {}),
            subject: only(subject, ["subject_code", "name"]),
        };
    }

    function listAssignments(ctx) {
        return {status: 200, body: paginate(ctx, sortBy(ctx.db.pjs, "pj_code"), 25, row => assignmentData(ctx.db, row, true))};
    }

    function myAssignments(ctx) {
        const rows = sortBy(ctx.db.pjs.filter(row => row.user_id === ctx.user.id), "effective_from", "pj_code");
        return {status: 200, body: paginate(ctx, rows, 25, row => assignmentData(ctx.db, row, false))};
    }

    function createAssignment(ctx) {
        const {db, body} = ctx;
        const data = validate(body, {
            pj_code: ["required", code, text(255), unique(db.pjs, "pj_code")],
            user_id: ["required", integer(1), value => db.users.some(row => row.id === Number(value) && row.role === "PJ" && !row.deleted_at)
                ? undefined : "Pilih akun dengan role PJ."],
            subject_code: ["required", exists(db.subjects, "subject_code")],
            effective_from: ["required", day],
            effective_to: ["nullable", day, notBefore(body.effective_from, "Tanggal akhir harus sama dengan atau setelah tanggal awal.")],
        });
        return ok(only(create(ctx, "pjs", only({...data, user_id: Number(data.user_id)}, PJ_FIELDS)), PJ_FIELDS), 201);
    }

    function updateAssignment(ctx, id) {
        const data = validate(ctx.body, {
            pj_code: ["missing"], user_id: ["missing"], subject_code: ["missing"],
            effective_from: ["sometimes", day], effective_to: ["nullable", day],
        });
        const row = find(ctx, "pjs", id);
        const next = {...row, ...data};
        if (next.effective_to && next.effective_to < next.effective_from) {
            invalid({effective_to: "Tanggal akhir harus sama dengan atau setelah tanggal awal."});
        }
        return ok(only(update(ctx, "pjs", row, data), PJ_FIELDS));
    }

    function deleteAssignment(ctx, id) {
        remove(ctx, "pjs", find(ctx, "pjs", id));
        return {status: 204};
    }

    // ---------------------------------------------------------------- Jadwal akademik

    function listSchedules(ctx) {
        return {status: 200, body: paginate(ctx, newest(ctx.db.schedules), 25, row => scheduleData(ctx.db, row))};
    }

    function createSchedule(ctx) {
        const {db, now, body} = ctx;
        const data = validate(body, {
            subject_code: ["required", exists(db.subjects, "subject_code")],
            lecturer_code: ["required", exists(db.lecturers, "lecturer_code")],
            room_code: ["required", exists(db.rooms, "room_code")],
            day_of_week: ["required", integer(1, 7)],
            start_time: ["required", hour],
            end_time: ["required", hour, after(body.start_time, "Waktu selesai harus setelah waktu mulai.")],
            effective_from: ["required", day, notBefore(now.date, "Mulai periode tidak boleh sebelum hari ini.")],
            effective_to: ["required", day, notBefore(body.effective_from, "Tanggal akhir periode harus sama atau setelah mulai periode.")],
        });
        const dates = weeklyDates(data.effective_from, data.effective_to, Number(data.day_of_week));
        if (data.effective_to >= addDays(data.effective_from, 366) || !dates.length) {
            invalid({effective_to: "Pilih maksimal 366 hari dan sertakan minimal satu hari perkuliahan."});
        }
        const start = data.start_time + ":00";
        const end = data.end_time + ":00";
        if (`${dates[0]}T${start}+07:00` <= now.iso) abort(409, "Pertemuan pertama harus dimulai di masa mendatang.");

        const clash = db.occurrences.some(slot => dates.includes(slot.occurrence_date) && slot.status !== "CANCELLED"
            && (isAllocated(slot) || bookingsOf(db, slot, "PENDING").length)
            && slot.start_time < end && slot.end_time > start
            && (slot.room_code === data.room_code || relations(db, slot).schedule?.lecturer_code === data.lecturer_code));
        if (clash) abort(409, "Ruangan atau dosen memiliki jadwal atau pengajuan peminjaman yang bertabrakan.");

        const schedule = create(ctx, "schedules", {
            ...data, day_of_week: Number(data.day_of_week), start_time: start, end_time: end,
            cancelled_at: null, cancelled_by: null, cancellation_reason: null,
        });
        dates.forEach(date => create(ctx, "occurrences", newSlot(schedule, date, now)));
        return ok(scheduleData(db, schedule), 201);
    }

    const scheduleSlots = (ctx, schedule) => ctx.db.occurrences.filter(slot => slot.academic_schedule_id === schedule.id);
    const cancellable = (ctx, schedule) => scheduleSlots(ctx, schedule).filter(slot => isFuture(slot, ctx.now) && slot.status !== "CANCELLED");
    const isClaimed = (ctx, slot) => ["CONFIRMED", "RESERVED"].includes(slot.status) || bookingsOf(ctx.db, slot, "PENDING", "APPROVED").length > 0;

    function previewCancellation(ctx, id) {
        const schedule = find(ctx, "schedules", id);
        const future = cancellable(ctx, schedule);
        return ok({
            future: future.length,
            blocked: future.filter(slot => isClaimed(ctx, slot)).length,
            past: scheduleSlots(ctx, schedule).length - future.length,
        });
    }

    function cancelSchedule(ctx, id) {
        const {reason} = validate(ctx.body, {reason: ["required", text(1000)]});
        const schedule = find(ctx, "schedules", id);
        if (schedule.cancelled_at) abort(409, "Jadwal sudah dibatalkan.");
        const future = cancellable(ctx, schedule);
        if (!future.length) abort(409, "Tidak ada pertemuan mendatang yang perlu dibatalkan.");
        if (future.some(slot => isClaimed(ctx, slot))) abort(409, "Ada klaim atau pengajuan/peminjaman aktif. Selesaikan terlebih dahulu.");
        future.forEach(slot => update(ctx, "occurrences", slot, {status: "CANCELLED"}));
        update(ctx, "schedules", schedule, {cancelled_at: ctx.now.iso, cancelled_by: ctx.user.id, cancellation_reason: reason});
        return ok(scheduleData(ctx.db, schedule));
    }

    // ---------------------------------------------------------------- Pertemuan dan kalender

    const slotPage = (ctx, slots, options) => ({status: 200, body: paginate(ctx, filterSlots(ctx, slots), 50, slot => slotData(ctx, slot, options))});

    function publicSlots(ctx) {
        return slotPage(ctx, ctx.db.occurrences.filter(slot => isPublic(ctx.db, slot)));
    }

    function publicSlot(ctx, id) {
        const slot = find(ctx, "occurrences", id);
        if (!isPublic(ctx.db, slot)) abort(404, "Data tidak ditemukan.");
        return ok(slotData(ctx, slot));
    }

    function publicRooms(ctx) {
        const {type} = validate(ctx.query, {type: ["sometimes", oneOf(ROOM_TYPES)]});
        const rows = sortBy(ctx.db.rooms.filter(row => !type || row.type === type), "room_code");
        return {status: 200, body: paginate(ctx, rows, 50, row => only(row, ROOM_FIELDS))};
    }

    function listSlots(ctx) {
        const {db, user} = ctx;
        if (user.role === "PJ") return slotPage(ctx, db.occurrences.filter(slot => ownsSlot(db, user, slot)), {detailed: true, canManage: true});
        return slotPage(ctx, db.occurrences.filter(slot => slot.academic_schedule_id !== null
            || bookingsOf(db, slot, "PENDING", "APPROVED").length), {detailed: true});
    }

    function changeSlot(confirming) {
        return (ctx, id) => {
            const {db, now, user} = ctx;
            const slot = find(ctx, "occurrences", id);
            if (slot.academic_schedule_id === null) abort(403, "Slot mandiri tidak memiliki klaim rutin.");
            if (!ownsSlot(db, user, slot)) abort(403, "Anda bukan PJ aktif untuk pertemuan ini.");
            if (!isFuture(slot, now)) abort(409, "Slot sudah dimulai.");
            const allowed = confirming ? ["PENDING_CONFIRMATION"] : ["PENDING_CONFIRMATION", "CONFIRMED"];
            if (!allowed.includes(statusAt(slot, now))) abort(409, "Status slot tidak mendukung aksi ini.");
            update(ctx, "occurrences", slot, confirming
                ? {status: "CONFIRMED", confirmed_by: user.id, confirmed_at: now.iso}
                : {status: "AVAILABLE", confirmed_by: null, confirmed_at: null});
            return ok(slotData(ctx, slot, {detailed: true, canManage: true}));
        };
    }

    function calendar(ctx) {
        const {db, now} = ctx;
        const filters = validate(ctx.query, {date: ["required", day], room_code: ["sometimes", exists(db.rooms, "room_code")]});
        const slots = sortBy(db.occurrences.filter(slot => slot.occurrence_date === filters.date && slot.status !== "CANCELLED"
            && (slot.academic_schedule_id !== null || bookingsOf(db, slot, "PENDING", "APPROVED").length)), "start_time");
        const rows = slots.map(slot => {
            const {schedule, subject, lecturer} = relations(db, slot);
            const requests = bookingsOf(db, slot, "PENDING", "APPROVED");
            const approved = requests.find(row => row.status === "APPROVED");
            const subjectName = row => row && db.subjects.find(item => item.subject_code === row.subject_code)?.name;
            const status = statusAt(slot, now);
            return {
                ...only(slot, ["id", "room_code", "start_time", "end_time"]),
                status,
                subject: subjectName(approved) ?? subject?.name ?? subjectName(requests[0]) ?? "Peminjaman mandiri",
                lecturer_code: approved ? null : schedule?.lecturer_code ?? null,
                lecturer: approved ? null : lecturer?.name ?? null,
                bookable: slot.academic_schedule_id !== null && isBookable(slot, now),
                pending: isFuture(slot, now) ? requests.filter(row => row.status === "PENDING").length : 0,
                occupied: ["PENDING_CONFIRMATION", "CONFIRMED", "RESERVED", "IN_PROGRESS"].includes(status),
                conflicts: [],
            };
        });
        for (const row of rows) {
            if (row.pending > 1) row.conflicts.push("Beberapa pengajuan bersaing untuk slot ini");
            for (const other of rows) {
                if (other === row || row.start_time >= other.end_time || other.start_time >= row.end_time) continue;
                if (row.room_code === other.room_code && (row.occupied || row.pending) && (other.occupied || other.pending)) {
                    row.conflicts.push(`${row.occupied && other.occupied ? "Konflik alokasi" : "Potensi konflik pengajuan"} #${other.id}`);
                }
                if (row.lecturer_code && row.lecturer_code === other.lecturer_code && row.occupied && other.occupied
                    && row.status !== "RESERVED" && other.status !== "RESERVED") {
                    row.conflicts.push(`Konflik dosen #${other.id}`);
                }
            }
        }
        return ok(rows.filter(row => !filters.room_code || row.room_code === filters.room_code));
    }

    function dashboard(ctx) {
        const {db, now, user} = ctx;
        const meta = {server_time: now.iso, timezone: "Asia/Jakarta"};
        if (user.role !== "PJ") {
            const today = db.occurrences.filter(slot => slot.occurrence_date === now.date && isPublic(db, slot));
            const count = status => today.filter(slot => statusAt(slot, now) === status).length;
            return {status: 200, body: {data: {
                role: user.role,
                available_today: today.filter(slot => isBookable(slot, now)).length,
                reserved_today: count("RESERVED"),
                in_progress_today: count("IN_PROGRESS"),
                rooms_count: db.rooms.length,
                schedules_count: db.schedules.filter(row => !row.cancelled_at && row.effective_to >= now.date).length,
                pending_bookings: db.bookings.filter(row => row.status === "PENDING").length,
            }, meta}};
        }
        const toConfirm = sortBy(db.occurrences.filter(slot => isFuture(slot, now)
            && statusAt(slot, now) === "PENDING_CONFIRMATION" && ownsSlot(db, user, slot)), "confirmation_deadline", "id");
        const mine = newest(db.bookings.filter(row => row.requested_by === user.id));
        return {status: 200, body: {data: {
            role: user.role,
            to_confirm_count: toConfirm.length,
            pending_bookings: mine.filter(row => row.status === "PENDING").length,
            total_bookings: mine.length,
            to_confirm: toConfirm.slice(0, 10).map(slot => slotData(ctx, slot, {detailed: true, canManage: true})),
            recent_bookings: mine.slice(0, 5).map(row => bookingData(ctx, row, false)),
        }, meta}};
    }

    // ---------------------------------------------------------------- Peminjaman

    const isAdmin = user => ADMIN_ROLES.includes(user.role);

    function listBookings(ctx) {
        const {db, user} = ctx;
        const filters = validate(ctx.query, {status: ["sometimes", oneOf(BOOKING_STATUSES)], date: ["sometimes", day], occurrence_id: ["sometimes", integer(1)]});
        const slotDate = row => db.occurrences.find(slot => slot.id === row.occurrence_id).occurrence_date;
        const rows = newest(db.bookings).filter(row => (!filters.status || row.status === filters.status)
            && (!filters.date || slotDate(row) === filters.date)
            && (!filters.occurrence_id || row.occurrence_id === Number(filters.occurrence_id))
            && (isAdmin(user) || row.requested_by === user.id));
        if (filters.status === "PENDING") rows.reverse(); // Antrean diproses dari yang paling awal masuk.
        return {status: 200, body: paginate(ctx, rows, 25, row => bookingData(ctx, row, isAdmin(user)))};
    }

    function showBooking(ctx, id) {
        const booking = find(ctx, "bookings", id);
        if (!isAdmin(ctx.user) && booking.requested_by !== ctx.user.id) abort(403, "Pengajuan ini bukan milik Anda.");
        return ok(bookingData(ctx, booking, isAdmin(ctx.user)));
    }

    function createBooking(ctx) {
        const {db, now, user, body} = ctx;
        const released = !blank(body.occurrence_id);
        const interval = ["room_code", "occurrence_date", "start_time", "end_time"];
        const presence = released ? "nullable" : "required";
        const data = validate(body, {
            occurrence_id: ["nullable", integer(1), () => interval.some(field => !blank(body[field])) ? "Pilih slot yang dilepas atau ruang kosong, bukan keduanya." : undefined],
            room_code: [presence, exists(db.rooms, "room_code")],
            occurrence_date: [presence, day, notBefore(now.date, "Tanggal penggunaan tidak boleh sebelum hari ini.")],
            start_time: [presence, hour],
            end_time: [presence, hour, after(body.start_time, "Waktu selesai harus setelah waktu mulai.")],
            subject_code: ["required", exists(db.subjects, "subject_code")],
            purpose: ["required", text(1000)],
        });
        const hasPending = slot => bookingsOf(db, slot, "PENDING").some(row => row.requested_by === user.id);
        let slot;
        if (released) {
            slot = find(ctx, "occurrences", data.occurrence_id);
            if (slot.academic_schedule_id === null || !isBookable(slot, now)) abort(409, "Slot tidak dapat diajukan.");
        } else {
            const {room_code, occurrence_date} = data;
            const start_time = data.start_time + ":00";
            const end_time = data.end_time + ":00";
            if (`${occurrence_date}T${start_time}+07:00` <= now.iso) abort(409, "Jam peminjaman harus di masa mendatang.");
            const clashes = overlaps(db, room_code, occurrence_date, start_time, end_time);
            if (clashes.some(isAllocated)) abort(409, "Waktu bertabrakan dengan jadwal rutin atau peminjaman disetujui. Gunakan slot yang dilepas jika tersedia.");
            if (clashes.some(hasPending)) abort(409, "Anda sudah memiliki pengajuan menunggu yang bertabrakan.");
            slot = create(ctx, "occurrences", {
                academic_schedule_id: null, room_code, occurrence_date, start_time, end_time, status: "AVAILABLE",
                confirmation_deadline: deadlineFor(occurrence_date), confirmed_by: null, confirmed_at: null,
            });
        }
        if (!activeAssignment(db, user.id, data.subject_code, slot.occurrence_date)) {
            abort(403, "Mata kuliah ini di luar penugasan PJ Anda pada tanggal pemakaian.");
        }
        if (hasPending(slot)) abort(409, "Anda sudah memiliki permintaan PENDING untuk slot ini.");
        if (slot.status !== "AVAILABLE") update(ctx, "occurrences", slot, {status: "AVAILABLE"});
        const booking = create(ctx, "bookings", {
            occurrence_id: slot.id, subject_code: data.subject_code, requested_by: user.id, purpose: data.purpose, status: "PENDING",
            reviewed_by: null, reviewed_at: null, rejection_reason: null, created_at: now.iso,
        });
        return ok(bookingData(ctx, booking, false), 201);
    }

    function review(decision) {
        return (ctx, id) => {
            const {db, now, user} = ctx;
            const reason = decision === "REJECTED" ? validate(ctx.body, {rejection_reason: ["required", text(1000)]}).rejection_reason : null;
            const booking = find(ctx, "bookings", id);
            const slot = find(ctx, "occurrences", booking.occurrence_id);
            if (decision === "CANCELLED" && booking.requested_by !== user.id) abort(403, "Permintaan ini bukan milik Anda.");
            if (booking.status !== "PENDING") abort(409, "Permintaan sudah diproses.");
            const reviewed = decision === "CANCELLED" ? {} : {reviewed_by: user.id, reviewed_at: now.iso};
            if (decision === "APPROVED") {
                if (!isBookable(slot, now)) abort(409, "Slot sudah tidak dapat dipesan.");
                const rivals = overlaps(db, slot.room_code, slot.occurrence_date, slot.start_time, slot.end_time);
                if (rivals.some(row => row !== slot && isAllocated(row))) abort(409, "Waktu sudah dialokasikan.");
                if (!activeAssignment(db, booking.requested_by, booking.subject_code, slot.occurrence_date)) abort(409, "Penugasan PJ tidak lagi berlaku.");
                update(ctx, "occurrences", slot, {status: "RESERVED"});
                // Tolak pesaing, termasuk slot mandiri dengan ID berbeda dan irisan sebagian.
                rivals.flatMap(row => bookingsOf(db, row, "PENDING")).filter(row => row !== booking).forEach(row => update(ctx, "bookings", row, {
                    ...reviewed, status: "REJECTED", rejection_reason: "Peminjaman lain pada interval yang bertabrakan sudah disetujui.",
                }));
            }
            update(ctx, "bookings", booking, {...reviewed, status: decision, rejection_reason: reason});
            return ok(bookingData(ctx, booking, isAdmin(user)));
        };
    }

    // ---------------------------------------------------------------- Rute (routes/api.php)

    const PUBLIC = null;
    const ANY = [...ADMIN_ROLES, "PJ"];
    const ADMIN = ADMIN_ROLES;
    const PJ = ["PJ"];
    const subjects = masterHandlers("subjects");
    const lecturers = masterHandlers("lecturers");
    const rooms = masterHandlers("rooms");

    const crud = (path, handlers) => [
        ["GET", path, ADMIN, handlers.list], ["POST", path, ADMIN, handlers.store], ["GET", `${path}/:code`, ADMIN, handlers.show],
        ["PATCH", `${path}/:code`, ADMIN, handlers.update], ["DELETE", `${path}/:code`, ADMIN, handlers.destroy],
    ];

    const ROUTES = [
        ["GET", "csrf-token", PUBLIC, () => ({status: 200, body: {token: "matra-static"}})],
        ["POST", "login", PUBLIC, login, prepareLogin],
        ["POST", "forgot-password", PUBLIC, forgotPassword],
        ["POST", "reset-password", PUBLIC, resetPassword],
        ["GET", "public/rooms", PUBLIC, publicRooms],
        ["GET", "public/rooms/:code", PUBLIC, (ctx, id) => ok(only(find(ctx, "rooms", id), ROOM_FIELDS))],
        ["GET", "public/occurrences", PUBLIC, publicSlots],
        ["GET", "public/occurrences/:id", PUBLIC, publicSlot],

        ["GET", "me", ANY, ctx => ok(only(ctx.user, ["id", "name", "role"]))],
        ["POST", "logout", ANY, logout],
        ["POST", "change-password", ANY, changePassword, prepareChangePassword],
        ["GET", "dashboard", ANY, dashboard],
        ["GET", "occurrences", ANY, listSlots],
        ["GET", "booking-requests", ANY, listBookings],
        ["GET", "booking-requests/:id", ANY, showBooking],

        ["GET", "users", ADMIN, listUsers],
        ["POST", "users", ADMIN, createUser, prepareCreateUser],
        ["GET", "users/:id", ADMIN, (ctx, id) => ok(only(manageableUser(ctx, id), USER_FIELDS))],
        ["PATCH", "users/:id", ADMIN, updateUser],
        ["DELETE", "users/:id", ADMIN, deleteUser],
        ...crud("subjects", subjects),
        ...crud("lecturers", lecturers),
        ...crud("rooms", rooms),
        ...crud("pjs", {
            list: listAssignments, store: createAssignment, show: (ctx, id) => ok(only(find(ctx, "pjs", id), PJ_FIELDS)),
            update: updateAssignment, destroy: deleteAssignment,
        }),
        ["GET", "academic-schedules", ADMIN, listSchedules],
        ["POST", "academic-schedules", ADMIN, createSchedule],
        ["GET", "academic-schedules/:id/cancellation", ADMIN, previewCancellation],
        ["PATCH", "academic-schedules/:id/cancel", ADMIN, cancelSchedule],
        ["GET", "calendar", ADMIN, calendar],
        ["GET", "audit-logs", ADMIN, ctx => ({status: 200, body: paginate(ctx, ctx.db.audits, 25)})],
        ["PATCH", "booking-requests/:id/approve", ADMIN, review("APPROVED")],
        ["PATCH", "booking-requests/:id/reject", ADMIN, review("REJECTED")],

        ["GET", "my-assignments", PJ, myAssignments],
        ["PATCH", "occurrences/:id/confirm", PJ, changeSlot(true)],
        ["PATCH", "occurrences/:id/release", PJ, changeSlot(false)],
        ["POST", "booking-requests", PJ, createBooking],
        ["PATCH", "booking-requests/:id/cancel", PJ, review("CANCELLED")],
    ].map(([method, path, roles, handler, prepare]) => ({
        method, roles, handler, prepare,
        pattern: new RegExp("^/api/" + path.replace(":id", "(\\d+)").replace(":code", "([^/]+)") + "$"),
    }));

    // Meniru middleware TrimStrings dan ConvertEmptyStringsToNull milik Laravel.
    function clean(input) {
        const value = (key, item) => {
            if (Array.isArray(item)) return item.map(entry => value(key, entry));
            if (typeof item !== "string") return item;
            const trimmed = key.includes("password") ? item : item.trim();
            return trimmed === "" ? null : trimmed;
        };
        return Object.fromEntries(Object.entries(input || {}).map(([key, item]) => [key, value(key, item)]));
    }

    async function dispatch(url, options) {
        const method = (options.method || "GET").toUpperCase();
        const matches = ROUTES.map(route => ({route, match: route.pattern.exec(url.pathname)})).filter(item => item.match);
        const found = matches.find(item => item.route.method === method);
        if (!found) abort(matches.length ? 405 : 404, "Halaman tidak ditemukan.");
        const {route, match} = found;

        await ensureDb();
        const request = {query: clean(Object.fromEntries(url.searchParams)), body: clean(options.body ? JSON.parse(options.body) : {})};
        const prepared = route.prepare ? await route.prepare(request) : {};

        // Mulai dari sini semuanya sinkron, jadi tab lain tidak bisa menyela di antara baca dan tulis.
        const db = readDb();
        const user = route.roles ? sessionUser(db) : null;
        if (route.roles && !user) abort(401, "Unauthenticated.");
        if (route.roles && !route.roles.includes(user.role)) abort(403, "Akun ini tidak memiliki akses ke halaman tersebut.");
        const ctx = {...request, db, user, prepared, now: clock()};
        const result = route.handler(ctx, ...match.slice(1).map(decodeURIComponent));
        // Handler yang gagal melempar galat sebelum baris ini, sehingga perubahannya batal seluruhnya.
        if (method !== "GET") writeDb(db);
        return result;
    }

    async function respond(url, options) {
        let result;
        try {
            result = await dispatch(url, options);
        } catch (error) {
            if (!(error instanceof HttpError)) console.error("MATRA statis:", error);
            result = error instanceof HttpError
                ? {status: error.status, body: {message: error.message, ...(error.errors ? {errors: error.errors} : {})}}
                : {status: 500, body: {message: "Data demo tidak dapat dibaca atau disimpan di browser ini. Izinkan penyimpanan situs, lalu muat ulang halaman."}};
        }
        return new Response(result.status === 204 ? null : JSON.stringify(result.body), {
            status: result.status, headers: {"Content-Type": "application/json", "Cache-Control": "no-store"},
        });
    }

    const nativeFetch = window.fetch.bind(window);
    window.fetch = (resource, options = {}) => {
        const url = new URL(resource instanceof Request ? resource.url : resource, location.href);
        return url.origin === location.origin && url.pathname.startsWith("/api/") ? respond(url, options) : nativeFetch(resource, options);
    };

    window.MatraStatic = {
        accounts: DEMO_ACCOUNTS,
        password: DEMO_PASSWORD,
        reset() {
            localStorage.removeItem(DB_KEY);
            sessionStorage.removeItem(SESSION_KEY);
        },
    };
})();
