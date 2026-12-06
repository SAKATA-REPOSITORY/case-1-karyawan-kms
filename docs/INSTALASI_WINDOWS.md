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
9. [Daftar Lengkap Kemungkinan Error & Troubleshooting (Windows + Laragon)](#9-daftar-lengkap-kemungkinan-error--troubleshooting-windows--laragon)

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

## 9. Daftar Lengkap Kemungkinan Error & Troubleshooting (Windows + Laragon)

### A. Error Git, PHP, Composer, NPM & Environment Windows

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `'php' / 'composer' is not recognized as an internal or external command` | Path binari PHP/Composer Laragon belum masuk ke Environment Variables Windows. | Jalankan perintah lewat **Laragon Terminal**, atau tambahkan `C:\laragon\bin\php\php-8.x` dan `C:\laragon\bin\composer` ke System PATH Windows. |
| PowerShell error `running scripts is disabled on this system` saat `npm` | Kebijakan eksekusi skrip PowerShell Windows masih `Restricted`. | Jalankan `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` di PowerShell, atau gunakan **Command Prompt / Laragon Terminal**. |
| `git clone` gagal (`SSL certificate problem` / `Could not resolve host`) | Koneksi internet terputus, proxy kantor memblokir, atau Git Windows usang. | Periksa koneksi internet, perbarui Git for Windows, atau cek konfigurasi proxy Git (`git config --global --unset http.proxy`). |
| `composer install` gagal: `requires php ^8.2` atau ekstensi `mbstring`/`fileinfo`/`pdo_mysql` hilang | Versi PHP aktif di Laragon di bawah 8.2 atau ekstensi belum dicentang. | Di Laragon: klik kanan -> **PHP** -> pilih versi **8.2+**, lalu aktifkan ekstensi `pdo_mysql`, `mbstring`, `fileinfo`, dan `openssl` di **PHP -> Extensions**. |
| `composer install` gagal: `Allowed memory size of ... bytes exhausted` | Batas memori PHP CLI terlalu kecil saat mengunduh paket Composer. | Jalankan `php -d memory_limit=-1 C:\laragon\bin\composer\composer.phar install` atau naikkan `memory_limit = 512M` di `php.ini`. |
| `npm install` gagal (`ERESOLVE` / network timeout / `EPERM`) | Cache NPM rusak, file terkunci antivirus/editor, atau jaringan tidak stabil. | Tutup editor sebentar, jalankan `npm cache clean --force`, lalu ulangi `npm install`. |
| `No application encryption key has been specified` (`MissingAppKeyException`) | File `.env` baru disalin dari `.env.example` dan `APP_KEY` masih kosong. | Jalankan `php artisan key:generate`, lalu jalankan `php artisan config:clear`. |
| `could not find driver` (`PDOException`) | Ekstensi `pdo_mysql` belum aktif pada PHP CLI atau Apache/Nginx Laragon. | Aktifkan `extension=pdo_mysql` di `php.ini` melalui menu Laragon -> **PHP -> php.ini**, lalu restart Laragon. |

### B. Error Database MySQL & Migrasi Laravel

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `SQLSTATE[HY000] [2002] No connection could be made because the target machine actively refused it` | Layanan **MySQL** di Laragon belum dinyalakan atau port bukan `3306`. | Buka Laragon, klik **Start All**, dan pastikan MySQL berjalan di port `3306` serta `.env` berisi `DB_HOST=127.0.0.1`. |
| MySQL Laragon gagal Start (bentrok port `3306`) | Layanan MySQL lain (XAMPP atau MySQL Service Windows) sedang memakai port `3306`. | Buka `services.msc`, hentikan service `MySQL` lain, lalu klik **Start All** ulang di Laragon. |
| `mysql` CLI gagal terhubung saat memakai `localhost` | Klien MySQL Windows mencoba soket/IPv6 yang berbeda dari port Laragon. | Selalu gunakan `127.0.0.1`: `mysql -h 127.0.0.1 -P 3306 -u root` dan `DB_HOST=127.0.0.1` di `.env`. |
| `SQLSTATE[HY000] [1049] Unknown database 'simpeg_kms'` | Database `simpeg_kms` belum dibuat di MySQL Laragon. | Buat database lewat HeidiSQL atau jalankan `mysql -h 127.0.0.1 -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS simpeg_kms;"`. |
| `SQLSTATE[HY000] [1045] Access denied for user 'root'@'127.0.0.1'` | Password MySQL pada Laragon Anda tidak kosong, sementara `.env` masih `DB_PASSWORD=`. | Isi `DB_USERNAME` dan `DB_PASSWORD` di `.env` sesuai kredensial MySQL Laragon Anda, lalu jalankan `php artisan config:clear`. |
| `SQLSTATE[42S02]: Base table or view not found` | Tabel belum dimigrasi atau `.env` masih memakai `DB_CONNECTION=sqlite`. | Pastikan `.env` memakai `DB_CONNECTION=mysql` dan `DB_DATABASE=simpeg_kms`, lalu jalankan `php artisan migrate:fresh --seed`. |
| `SQLSTATE[23000]: Integrity constraint violation` saat hapus/simpan | Ada data duplikat (`nip`/`email`/`code` unik) atau mencoba menghapus unit yang masih punya pegawai. | Gunakan NIP/email/kode unit unik, atau pindahkan pegawai sebelum menghapus unit. |

### C. Error Vite, Inertia.js, Ziggy, Session & Storage

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `Vite manifest not found at: public/build/manifest.json` (`ViteException`) | `npm run build` belum pernah dijalankan dan dev server `npm run dev` tidak aktif. | Jalankan `npm run build` di folder proyek (atau nyalakan `npm run dev` saat pengembangan). |
| Halaman blank putih atau gagal memuat CSS/JS setelah menutup `npm run dev` | File `public/hot` tertinggal sehingga Laravel tetap mengarahkan browser ke `localhost:5173`. | Hapus file `public\hot` lalu jalankan `npm run build` dan refresh browser (`Ctrl + Shift + R`). |
| `419 Page Expired` (`TokenMismatchException`) saat mengirim formulir | Token CSRF sesi browser kedaluwarsa atau `SESSION_DRIVER=database` belum siap. | Pastikan `SESSION_DRIVER=file` di `.env`, jalankan `php artisan optimize:clear`, lalu refresh halaman. |
| `Ziggy error: route '...' is not in the route list` | Cache rute Laravel usang atau rute belum dimuat ulang oleh browser. | Jalankan `php artisan route:clear` lalu muat ulang browser. |
| `The stream or file "storage/logs/laravel.log" could not be opened` | Folder `storage/` belum memiliki izin tulis atau file log terkunci. | Periksa hak akses folder `storage` dan `bootstrap/cache` agar bisa ditulis. |
| File dokumen yang diunggah gagal diunduh (`404 Not Found`) | Tautan `public\storage` belum dibuat atau butuh izin symlink Windows. | Jalankan `php artisan storage:link` (bila gagal di Windows lama, jalankan PowerShell **Run as Administrator**). |

### D. Error per Modul Aplikasi (Dashboard, Pegawai, Dokumen, Evaluasi, Unit)

| Modul | Gejala Error / Masalah | Penyebab & Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| **Dashboard (`/dashboard`)** | Grafik Recharts tidak muncul / tinggi `0`, KPI `0%`, atau filter status kosong | Pastikan `npm run build` terbaru sudah jalan, `php artisan migrate:fresh --seed` sudah dieksekusi, dan klik `"Tampilkan Semua Pegawai"` jika filter status kosong. |
| **Data Pegawai (`/employees`)** | `400 InvalidFilterQuery` / `InvalidSortQuery` dari Spatie Query Builder | Gunakan hanya filter resmi (`search`, `unit_id`, `education_grade`, `functional_position`, `status`, `retirement`) dan sort resmi (`name`, `nip`, `education_grade`, `birth_date`, `status`), atau klik **Reset Filter**. |
| **Form Pegawai (`/employees/create`, `/edit`)** | Error validasi NIP/email duplikat, tanggal lahir, atau `Data truncated` | Gunakan NIP 18 digit dan email unik, isi tanggal lahir sebelum hari ini, dan pilih jenjang/jabatan/status langsung dari dropdown. |
| **Repositori Dokumen (`/employees/{id}`)** | `"Berkas harus berformat PDF, JPG, JPEG, atau PNG"` atau `"Ukuran berkas maksimal 5 MB"` / error `413` | Gunakan file PDF/JPG/PNG di bawah 5 MB dan pastikan `upload_max_filesize` & `post_max_size` di `php.ini` >= `10M`. |
| **Evaluasi (`/employees/{id}`)** | Gagal simpan evaluasi atau skor ditolak | Pastikan keempat skor (`target_achievement`, `workload_score`, `performance_score`, `competency_score`) bernilai `0` sampai `100` dan `period` serta `competency_summary` terisi. |
| **Unit & Kapasitas (`/units`)** | Error merah `"Unit ... tidak dapat dihapus karena masih memiliki pegawai terdaftar"` | Proteksi relasi `restrictOnDelete()`. Pindahkan semua pegawai di unit tersebut ke unit lain lewat menu **Data Pegawai -> Edit**, lalu ulangi hapus unit. |
| **Reset Data Demo** | Data uji coba sudah berantakan saat simulasi | Jalankan `php artisan migrate:fresh --seed` untuk mengembalikan 5 unit, 25 pegawai, 84 dokumen, dan 35 evaluasi awal. |
