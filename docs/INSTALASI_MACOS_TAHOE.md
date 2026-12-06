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
10. [Troubleshooting Khusus macOS Tahoe + DBngin](#10-troubleshooting-khusus-macos-tahoe--dbngin)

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

## 10. Troubleshooting Khusus macOS Tahoe + DBngin

| Gejala | Penyebab Umum | Solusi Cepat |
| :--- | :--- | :--- |
| `SQLSTATE[HY000] [2002] No such file or directory` saat migrasi | Di `.env` tertulis `DB_HOST=localhost` sehingga PHP mencari Unix socket yang tidak dipakai DBngin. | Ubah menjadi `DB_HOST=127.0.0.1` dan `DB_PORT=3306` di `.env`, lalu jalankan ulang `php artisan migrate:fresh --seed`. |
| Layanan MySQL di DBngin gagal Start atau indikator tetap merah | Port `3306` sudah dipakai MySQL lain (misalnya `mysql` dari Homebrew `brew services` atau MAMP). | Hentikan MySQL Homebrew dengan `brew services stop mysql` (atau ubah port server DBngin ke `3307` dan samakan `DB_PORT=3307` di `.env`). |
| `zsh: command not found: brew` setelah instalasi Homebrew | Path Homebrew belum tersimpan di `~/.zshrc` atau Terminal belum dibuka ulang. | Jalankan `echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zshrc` (Apple Silicon) lalu buka tab Terminal baru. |
| DBngin tidak bisa dibuka karena peringatan keamanan macOS Tahoe | Gatekeeper memblokir aplikasi unduhan pertama kali. | Buka **System Settings -> Privacy & Security**, gulir ke bawah lalu klik **Open Anyway** di samping keterangan DBngin. |
| `command not found: mysql` di Terminal biasa | Binary MySQL milik DBngin berada di dalam paket DBngin, bukan di `/opt/homebrew/bin`. | Gunakan tombol ikon terminal **`>_`** langsung dari jendela DBngin untuk membuka sesi MySQL CLI. |
| File dokumen yang diunggah gagal diunduh (`404`) atau gagal simpan (`Permission denied`) | Tautan simbolis `public/storage` belum dibuat atau hak akses folder `storage/` terkunci. | Jalankan `php artisan storage:link` dan pastikan folder `storage/` memiliki izin tulis (`chmod -R 775 storage bootstrap/cache`). |
| Tampilan tidak berubah setelah mengedit file `.jsx` / `.css` | Browser membaca bundel `public/build` lama. | Jalankan `npm run build` (atau nyalakan `npm run dev` selama mengedit), lalu refresh browser. |

*(Untuk daftar error spesifik tiap modul aplikasi seperti Dashboard, Pegawai, Upload Dokumen, Evaluasi, dan Unit, lihat [DOKUMENTASI_KMS.md](../DOKUMENTASI_KMS.md).)*
