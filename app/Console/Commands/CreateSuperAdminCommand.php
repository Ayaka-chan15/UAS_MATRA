<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Support\Audit;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class CreateSuperAdminCommand extends Command
{
    protected $signature = 'matra:create-super-admin';

    protected $description = 'Membuat akun Super Admin MATRA secara interaktif melalui konsol';

    public function handle(): int
    {
        if (! $this->laravel->runningInConsole()) {
            $this->error('Perintah ini hanya boleh dijalankan melalui konsol.');

            return self::FAILURE;
        }

        $this->info('Pembuatan akun Super Admin MATRA (interaktif konsol).');

        $name = trim((string) $this->ask('Nama lengkap Super Admin'));
        $email = strtolower(trim((string) $this->ask('Email Super Admin')));
        $phoneInput = trim((string) $this->ask('Nomor telepon (opsional, tekan Enter untuk melewati)', ''));
        $phone = $phoneInput === '' ? null : $phoneInput;
        $password = (string) $this->secret('Password (minimal 8 karakter, maksimal 72 karakter)');
        $passwordConfirmation = (string) $this->secret('Konfirmasi password');

        $validator = Validator::make([
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
            'password' => $password,
            'password_confirmation' => $passwordConfirmation,
        ], [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'phone' => ['nullable', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'max:72', 'regex:/\A[^\x00]{1,72}\z/', 'confirmed'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah terdaftar pada sistem.',
            'password.required' => 'Password wajib diisi.',
            'password.min' => 'Password minimal 8 karakter.',
            'password.max' => 'Password maksimal 72 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $user = DB::transaction(function () use ($name, $email, $phone, $password): User {
            $created = User::create([
                'name' => $name,
                'email' => $email,
                'phone' => $phone,
                'role' => User::ROLE_SUPER_ADMIN,
                'password' => $password,
            ]);

            Audit::record('CREATE', 'User', $created->id, null, [
                'name' => $created->name,
                'role' => $created->role,
            ]);

            return $created;
        });

        $this->info('Akun Super Admin berhasil dibuat.');
        $this->line('ID    : '.$user->id);
        $this->line('Nama  : '.$user->name);
        $this->line('Email : '.$user->email);
        $this->line('Peran : '.$user->role);

        return self::SUCCESS;
    }
}
