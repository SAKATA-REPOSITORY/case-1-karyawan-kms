# Panduan Instalasi SIMPEG KMS di Windows (Laragon + MySQL)

Panduan ini menjelaskan langkah demi langkah pemasangan **SIMPEG KMS (MVP v1)** di komputer Windows dari nol hingga aplikasi berjalan di browser lokal menggunakan **Laragon**.

---

## Daftar Isi
1. [Prasyarat & Alat yang Dibutuhkan](#1-prasyarat--alat-yang-dibutuhkan)
2. [Menyalakan MySQL & Membuat Database di Laragon](#2-menyalakan-mysql--membuat-database-di-laragon)
3. [Clone Repositori GitHub](#3-clone-repositori-github)
4. [Instalasi Dependensi Proyek](#4-instalasi-dependensi-proyek)
5. [Konfigurasi File `.env`](#5-konfigurasi-file-env)
6. [Migrasi Database, Seeder & Build Frontend](#6-migrasi-database-seeder--build-frontend)
7. [Menjalankan Aplikasi di Browser](#7-menjalankan-aplikasi-di-browser)
8. [Perintah Harian & Pengujian Otomatis](#8-perintah-harian--pengujian-otomatis)
9. [Troubleshooting Khusus Windows & Laragon](#9-troubleshooting-khusus-windows--laragon)

---

## 1. Prasyarat & Alat yang Dibutuhkan

Pastikan alat berikut sudah terpasang di Windows:

1. **Laragon (Full Edition):** Sudah menyertakan Apache/Nginx, PHP, MySQL 8, Composer, dan HeidiSQL. Unduh dari situs resmi Laragon lalu pasang di `C:\laragon`.
2. **Git for Windows:** Untuk meng-clone proyek dari GitHub (`git-scm.com`).
3. **Node.js (versi LTS 20+):** Sudah menyertakan `npm` untuk membangun tampilan React dan Tailwind CSS (`nodejs.org`).
4. **PHP 8.2+ & Composer:** Jika Laragon sudah berjalan dan masuk ke `PATH` (atau lewat **Laragon Terminal**), `php` dan `composer` otomatis tersedia.

Buka **PowerShell** atau **Terminal Laragon**, lalu pastikan seluruh alat terbaca dengan menjalankan:
```powershell
git --version
php -v
composer --version
node -v
npm -v
```
Pastikan versi PHP minimal **8.2** ke atas dan ekstensi `pdo_mysql`, `mbstring`, `fileinfo`, dan `openssl` aktif (bawaan Laragon sudah aktif).

---

## 2. Menyalakan MySQL & Membuat Database di Laragon

1. Buka aplikasi **Laragon**.
2. Klik tombol **Start All** dan tunggu sampai layanan **MySQL** menyala (port default `3306`).
3. Buat database baru bernama **`simpeg_kms`** dengan salah satu cara berikut:
   - **Cara A (Lewat PowerShell / Terminal Laragon):**
     ```powershell
     mysql -h 127.0.0.1 -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS simpeg_kms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
     ```
   - **Cara B (Lewat HeidiSQL di Laragon):**
     1. Klik tombol **Database** pada jendela Laragon untuk membuka HeidiSQL.
     2. Buka sesi koneksi Laragon (Host `127.0.0.1`, User `root`, Password kosong, Port `3306`).
     3. Klik kanan pada nama koneksi di panel kiri -> **Create new** -> **Database**.
     4. Isi nama **`simpeg_kms`** dan Collation `utf8mb4_unicode_ci`, lalu klik **OK**.

---

## 3. Clone Repositori GitHub

Buka **PowerShell** atau **Terminal Laragon**, pindah ke folder `C:\laragon\www`, lalu clone repositori proyek:

```powershell
cd C:\laragon\www
git clone https://github.com/SAKATA-REPOSITORY/case-1-karyawan-kms.git
cd case-1-karyawan-kms
```

---

## 4. Instalasi Dependensi Proyek

Di dalam folder `C:\laragon\www\case-1-karyawan-kms`, pasang seluruh pustaka PHP dan JavaScript:

```powershell
composer install
npm install
```

Tunggu hingga kedua proses selesai tanpa pesan error.

---

## 5. Konfigurasi File `.env`

File `.env` tidak ikut tersimpan di GitHub demi menjaga keamanan kredensial. Salin file templat `.env.example` menjadi `.env`:

```powershell
Copy-Item .env.example .env
```

Buka file `.env` menggunakan VS Code (`code .env`) atau Notepad, lalu pastikan konfigurasi database MySQL sudah sesuai:

```env
APP_NAME="SIMPEG KMS"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000
APP_LOCALE=id

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=simpeg_kms
DB_USERNAME=root
DB_PASSWORD=

SESSION_DRIVER=file
```

*(Catatan: Jika memakai password MySQL selain kosong pada Laragon Anda, isi pada bagian `DB_PASSWORD=`.)*

---

## 6. Migrasi Database, Seeder & Build Frontend

Jalankan rangkaian perintah berikut secara berurutan:

```powershell
php artisan key:generate
php artisan storage:link
php artisan migrate:fresh --seed
npm run build
```

Penjelasan singkat tiap perintah:
- `key:generate`: Membuat kunci enkripsi aplikasi pada `.env`.
- `storage:link`: Menautkan folder `public/storage` ke `storage/app/public` agar file dokumen pegawai yang diunggah dapat diunduh.
- `migrate:fresh --seed`: Membuat 4 tabel utama (`units`, `employees`, `employee_documents`, `employee_evaluations`) dan mengisinya dengan data contoh realistis (5 unit, 25 pegawai, 84 arsip dokumen, 35 evaluasi).
- `npm run build`: Mengompilasi kode React, Inertia, Recharts, dan Tailwind CSS menjadi aset siap pakai di `public/build`.

---

## 7. Menjalankan Aplikasi di Browser

Anda dapat memilih salah satu dari dua cara berikut:

### Cara A: Menggunakan Server Bawaan Laravel (Direkomendasikan untuk Demo Cepat)
```powershell
php artisan serve
```
Buka browser dan akses **`http://127.0.0.1:8000`**.

### Cara B: Menggunakan Virtual Host Otomatis Laragon
1. Pastikan fitur **Auto Virtual Hosts** aktif di pengaturan Laragon (klik kanan -> **Preferences** -> **General**).
2. Klik **Reload** atau **Stop** lalu **Start All** di Laragon.
3. Buka browser dan akses **`http://case-1-karyawan-kms.test`**.

---

## 8. Perintah Harian & Pengujian Otomatis

- **Mode pengembangan (*hot reload* React & Tailwind):**
  Buka dua jendela PowerShell di folder proyek:
  - Terminal 1: `php artisan serve`
  - Terminal 2: `npm run dev`
- **Menjalankan seluruh pengujian otomatis (PHPUnit):**
  ```powershell
  php artisan test
  ```

---

## 9. Troubleshooting Khusus Windows & Laragon

| Gejala | Penyebab Umum | Solusi |
| :--- | :--- | :--- |
| `mysql` gagal terhubung saat memakai `localhost` | Klien MySQL di Windows mencoba port/soket default yang berbeda dari MySQL Laragon. | Selalu gunakan `127.0.0.1` (`mysql -h 127.0.0.1 -P 3306 -u root` dan `DB_HOST=127.0.0.1` di `.env`). |
| MySQL Laragon gagal Start (bentrok port `3306`) | Layanan MySQL lain (XAMPP / MySQL Service Windows) sedang memakai port `3306`. | Hentikan service MySQL lain di `services.msc`, lalu klik **Start All** ulang di Laragon. |
| PowerShell menolak menjalankan `npm` atau skrip (`running scripts is disabled`) | Kebijakan eksekusi skrip PowerShell Windows masih `Restricted`. | Jalankan `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` di PowerShell, atau gunakan **Command Prompt / Laragon Terminal**. |
| `php` atau `composer` tidak dikenali di PowerShell | Path binari PHP/Composer Laragon belum masuk ke Environment Variables Windows. | Buka lewat **Laragon Terminal**, atau tambahkan path `C:\laragon\bin\php\php-8.x` dan `C:\laragon\bin\composer` ke System PATH Windows. |
| File dokumen yang diunggah gagal diunduh (`404`) | Tautan `public\storage` belum dibuat atau butuh izin symlink. | Jalankan `php artisan storage:link` di **Laragon Terminal** / PowerShell (jika gagal izin symlink di Windows lama, jalankan PowerShell sebagai Administrator). |
| Halaman berubah atau blank putih setelah update kode JS | Hasil `npm run build` masih versi lama atau server `npm run dev` berhenti. | Jalankan `npm run build` lalu hard-refresh browser (`Ctrl + Shift + R`). |
| Ingin mereset seluruh data demo ke kondisi awal | Data uji coba sudah berubah saat simulasi CRUD. | Jalankan `php artisan migrate:fresh --seed`. |

*(Untuk daftar error spesifik tiap modul aplikasi seperti Dashboard, Pegawai, Upload Dokumen, Evaluasi, dan Unit, lihat [DOKUMENTASI_KMS.md](../DOKUMENTASI_KMS.md).)*
