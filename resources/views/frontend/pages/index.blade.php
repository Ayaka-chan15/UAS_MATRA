@extends('frontend.layouts.public')

@section('title', 'MATRA - Beranda')

@section('content')
<main class="wadah">
        <section class="bagian-utama-beranda" aria-labelledby="judul-beranda">
            <div class="teks-utama">
                <h1 id="judul-beranda">Temukan ruang.<span>Pastikan jadwalnya.</span></h1>
                <p class="paragraf-utama">Satu tempat untuk menemukan ruang kuliah, laboratorium komputer, dan layanan
                    kampus dengan informasi jadwal yang lebih pasti.</p>
                <p class="keterangan-utama">Lihat jadwal tanpa login. PJ dan Admin masuk menggunakan email serta password akun yang ditetapkan Admin.</p>

                <div class="tombol-utama-beranda">
                    <a class="tombol-ruang-utama" href="cariRuang&Lab.html">
                        Cari Ruang & Lab
                    </a>
                    <a class="tombol-kalender-utama" href="jadwalRuangan.html">
                        Lihat Kalender
                    </a>
                </div>
            </div>

            <div class="gambar-utama" aria-label="Ilustrasi mahasiswa MATRA">
                <img class="tokoh-utama" src="{{ asset('assets/images/main.webp') }}" alt="#">
            </div>
        </section>
    </main>
@endsection
