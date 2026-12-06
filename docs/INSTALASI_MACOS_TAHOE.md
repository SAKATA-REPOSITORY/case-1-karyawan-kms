# Panduan Instalasi SIMPEG KMS di macOS Tahoe (Homebrew + DBngin)

Panduan ini disusun lengkap dari nol khusus untuk **macOS Tahoe** (mendukung Mac Apple Silicon M1/M2/M3/M4 maupun Mac Intel) menggunakan **Homebrew** untuk memasang seluruh alat pengembangan dan **DBngin** untuk menjalankan server database **MySQL** lokal.

---

## Daftar Isi
1. [Langkah 1: Pasang Xcode Command Line Tools](#langkah-1-pasang-xcode-command-line-tools)
2. [Langkah 2: Pasang Homebrew & Konfigurasi Shell Zsh](#langkah-2-pasang-homebrew--konfigurasi-shell-zsh)
3. [Langkah 3: Pasang Git, PHP, Composer, Node.js & DBngin lewat Homebrew](#langkah-3-pasang-git-php-composer-nodejs--dbngin-lewat-homebrew)
4. [Langkah 4: Setup MySQL & Buat Database `simpeg_kms` di DBngin](#langkah-4-setup-mysql--buat-database-simpeg_kms-di-dbngin)
5. [Langkah 5: Clone Repositori GitHub ke Lokal](#langkah-5-clone-repositori-github-ke-lokal)
6. [Langkah 6: Pasang Dependensi Backend & Frontend](#langkah-6-pasang-dependensi-backend--frontend)
7. [Langkah 7: Konfigurasi File `.env` untuk DBngin](#langkah-7-konfigurasi-file-env-untuk-dbngin)
8. [Langkah 8: Generate Key, Storage Link, Migrasi, Seeder & Build](#langkah-8-generate-key-storage-link-migrasi-seeder--build)
9. [Langkah 9: Menjalankan Aplikasi & Pengujian Otomatis](#langkah-9-menjalankan-aplikasi--pengujian-otomatis)
10. [Daftar Lengkap Kemungkinan Error & Troubleshooting (macOS Tahoe + Homebrew + DBngin)](#10-daftar-lengkap-kemungkinan-error--troubleshooting-macos-tahoe--homebrew--dbngin)

---

## Langkah 1: Pasang Xcode Command Line Tools

Buka aplikasi **Terminal** di macOS (`Cmd + Space`, ketik `Terminal`, tekan `Enter`), lalu pasang alat kompilasi dasar macOS yang dibutuhkan oleh Homebrew dan Git:

```bash
xcode-select --install
```

Klik **Install** jika muncul jendela persetujuan macOS, dan tunggu hingga instalasi selesai. *(Jika muncul pesan bahwa alat sudah terpasang, lanjutkan langsung ke Langkah 2.)*

---

## Langkah 2: Pasang Homebrew & Konfigurasi Shell Zsh

1. Jalankan skrip instalasi resmi Homebrew di Terminal:
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```
   Masukkan kata sandi login Mac Anda jika diminta (saat mengetik password di Terminal, karakter memang tidak tampil di layar; cukup ketik lalu tekan `Enter`).

2. Tambahkan Homebrew ke profil shell `~/.zshrc` agar perintah `brew` selalu dikenali setiap kali Terminal dibuka:
   - **Untuk Mac Apple Silicon (M1, M2, M3, M4):**
     ```bash
     echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zshrc
     eval "$(/opt/homebrew/bin/brew shellenv)"
     ```
   - **Untuk Mac Intel:**
     ```bash
     echo 'eval "$(/usr/local/bin/brew shellenv)"' >> ~/.zshrc
     eval "$(/usr/local/bin/brew shellenv)"
     ```

3. Cek apakah Homebrew sudah aktif:
   ```bash
   brew --version
   ```

---

## Langkah 3: Pasang Git, PHP, Composer, Node.js & DBngin lewat Homebrew

Pasang masing-masing alat pengembangan secara berurutan melalui Homebrew:

```bash
# 1. Version control (untuk clone repository)
brew install git

# 2. PHP runtime (termasuk ekstensi pdo_mysql, mbstring, fileinfo, openssl)
brew install php

# 3. Dependency manager PHP
brew install composer

# 4. JavaScript runtime & NPM (untuk build React, Inertia, Tailwind, Vite)
brew install node

# 5. DBngin (manajer server database MySQL lokal untuk macOS)
brew install --cask dbngin
```

*(Opsional)* Jika Anda ingin antarmuka grafis untuk melihat isi tabel MySQL di macOS, Anda juga dapat memasang **TablePlus**:
```bash
brew install --cask tableplus
```

Setelah seluruh instalasi selesai, verifikasi versi setiap alat:
```bash
git --version
php -v
composer --version
node -v
npm -v
```
Pastikan PHP yang terpasang minimal **PHP 8.2** atau lebih baru.

---

## Langkah 4: Setup MySQL & Buat Database `simpeg_kms` di DBngin

1. Buka aplikasi **DBngin** (`Cmd + Space`, ketik `DBngin`, tekan `Enter`).
   - Jika macOS Tahoe memunculkan peringatan keamanan saat pertama dibuka, klik **Open** (atau buka **System Settings -> Privacy & Security -> Open Anyway**).
2. Di dalam jendela DBngin, klik tombol **`+`** (Create a new server):
   - **Service:** pilih **MySQL** (disarankan versi **8.0** atau **8.4**).
   - **Name:** ketik `simpeg-mysql`.
   - **Port:** biarkan **`3306`**.
   - Klik **Create**.
3. Klik tombol **Start** di samping `simpeg-mysql` hingga indikator status berubah menjadi **hijau**.
4. Buat database **`simpeg_kms`**:
   - Klik ikon terminal **`>_`** pada baris `simpeg-mysql` di jendela DBngin. Terminal akan terbuka dengan path binary `mysql` siap pakai.
   - Jalankan perintah SQL berikut untuk membuat database:
     ```bash
     mysql -h 127.0.0.1 -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS simpeg_kms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
     ```
   - Pastikan database berhasil dibuat dengan memeriksa daftar database:
     ```bash
     mysql -h 127.0.0.1 -P 3306 -u root -e "SHOW DATABASES;"
     ```
   - *(Catatan: Pengaturan bawaan MySQL pada DBngin menggunakan username **`root`** dengan **password kosong**.)*

---

## Langkah 5: Clone Repositori GitHub ke Lokal

Buka Terminal, buat folder kerja (misalnya `~/Projects`), lalu clone repositori resmi proyek ini:

```bash
mkdir -p ~/Projects
cd ~/Projects
git clone https://github.com/SAKATA-REPOSITORY/case-1-karyawan-kms.git
cd case-1-karyawan-kms
```

---

## Langkah 6: Pasang Dependensi Backend & Frontend

Masih di dalam direktori `~/Projects/case-1-karyawan-kms`, pasang seluruh library Laravel dan React:

```bash
composer install
npm install
```

---

## Langkah 7: Konfigurasi File `.env` untuk DBngin

Karena `.env` tidak ikut di-push ke GitHub demi menjaga kerahasiaan konfigurasi, buat file `.env` lokal dari templat `.env.example`:

```bash
cp .env.example .env
```

Buka `.env` (menggunakan `nano .env` atau VS Code `code .env`) dan pastikan blok konfigurasi database dan aplikasi berisi pengaturan berikut:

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

> **Catatan Penting macOS + DBngin:** Wajib menggunakan `DB_HOST=127.0.0.1`, bukan `localhost`. Di macOS, nilai `localhost` membuat PHP mencari file Unix socket MySQL default (`/tmp/mysql.sock`), sedangkan DBngin melayani koneksi melalui TCP port `127.0.0.1:3306`.

---

## Langkah 8: Generate Key, Storage Link, Migrasi, Seeder & Build

Jalankan perintah berikut secara berurutan di dalam folder proyek:

```bash
php artisan key:generate
php artisan storage:link
php artisan migrate:fresh --seed
npm run build
```

Penjelasan fungsi tiap perintah:
- `key:generate`: Mengisi `APP_KEY` acak di file `.env`.
- `storage:link`: Menghubungkan folder `public/storage` ke `storage/app/public` untuk berkas dokumen pegawai yang diunggah.
- `migrate:fresh --seed`: Membuat 4 tabel utama di database `simpeg_kms` (`units`, `employees`, `employee_documents`, `employee_evaluations`) dan mengisinya dengan data awal realistis (5 unit kerja, 25 pegawai, 84 arsip dokumen, 35 evaluasi).
- `npm run build`: Mengompilasi tampilan React, Inertia, Recharts, dan Tailwind CSS ke `public/build`.

---

## Langkah 9: Menjalankan Aplikasi & Pengujian Otomatis

1. **Jalankan server lokal Laravel:**
   ```bash
   php artisan serve
   ```
   Buka Safari atau Chrome lalu kunjungi **`http://127.0.0.1:8000`**.

2. **Mode pengembangan (*hot reload* saat mengubah file React/CSS):**
   Buka dua tab Terminal di folder proyek `~/Projects/case-1-karyawan-kms`:
   - Tab 1: `php artisan serve`
   - Tab 2: `npm run dev`

3. **Menjalankan seluruh pengujian otomatis (PHPUnit):**
   ```bash
   php artisan test
   ```

---

## 10. Daftar Lengkap Kemungkinan Error & Troubleshooting (macOS Tahoe + Homebrew + DBngin)

### A. Error Homebrew, Terminal Zsh, Git, PHP, Composer & NPM

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `zsh: command not found: brew` setelah instalasi Homebrew | Path Homebrew belum tersimpan di `~/.zshrc` atau Terminal belum dibuka ulang. | Jalankan `echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zshrc` (Apple Silicon) atau `/usr/local/bin/brew` (Intel), lalu buka tab Terminal baru. |
| `xcode-select: error: no developer tools were found` | Xcode Command Line Tools belum terpasang atau perlu reset setelah update macOS Tahoe. | Jalankan `xcode-select --install` dan tunggu hingga selesai. |
| DBngin tidak bisa dibuka karena peringatan keamanan macOS Tahoe | Gatekeeper memblokir aplikasi unduhan pertama kali. | Buka **System Settings -> Privacy & Security**, gulir ke bawah lalu klik **Open Anyway** di samping keterangan DBngin. |
| `command not found: mysql` di Terminal biasa | Binary MySQL milik DBngin berada di dalam paket DBngin, bukan di `/opt/homebrew/bin`. | Gunakan tombol ikon terminal **`>_`** langsung dari jendela DBngin untuk membuka sesi MySQL CLI. |
| `composer install` gagal: `requires php ^8.2` atau memory limit habis | Sistem masih memakai PHP lama atau `memory_limit` terlalu kecil. | Jalankan `brew upgrade php`, cek `php -v` (>= 8.2), dan ulangi `php -d memory_limit=-1 $(which composer) install`. |
| `npm install` gagal (`EACCES` / `ERESOLVE` / timeout) | Cache NPM rusak atau folder global pernah dibuat dengan `sudo`. | Jangan gunakan `sudo npm`; jalankan `npm cache clean --force` lalu ulangi `npm install`. |
| `No application encryption key has been specified` (`MissingAppKeyException`) | File `.env` baru disalin dari `.env.example` dan `APP_KEY` masih kosong. | Jalankan `php artisan key:generate`, lalu jalankan `php artisan config:clear`. |
| `could not find driver` (`PDOException`) | Ekstensi `pdo_mysql` tidak aktif pada PHP yang sedang dipakai. | Pastikan memakai PHP dari Homebrew (`which php` harus mengarah ke `/opt/homebrew/bin/php`), bukan binary lama. |

### B. Error Database MySQL & Migrasi Laravel (DBngin)

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `SQLSTATE[HY000] [2002] No such file or directory` saat migrasi | Di `.env` tertulis `DB_HOST=localhost` sehingga PHP mencari Unix socket `/tmp/mysql.sock` yang tidak dipakai DBngin. | Ubah menjadi `DB_HOST=127.0.0.1` dan `DB_PORT=3306` di `.env`, lalu jalankan ulang `php artisan migrate:fresh --seed`. |
| `SQLSTATE[HY000] [2002] Connection refused` | Layanan MySQL di aplikasi **DBngin** belum dijalankan (masih berhenti). | Buka DBngin lalu klik tombol **Start** di samping server `simpeg-mysql` hingga indikator hijau. |
| Layanan MySQL di DBngin gagal Start atau indikator tetap merah | Port `3306` sudah dipakai MySQL lain (misalnya `mysql` dari `brew services` atau MAMP). | Jalankan `brew services stop mysql` di Terminal (atau ubah port server DBngin ke `3307` dan samakan `DB_PORT=3307` di `.env`). |
| `SQLSTATE[HY000] [1049] Unknown database 'simpeg_kms'` | Database `simpeg_kms` belum dibuat di DBngin. | Klik tombol **`>_`** di DBngin lalu jalankan `mysql -h 127.0.0.1 -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS simpeg_kms;"`. |
| `SQLSTATE[HY000] [1045] Access denied for user 'root'@'127.0.0.1'` | Password user `root` pada server DBngin Anda diubah dari bawaan kosong. | Sesuaikan `DB_USERNAME` dan `DB_PASSWORD` di `.env`, lalu jalankan `php artisan config:clear`. |
| `SQLSTATE[42S02]: Base table or view not found` | Migrasi belum dijalankan atau `.env` masih memakai `DB_CONNECTION=sqlite`. | Pastikan `.env` memakai `DB_CONNECTION=mysql` dan `DB_DATABASE=simpeg_kms`, lalu jalankan `php artisan migrate:fresh --seed`. |
| `SQLSTATE[23000]: Integrity constraint violation` saat hapus/simpan | Ada data duplikat (`nip`/`email`/`code` unik) atau mencoba menghapus unit yang masih punya pegawai. | Gunakan NIP/email/kode unik, atau pindahkan pegawai sebelum menghapus unit. |

### C. Error Vite, Inertia.js, Ziggy, Session & Storage

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `Vite manifest not found at: public/build/manifest.json` (`ViteException`) | `npm run build` belum pernah dijalankan dan `npm run dev` sedang tidak jalan. | Jalankan `npm run build` (atau nyalakan `npm run dev` di tab Terminal terpisah saat pengembangan). |
| Halaman blank putih atau gagal memuat CSS/JS setelah menutup `npm run dev` | File `public/hot` tertinggal sehingga Laravel tetap mengarah ke `localhost:5173`. | Jalankan `rm -f public/hot && npm run build`, lalu refresh browser (`Cmd + Shift + R`). |
| `419 Page Expired` (`TokenMismatchException`) saat mengirim formulir | Sesi CSRF kedaluwarsa atau `SESSION_DRIVER=database` bermasalah. | Pastikan `SESSION_DRIVER=file` di `.env`, jalankan `php artisan optimize:clear`, lalu refresh halaman. |
| `Ziggy error: route '...' is not in the route list` | Cache rute Laravel usang atau rute baru belum terbaca browser. | Jalankan `php artisan route:clear` lalu muat ulang browser. |
| File dokumen yang diunggah gagal diunduh (`404`) atau gagal simpan (`Permission denied`) | Tautan simbolis `public/storage` belum dibuat atau hak akses folder `storage/` terkunci. | Jalankan `php artisan storage:link` dan pastikan izin tulis folder dengan `chmod -R 775 storage bootstrap/cache`. |

### D. Error per Modul Aplikasi (Dashboard, Pegawai, Dokumen, Evaluasi, Unit)

| Modul | Gejala Error / Masalah | Penyebab & Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| **Dashboard (`/dashboard`)** | Grafik Recharts tidak muncul / tinggi `0`, KPI `0%`, atau filter status kosong | Pastikan `npm run build` terbaru sudah jalan, `php artisan migrate:fresh --seed` sudah dieksekusi, dan klik `"Tampilkan Semua Pegawai"` jika filter status kosong. |
| **Data Pegawai (`/employees`)** | `400 InvalidFilterQuery` / `InvalidSortQuery` dari Spatie Query Builder | Gunakan hanya filter resmi (`search`, `unit_id`, `education_grade`, `functional_position`, `status`, `retirement`) dan sort resmi (`name`, `nip`, `education_grade`, `birth_date`, `status`), atau klik **Reset Filter**. |
| **Form Pegawai (`/employees/create`, `/edit`)** | Error validasi NIP/email duplikat, tanggal lahir, atau `Data truncated` | Gunakan NIP 18 digit dan email unik, isi tanggal lahir sebelum hari ini, dan pilih jenjang/jabatan/status langsung dari dropdown. |
| **Repositori Dokumen (`/employees/{id}`)** | `"Berkas harus berformat PDF, JPG, JPEG, atau PNG"` atau `"Ukuran berkas maksimal 5 MB"` / error `413` | Gunakan file PDF/JPG/PNG di bawah 5 MB dan pastikan `upload_max_filesize` & `post_max_size` di `php.ini` (`$(php --ini)`) >= `10M`. |
| **Evaluasi (`/employees/{id}`)** | Gagal simpan evaluasi atau skor ditolak | Pastikan keempat skor (`target_achievement`, `workload_score`, `performance_score`, `competency_score`) bernilai `0` sampai `100` dan `period` serta `competency_summary` terisi. |
| **Unit & Kapasitas (`/units`)** | Error merah `"Unit ... tidak dapat dihapus karena masih memiliki pegawai terdaftar"` | Proteksi relasi `restrictOnDelete()`. Pindahkan semua pegawai di unit tersebut ke unit lain lewat menu **Data Pegawai -> Edit**, lalu ulangi hapus unit. |
| **Reset Data Demo** | Data uji coba sudah berantakan saat simulasi | Jalankan `php artisan migrate:fresh --seed` untuk mengembalikan 5 unit, 25 pegawai, 84 dokumen, dan 35 evaluasi awal. |
