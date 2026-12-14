<?php

use Illuminate\Support\Facades\Route;
use App\Http\Middleware\CheckPasswordSession;

Route::view('/', 'frontend.index');

foreach ([
    'index' => 'index',
    'forgotPassword' => 'forgot-password',
    'resetPassword' => 'reset-password',
    'loginPJ' => 'login-pj',
    'loginAdmin' => 'login-admin',
    'daftarAkun' => 'daftar-akun',
    'cariRuang&Lab' => 'cari-ruang',
    'detailRuang' => 'detail-ruang',
    'FAQ' => 'faq',
    'layananAkademik' => 'layanan-akademik',
    'layananFasilitas' => 'layanan-fasilitas',
    'layananKampus' => 'layanan-kampus',
    'layananPeminjaman' => 'layanan-peminjaman',
    'jadwalRuangan' => 'jadwal-ruangan',
] as $page => $view) {
    Route::view('/'.$page.'.html', 'frontend.'.$view);
}

foreach (['dashboardPJ' => ['dashboard-pj', 'PJ'], 'dashboardAdmin' => ['dashboard-admin', 'ADMIN']] as $page => [$view, $role]) {
    Route::get('/'.$page.'.html', function () use ($view) {
        return response()->view('frontend.'.$view, [], 200, [
            'Cache-Control' => 'no-store',
        ]);
    })->middleware(['auth:web', CheckPasswordSession::class, 'role:'.$role]);
}

Route::redirect('/daftar.html', '/jadwalRuangan.html');
Route::redirect('/dasborPJ.html', '/dashboardPJ.html');
Route::redirect('/rincianKelas.html', '/cariRuang&Lab.html');
