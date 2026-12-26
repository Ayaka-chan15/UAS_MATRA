/*
 * Menyusun versi statis MATRA ke folder dist/ (dijalankan Vercel, lihat vercel.json).
 * Tidak membutuhkan npm install maupun PHP: halaman HTML sudah dirender oleh
 * `php artisan matra:export-static` dan tersimpan di static-site/pages.
 */
import {cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync} from "node:fs";
import {basename, join} from "node:path";
import {fileURLToPath} from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const pages = join(root, "static-site", "pages");
const scripts = join(root, "static-site", "js");
const dist = join(root, "dist");

rmSync(dist, {recursive: true, force: true});
mkdirSync(dist, {recursive: true});

// Aset sama dengan versi Laravel; berkas khusus server dan catatan tidak ikut disajikan.
const skipped = new Set(["build", "hot", "storage"]);
cpSync(join(root, "public"), dist, {
    recursive: true,
    filter: source => !skipped.has(basename(source)) && !/\.(php|md|gitkeep|htaccess)$/.test(source),
});
cpSync(scripts, join(dist, "assets", "js"), {recursive: true});

// Backend browser harus dimuat sebelum skrip lain memanggil /api/*.
const tags = readdirSync(scripts).sort().map(file => `<script src="/assets/js/${file}" defer></script>`).join("\n    ");
const files = readdirSync(pages).filter(file => file.endsWith(".html"));
if (!files.includes("index.html")) throw new Error("static-site/pages belum berisi halaman. Jalankan: php artisan matra:export-static");

for (const file of files) {
    const html = readFileSync(join(pages, file), "utf8");
    const at = html.indexOf("<script");
    if (at < 0) throw new Error(`${file} tidak memuat skrip MATRA.`);
    writeFileSync(join(dist, file), `${html.slice(0, at)}${tags}\n    ${html.slice(at)}`);
}

console.log(`Versi statis siap: ${files.length} halaman di dist/`);
