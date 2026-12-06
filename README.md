# case-1-karyawan-kms

Aplikasi web **SIMPEG KMS (Sistem Informasi Kepegawaian & Executive Monitoring Dashboard MVP v1)** berbasis **Laravel 13 + Inertia.js (React) + Tailwind CSS + MySQL**.

## Ringkasan Fitur
- **Dashboard Eksekutif (`/dashboard`):** 4 kartu KPI, 4 grafik `recharts` (keseimbangan kapasitas unit vs ideal, proyeksi pensiun 5 tahun ke depan, komposisi jenjang pendidikan, dan sebaran jabatan fungsional), serta tabel pemantauan SDM dengan filter status dan pagination.
- **Direktori Pegawai (`/employees`):** Pencarian nama/NIP/email, filter bertingkat (unit, pendidikan, jabatan, mendekati pensiun) via `spatie/laravel-query-builder`, CRUD pegawai, serta halaman detail 3 tab (Profil & Prediksi Pensiun otomatis, Repositori Dokumen statis dengan unggah berkas, dan Evaluasi Kinerja/Beban Kerja).
- **Unit & Kapasitas (`/units`):** Pengelolaan kapasitas ideal tiap fakultas/biro beserta deteksi status otomatis (`Normal`, `Kekurangan`, `Overload`) dan proteksi hapus unit yang masih berisi pegawai.

## Dokumentasi Lengkap & Panduan Instalasi
- **Dokumentasi Utama (Arsitektur, Flowchart, ERD, Kamus Data, Deploy):** [DOKUMENTASI_KMS.md](./DOKUMENTASI_KMS.md)
- **Panduan Instalasi Windows (Laragon + MySQL):** [docs/INSTALASI_WINDOWS.md](./docs/INSTALASI_WINDOWS.md)
- **Panduan Instalasi macOS Tahoe (Homebrew + DBngin):** [docs/INSTALASI_MACOS_TAHOE.md](./docs/INSTALASI_MACOS_TAHOE.md)

## Instalasi Cepat Lokal
```bash
git clone https://github.com/SAKATA-REPOSITORY/case-1-karyawan-kms.git
cd case-1-karyawan-kms
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan storage:link
php artisan migrate:fresh --seed
npm run build
php artisan serve
```
