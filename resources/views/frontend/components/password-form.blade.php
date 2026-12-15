@php($isReset = $mode === 'reset')

<main class="wadah">
    <div class="container">
        <div class="card-login">
            <form class="form-login" data-password-page="{{ $mode }}">
                <h1 class="title">{{ $isReset ? 'Atur ulang password' : 'Lupa password' }}</h1>
                @if ($isReset)
                    <div class="input-box">
                        <input type="password" class="input" id="new-password" name="password" required minlength="8" maxlength="72" autocomplete="new-password">
                        <label for="new-password">Password baru</label>
                    </div>
                    <div class="input-box">
                        <input type="password" class="input" id="confirm-password" name="password_confirmation" required minlength="8" maxlength="72" autocomplete="new-password">
                        <label for="confirm-password">Konfirmasi password</label>
                    </div>
                @else
                    <div class="input-box">
                        <input type="email" class="input" id="email" name="email" required maxlength="255" autocomplete="email">
                        <label for="email">Email terdaftar</label>
                    </div>
                @endif
                <p role="alert" class="master-error"></p>
                <p data-password-message role="status"></p>
                <button type="submit" class="btn-submit">{{ $isReset ? 'Simpan password' : 'Kirim tautan reset' }}</button>
                <p><a href="/loginPJ.html">Login PJ</a> &middot; <a href="/loginAdmin.html">Login Admin</a></p>
            </form>
        </div>
    </div>
</main>
