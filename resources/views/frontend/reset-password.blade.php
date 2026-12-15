<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="referrer" content="no-referrer"><title>MATRA - Atur ulang password</title>
    @include('partials.favicon')
<link rel="stylesheet" href="{{ asset('assets/css/style.css') }}">
<script src="{{ asset('assets/js/auth.js') }}" defer></script>
<script src="{{ asset('assets/js/ui.js') }}" defer></script>
<script src="{{ asset('assets/js/password.js') }}" defer></script>
<script src="{{ asset('assets/js/index.js') }}" defer></script></head>
<body class="auth-page"><main class="wadah"><div class="container"><div class="card-login"><form class="form-login" data-password-page="reset"><h1 class="title">Atur ulang password</h1><div class="input-box"><input type="password" class="input" id="new-password" name="password" required minlength="8" maxlength="72" autocomplete="new-password"><label for="new-password">Password baru</label></div><div class="input-box"><input type="password" class="input" id="confirm-password" name="password_confirmation" required minlength="8" maxlength="72" autocomplete="new-password"><label for="confirm-password">Konfirmasi password</label></div><p role="alert" class="master-error"></p><p data-password-message role="status"></p><button type="submit" class="btn-submit">Simpan password</button><p><a href="/loginPJ.html">Login PJ</a> · <a href="/loginAdmin.html">Login Admin</a></p></form></div></div></main></body></html>