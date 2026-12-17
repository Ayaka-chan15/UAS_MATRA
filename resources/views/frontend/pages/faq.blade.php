@extends('frontend.layouts.public')

@section('title', 'MATRA - Pertanyaan umum')

@section('content')
@php
    $faqItems = [
        [
            'question' => 'Bagaimana mendapat akun PJ?',
            'answer' => 'Admin membuat akun dan menetapkan mata kuliah beserta periode tugas. Login menggunakan email dan password akun tersebut.',
        ],
        [
            'question' => 'Kapan harus mengonfirmasi ruangan?',
            'answer' => 'Konfirmasi paling lambat H-1 pukul 23:59:59 WIB. Jika tidak dikonfirmasi, slot menjadi AVAILABLE setelah tenggat.',
        ],
        [
            'question' => 'Apakah ruang yang sudah dikonfirmasi bisa dilepas?',
            'answer' => 'Bisa, jika ruangan pertemuan tersebut tidak jadi digunakan dan jam mulai belum tiba, termasuk pada hari H. PJ lain dapat mengajukan slot yang dilepas.',
        ],
        [
            'question' => 'Apakah pengajuan langsung menjadi reservasi?',
            'answer' => 'Pengajuan menunggu keputusan Admin. Hanya satu pengajuan yang dapat disetujui untuk ruangan dan interval yang bertabrakan. Pengajuan PENDING yang bersaing otomatis ditolak setelah ada persetujuan.',
        ],
        [
            'question' => 'Berapa lama ruang yang dipinjam dapat digunakan?',
            'answer' => 'Untuk slot yang dilepas, waktu penggunaan mengikuti jam mulai dan selesai slot asal. Untuk ruang kosong, PJ dapat memilih interval sendiri. Pengajuan dan persetujuan ditutup saat jam mulai tiba.',
        ],
        [
            'question' => 'Apakah ruang tanpa jadwal dapat diajukan?',
            'answer' => 'Ya. PJ dapat memilih ruang kosong, tanggal dan interval waktu mendatang yang tidak bertabrakan dengan jadwal atau peminjaman disetujui. Persetujuan Admin tetap diperlukan.',
        ],
    ];
@endphp
<main class="wadah">
       @include('frontend.components.breadcrumb', ['links' => [['label' => 'Beranda', 'url' => 'index.html']], 'current' => 'FAQ'])

       <h1 class="page-title">Pusat Pertanyaan / Kendala Peminjaman Ruang</h1>
       <p class="page-description">Jika pertanyaan Anda belum terjawab, hubungi Admin.</p>

       <section class="faq-list" aria-label="Daftar pertanyaan yang sering diajukan" data-faq-accordion>
           @foreach ($faqItems as $index => $item)
               <details class="faq-card" id="faq-item-{{ $index + 1 }}">
                   <summary class="faq-trigger">
                       <span class="faq-question">{{ $item['question'] }}</span>
                       <span class="faq-icon" aria-hidden="true"></span>
                   </summary>
                   <div class="faq-body">
                       <div class="faq-body-inner">
                           <p>{{ $item['answer'] }}</p>
                       </div>
                   </div>
               </details>
           @endforeach
       </section>
    </main>
@endsection
