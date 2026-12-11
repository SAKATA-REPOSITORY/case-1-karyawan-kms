# Panduan Instalasi SIMPEG KMS di macOS Tahoe (Homebrew + DBngin)

Panduan ini disusun lengkap dari nol khusus untuk **macOS Tahoe** (mendukung Mac Apple Silicon M1/M2/M3/M4 maupun Mac Intel) menggunakan **Homebrew** sebagai manajer paket pengembangan dan **DBngin** untuk menjalankan server database **MySQL** lokal.

---

## Ringkasan Kebutuhan Sistem & Versi Minimum

Berdasarkan konfigurasi proyek (`composer.json` dan `package.json`), pastikan seluruh perangkat lunak yang terpasang memenuhi versi minimum berikut:

| Komponen | Versi Minimum | Keterangan |
| :--- | :--- | :--- |
| **Sistem Operasi** | macOS Tahoe | Mendukung arsitektur `arm64` (Apple Silicon) dan `x86_64` (Intel) |
| **Xcode Command Line Tools** | Terbaru | Dibutuhkan untuk kompilator `clang`, `make`, dan `git` dasar |
| **Homebrew** | Terbaru | Package manager utama untuk memasang alat CLI dan DBngin |
| **Git** | `2.x` terbaru | Meng-clone dan mengelola repositori GitHub |
| **PHP** | **`^8.3`** (8.3 / 8.4 / 8.5) | Wajib PHP 8.3+ beserta ekstensi `pdo_mysql`, `pdo_sqlite`, `mbstring`, `fileinfo`, `openssl`, `curl`, `xml`, `zip`, `ctype`, `bcmath` |
| **Composer** | `2.x` terbaru | Dependency manager PHP (Laravel 13, Inertia Laravel, Spatie Query Builder, Ziggy) |
| **Node.js & npm** | **`^20.19.0`** atau **`>=22.12.0`** | Dibutuhkan oleh Vite 8, React 19, Inertia React, dan Tailwind CSS v4 |
| **MySQL (via DBngin)** | `8.0` atau `8.4` | Server database lokal pada TCP `127.0.0.1:3306` |
| **Ruang Disk & Koneksi** | Min. ~3 GB kosong | Koneksi internet stabil untuk mengunduh paket Homebrew, Composer, dan npm |

---

## Daftar Isi
1. [Langkah 1: Cek Sistem Mac & Pasang Xcode Command Line Tools](#langkah-1-cek-sistem-mac--pasang-xcode-command-line-tools)
2. [Langkah 2: Pasang Homebrew & Konfigurasi Shell Zsh](#langkah-2-pasang-homebrew--konfigurasi-shell-zsh)
3. [Langkah 3: Pasang & Konfigurasi Git, PHP, Composer, Node.js & DBngin](#langkah-3-pasang--konfigurasi-git-php-composer-nodejs--dbngin)
4. [Langkah 4: Setup MySQL & Buat Database `simpeg_kms` di DBngin](#langkah-4-setup-mysql--buat-database-simpeg_kms-di-dbngin)
5. [Langkah 5: Clone Repositori GitHub ke Lokal](#langkah-5-clone-repositori-github-ke-lokal)
6. [Langkah 6: Pasang Dependensi Backend & Frontend](#langkah-6-pasang-dependensi-backend--frontend)
7. [Langkah 7: Konfigurasi File `.env` untuk DBngin](#langkah-7-konfigurasi-file-env-untuk-dbngin)
8. [Langkah 8: Generate Key, Storage Link, Hak Akses, Migrasi, Seeder & Build](#langkah-8-generate-key-storage-link-hak-akses-migrasi-seeder--build)
9. [Langkah 9: Menjalankan Aplikasi, Mode Pengembangan & Pengujian Otomatis](#langkah-9-menjalankan-aplikasi-mode-pengembangan--pengujian-otomatis)
10. [Daftar Lengkap Kemungkinan Error & Troubleshooting (macOS Tahoe + Homebrew + DBngin)](#10-daftar-lengkap-kemungkinan-error--troubleshooting-macos-tahoe--homebrew--dbngin)

---

## Langkah 1: Cek Sistem Mac & Pasang Xcode Command Line Tools

Buka aplikasi **Terminal** bawaan macOS (`Cmd + Space`, ketik `Terminal`, lalu tekan `Enter`). Pastikan Anda login ke akun macOS yang memiliki hak **Administrator**.

1. **Periksa arsitektur prosesor dan shell aktif Anda:**
   ```bash
   uname -m
   echo "$SHELL"
   ```
   - Jika hasil `uname -m` adalah **`arm64`**, Anda memakai **Mac Apple Silicon** (M1/M2/M3/M4).
   - Jika hasil `uname -m` adalah **`x86_64`**, Anda memakai **Mac Intel** (atau Terminal sedang berjalan dalam mode Rosetta 2; pastikan opsi *Open using Rosetta* pada `Terminal.app -> Get Info` tidak dicentang untuk Apple Silicon).
   - Shell bawaan macOS modern adalah **`/bin/zsh`**.

2. **Pasang Xcode Command Line Tools:**
   ```bash
   xcode-select --install
   ```
   - Klik **Install** dan setujui lisensi jika jendela pop-up macOS muncul, lalu tunggu proses unduh dan pemasangan selesai (sekitar 5-15 menit tergantung kecepatan internet).
   - Jika muncul pesan `command line tools are already installed`, berarti sudah terpasang.

3. **Verifikasi lokasi Xcode Command Line Tools:**
   ```bash
   xcode-select -p
   ```
   Pastikan output mengarah ke direktori yang valid (biasanya `/Library/Developer/CommandLineTools`).

---

## Langkah 2: Pasang Homebrew & Konfigurasi Shell Zsh

1. **Periksa apakah Homebrew sudah pernah terpasang:**
   ```bash
   which brew && brew --version
   ```
   Jika sudah muncul versi Homebrew (misalnya `Homebrew 4.x.x`), Anda boleh langsung melompat ke poin 4 (`brew update`). Jika muncul `brew not found`, lanjutkan ke poin 2.

2. **Jalankan skrip instalasi resmi Homebrew di Terminal:**
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```
   - Tekan `Enter` saat diminta konfirmasi lokasi instalasi.
   - Masukkan kata sandi login Mac Anda saat diminta `Password:` (karakter password memang tidak tampil di layar saat diketik; cukup ketik lalu tekan `Enter`).

3. **Tambahkan PATH Homebrew ke `~/.zshrc` agar `brew` dan semua aplikasi CLI selalu dikenali:**
   Pastikan file `~/.zshrc` ada terlebih dahulu (`touch ~/.zshrc`), lalu jalankan perintah sesuai arsitektur Mac Anda dari Langkah 1:

   - **Untuk Mac Apple Silicon (`arm64`):**
     ```bash
     touch ~/.zshrc
     grep -q '/opt/homebrew/bin/brew shellenv' ~/.zshrc || echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zshrc
     eval "$(/opt/homebrew/bin/brew shellenv)"
     ```
   - **Untuk Mac Intel (`x86_64`):**
     ```bash
     touch ~/.zshrc
     grep -q '/usr/local/bin/brew shellenv' ~/.zshrc || echo 'eval "$(/usr/local/bin/brew shellenv)"' >> ~/.zshrc
     eval "$(/usr/local/bin/brew shellenv)"
     ```

4. **Perbarui indeks paket & periksa kesehatan Homebrew:**
   ```bash
   brew update
   brew --version
   brew doctor
   ```
   Jika `brew doctor` menampilkan `Your system is ready to brew.` (atau hanya warning ringan yang tidak memblokir), Anda siap memasang alat pengembangan.

---

## Langkah 3: Pasang & Konfigurasi Git, PHP, Composer, Node.js & DBngin

Pasang setiap alat dengan teliti sesuai urutan di bawah ini agar jalur biner (`PATH`), versi, dan konfigurasinya tidak bentrok dengan biner bawaan lama macOS.

### 3A. Pasang & Konfigurasi Git

macOS menyertakan stub `/usr/bin/git` dari Xcode Command Line Tools, namun disarankan memasang Git versi terbaru melalui Homebrew:

```bash
brew install git
```

Muat ulang hash shell lalu pastikan Terminal memakai `git` dari Homebrew:
```bash
hash -r
which git
git --version
```
- Di Apple Silicon, `which git` idealnya mengarah ke `/opt/homebrew/bin/git` (di Intel `/usr/local/bin/git`).

Konfigurasi profil Git global Anda (wajib agar proses `git` dan kolaborasi berjalan rapi):
```bash
git config --global user.name "Nama Lengkap Anda"
git config --global user.email "email-anda@contoh.com"
git config --global init.defaultBranch main
git config --global core.autocrlf input
```
*(Catatan: `core.autocrlf input` mencegah perubahan line-ending CRLF/LF yang tidak diinginkan saat berkolaborasi lintas Windows dan macOS.)*

Verifikasi konfigurasi Git:
```bash
git config --list
```

### 3B. Pasang PHP (Minimal PHP 8.3+) & Sesuaikan `php.ini`

Proyek SIMPEG KMS membutuhkan **PHP `^8.3`** (PHP 8.3, 8.4, atau 8.5). Pasang PHP terbaru dari Homebrew:

```bash
brew install php
```

Pastikan Terminal memakai PHP dari Homebrew dan versinya minimal **8.3**:
```bash
hash -r
which php
php -v
```
- Output `which php` harus `/opt/homebrew/bin/php` (Apple Silicon) atau `/usr/local/bin/php` (Intel).
- Jika sebelumnya pernah memasang versi PHP lain lewat Homebrew, pastikan versi aktif sudah di-link dengan benar: `brew link --overwrite --force php`.

Verifikasi ekstensi PHP yang dibutuhkan Laravel, MySQL, Upload File, dan PHPUnit (SQLite):
```bash
php -m | grep -E 'bcmath|ctype|curl|fileinfo|json|mbstring|openssl|pdo_mysql|pdo_sqlite|tokenizer|xml|zip'
```
*(Semua modul di atas sudah aktif secara bawaan pada paket `php` Homebrew.)*

**Sesuaikan batas ukuran upload di `php.ini` (Disarankan):**
Fitur Repositori Dokumen di SIMPEG KMS mengizinkan unggah berkas PDF/JPG/PNG hingga **5 MB** (`5120` KB), sedangkan setelan bawaan PHP sering membatasi `upload_max_filesize = 2M`. Cek lokasi `php.ini` yang sedang dipakai:
```bash
php --ini
```
Lihat baris **`Loaded Configuration File`** (misalnya `/opt/homebrew/etc/php/8.4/php.ini`). Buka file tersebut (`nano "$(php -r 'echo php_ini_loaded_file();')"`) dan pastikan nilai berikut memadai:
```ini
upload_max_filesize = 10M
post_max_size = 12M
memory_limit = 512M
```
Simpan file (`Ctrl + O`, `Enter`, lalu `Ctrl + X` jika memakai `nano`).

### 3C. Pasang & Verifikasi Composer

Pasang Composer melalui Homebrew (Composer otomatis memakai binary `php` dari Homebrew):

```bash
brew install composer
```

Verifikasi pemasangan, lokasi binary, dan koneksi Composer ke Packagist:
```bash
hash -r
which composer
composer --version
composer diagnose
```
- Pastikan `composer --version` menampilkan **Composer version 2.x**.
- Pastikan bagian akhir `composer diagnose` tidak menunjukkan error SSL/koneksi jaringan.
- *(Opsional)* Jika ingin binary global Composer selalu dapat dipanggil langsung dari shell, tambahkan ke `~/.zshrc`:
  ```bash
  grep -q '.composer/vendor/bin' ~/.zshrc || echo 'export PATH="$HOME/.composer/vendor/bin:$PATH"' >> ~/.zshrc
  source ~/.zshrc
  ```

### 3D. Pasang & Verifikasi Node.js & npm

Proyek ini memakai **Vite 8** (`vite: ^8.0.0`), yang mewajibkan **Node.js `^20.19.0` atau `>=22.12.0`**. Pasang versi Node.js terbaru (atau LTS modern) via Homebrew:

```bash
brew install node
```
*(Jika Anda membutuhkan cabang LTS tertentu yang eksplisit, misalnya Node 22 LTS, Anda dapat memakai `brew install node@22` lalu menautkan PATH-nya sesuai instruksi `brew info node@22`.)*

Verifikasi lokasi dan versi Node.js serta npm:
```bash
hash -r
which node
node -v
which npm
npm -v
npm config get prefix
```
- Pastikan `node -v` minimal `v20.19.0` atau `v22.12.0+` (misalnya `v22.x.x` / `v24.x.x`).
- Pastikan `npm config get prefix` mengarah ke `/opt/homebrew` (Apple Silicon) atau `/usr/local` (Intel), bukan direktori milik `root`, agar perintah `npm` tidak pernah memerlukan `sudo`.

### 3E. Pasang DBngin (& Opsional TablePlus)

Pasang aplikasi GUI **DBngin** untuk mengelola server database MySQL lokal di macOS:

```bash
brew install --cask dbngin
```

*(Opsional)* Jika ingin antarmuka grafis (GUI) untuk melihat isi tabel database dengan mudah, pasang juga **TablePlus**:
```bash
brew install --cask tableplus
```

### 3F. Checklist Verifikasi Cepat Seluruh Alat

Jalankan blok perintah berikut untuk memastikan seluruh alat sudah terpasang, berada di PATH yang benar, dan memenuhi syarat proyek:

```bash
echo "Arch     : $(uname -m)"
echo "Brew     : $(which brew) -> $(brew --version | head -n 1)"
echo "Git      : $(which git) -> $(git --version)"
echo "PHP      : $(which php) -> $(php -v | head -n 1)"
echo "Composer : $(which composer) -> $(composer --version)"
echo "Node.js  : $(which node) -> $(node -v)"
echo "npm      : $(which npm) -> v$(npm -v)"
```

Pastikan tidak ada satupun yang menghasilkan `not found`, dan versi PHP >= `8.3` serta Node.js >= `20.19.0` (atau >= `22.12.0`).

---

## Langkah 4: Setup MySQL & Buat Database `simpeg_kms` di DBngin

1. **Cek apakah port `3306` masih kosong di Mac Anda:**
   ```bash
   lsof -i :3306
   ```
   Jika tidak ada output, port `3306` siap dipakai oleh DBngin. Jika ternyata ada proses `mysqld` lain (misalnya dari `brew services`), hentikan dulu dengan `brew services stop mysql` agar tidak bentrok.

2. **Buka aplikasi DBngin** (`Cmd + Space`, ketik `DBngin`, tekan `Enter`).
   - Jika macOS Tahoe menampilkan peringatan keamanan saat pertama dibuka, klik **Open** (atau buka **System Settings -> Privacy & Security -> Open Anyway**).

3. **Buat server MySQL baru:**
   - Klik tombol **`+`** (Create a new server).
   - **Service:** pilih **MySQL** (disarankan versi **8.0** atau **8.4**).
   - **Name:** ketik `simpeg-mysql`.
   - **Port:** biarkan **`3306`**.
   - Klik **Create**.

4. **Jalankan server MySQL:**
   - Klik tombol **Start** di samping `simpeg-mysql` hingga indikator status berubah menjadi **hijau** dan menampilkan port `3306`.

5. **Buat database `simpeg_kms`:**
   - Klik ikon terminal **`>_`** pada baris `simpeg-mysql` di jendela DBngin. Jendela Terminal akan terbuka dengan binary `mysql` milik DBngin siap digunakan.
   - Jalankan perintah berikut untuk membuat database berkarakter UTF-8 penuh (`utf8mb4`):
     ```bash
     mysql -h 127.0.0.1 -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS simpeg_kms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
     ```
   - Verifikasi database dan versi server MySQL aktif:
     ```bash
     mysql -h 127.0.0.1 -P 3306 -u root -e "SHOW DATABASES; SELECT VERSION();"
     ```
   - Pastikan **`simpeg_kms`** muncul di daftar database.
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

*(Jika repositori nanti bersifat private dan membutuhkan autentikasi HTTPS, gunakan Personal Access Token GitHub sebagai pengganti password atau login via GitHub CLI `brew install gh && gh auth login`, atau gunakan URL SSH `git@github.com:SAKATA-REPOSITORY/case-1-karyawan-kms.git` setelah menyiapkan SSH key.)*

Verifikasi bahwa seluruh file proyek berhasil diunduh:
```bash
ls -la
git status
```

---

## Langkah 6: Pasang Dependensi Backend & Frontend

Masih di dalam direktori `~/Projects/case-1-karyawan-kms`, pasang seluruh pustaka PHP (Laravel & paket pendukung) dan JavaScript (React, Inertia, Tailwind, Vite):

1. **Pasang dependensi PHP dengan Composer:**
   ```bash
   composer install --no-interaction
   ```
   Proses ini mengunduh `laravel/framework`, `inertiajs/inertia-laravel`, `spatie/laravel-query-builder`, `tightenco/ziggy`, dan `phpunit/phpunit` ke folder `vendor/`.

2. **Pasang dependensi JavaScript dengan npm:**
   ```bash
   npm install
   ```
   Proses ini mengunduh `react`, `@inertiajs/react`, `tailwindcss`, `@tailwindcss/vite`, `lucide-react`, `recharts`, `sonner`, dan `vite` ke folder `node_modules/`.

3. **Verifikasi kedua direktori dependensi sudah terbentuk:**
   ```bash
   ls -d vendor node_modules
   ```

---

## Langkah 7: Konfigurasi File `.env` untuk DBngin

Karena file `.env` tidak ikut disimpan di GitHub demi keamanan kredensial, salin file templat `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Buka file `.env` (menggunakan `nano .env` atau VS Code `code .env`) dan pastikan konfigurasi aplikasi serta database DBngin sudah sesuai:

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
FILESYSTEM_DISK=local
CACHE_STORE=database
QUEUE_CONNECTION=database
```

> **Catatan Penting macOS + DBngin:** Wajib menggunakan `DB_HOST=127.0.0.1`, bukan `localhost`. Di macOS, nilai `localhost` membuat PHP mencari file Unix socket MySQL default (`/tmp/mysql.sock`), sedangkan DBngin melayani koneksi melalui TCP port `127.0.0.1:3306`.

---

## Langkah 8: Generate Key, Storage Link, Hak Akses, Migrasi, Seeder & Build

Jalankan perintah berikut secara berurutan di dalam folder `~/Projects/case-1-karyawan-kms`:

```bash
php artisan key:generate
php artisan storage:link
chmod -R 775 storage bootstrap/cache
php artisan optimize:clear
php artisan migrate:fresh --seed
npm run build
```

Penjelasan fungsi dan verifikasi tiap langkah:
- `php artisan key:generate`: Mengisi `APP_KEY` acak di file `.env`.
- `php artisan storage:link`: Membuat symbolic link `public/storage` -> `storage/app/public` agar berkas dokumen pegawai yang diunggah dapat diunduh melalui browser.
- `chmod -R 775 storage bootstrap/cache`: Memastikan Laravel memiliki izin tulis penuh untuk log, sesi file, cache view, dan unggahan berkas.
- `php artisan optimize:clear`: Membersihkan cache konfigurasi/rute lama jika ada sebelum migrasi.
- `php artisan migrate:fresh --seed`: Membuat tabel sistem Laravel beserta 4 tabel utama SIMPEG KMS (`units`, `employees`, `employee_documents`, `employee_evaluations`) dan mengisinya dengan data awal realistis (**5 unit kerja, 25 pegawai, 84 arsip dokumen, 35 evaluasi**).
- `npm run build`: Mengompilasi aset React, Inertia, Recharts, dan Tailwind CSS v4 ke `public/build/manifest.json`.

**Verifikasi hasil langkah 8:**
```bash
ls -la public/storage public/build/manifest.json
php artisan migrate:status
```
Pastikan `public/storage` tampil sebagai symlink dan `public/build/manifest.json` ada tanpa error.

---

## Langkah 9: Menjalankan Aplikasi, Mode Pengembangan & Pengujian Otomatis

### 1. Menjalankan Server Lokal Laravel (Siap Pakai)
```bash
php artisan serve
```
Buka Safari atau Chrome lalu kunjungi **`http://127.0.0.1:8000`** (otomatis diarahkan ke `/dashboard`).

*(Jika port `8000` sedang dipakai aplikasi lain, jalankan di port berbeda, misalnya `php artisan serve --port=8001`, dan akses `http://127.0.0.1:8001`.)*

### 2. Mode Pengembangan (*Hot Reload* React & Tailwind CSS)
Untuk mengubah kode React/CSS secara langsung dengan *hot reload*, Anda bisa memilih salah satu dari dua cara:

- **Cara A (2 Tab Terminal terpisah — direkomendasikan):**
  - Tab 1 (di `~/Projects/case-1-karyawan-kms`): `php artisan serve`
  - Tab 2 (di `~/Projects/case-1-karyawan-kms`): `npm run dev`
- **Cara B (1 Perintah Composer script):**
  - Jalankan `composer run dev` untuk menjalankan orkestrasi dev Laravel secara bersamaan.

> **Penting:** Jika Anda selesai memakai `npm run dev` dan mematikannya (`Ctrl + C`), pastikan file sementara `public/hot` ikut terhapus dan jalankan `npm run build` agar `php artisan serve` kembali memuat aset hasil build.

### 3. Menjalankan Pengujian Otomatis (PHPUnit)
```bash
php artisan test
```
Atau format ringkas:
```bash
php artisan test --compact
```
*(Catatan: sesuai konfigurasi `phpunit.xml`, pengujian otomatis menggunakan SQLite `:memory:` sehingga **aman** dan tidak menghapus atau mengubah data MySQL `simpeg_kms` di DBngin.)*

### 4. Checklist Verifikasi Fungsional di Browser
Setelah server berjalan di `http://127.0.0.1:8000`, periksa halaman utama berikut:
- **`/dashboard`**: KPI, 3 grafik distribusi/kapasitas, dan tabel monitoring muncul tanpa error konsol.
- **`/employees`**: Pencarian NIP/nama, filter unit/pendidikan/jabatan/pensiun, paginasi, dan menu aksi titik tiga pada setiap baris berjalan normal.
- **`/employees/{id}`**: Tab Profil, Repositori Dokumen (uji unggah & unduh berkas PDF/JPG/PNG), dan Evaluasi & Progres berfungsi.
- **`/units`**: Daftar kapasitas unit, tambah/ubah unit, dan proteksi hapus unit yang masih memiliki pegawai berjalan sesuai aturan.

---

## 10. Daftar Lengkap Kemungkinan Error & Troubleshooting (macOS Tahoe + Homebrew + DBngin)

### A. Error Xcode CLT, Homebrew, Terminal Zsh, Git, PHP, Composer & Node/NPM

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `xcode-select: error: no developer tools were found` | Xcode Command Line Tools belum terpasang atau ter-reset setelah update macOS Tahoe. | Jalankan `xcode-select --install`, lalu cek `xcode-select -p`. Jika perlu reset: `sudo xcode-select --reset`. |
| `zsh: command not found: brew` setelah instalasi Homebrew | Path Homebrew belum tersimpan di `~/.zshrc` atau Terminal belum dibuka ulang. | Jalankan `echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zshrc` (Apple Silicon) atau `/usr/local/bin/brew` (Intel), lalu jalankan `source ~/.zshrc` atau buka tab Terminal baru. |
| Homebrew terpasang di `/usr/local` padahal memakai Mac Apple Silicon | Terminal berjalan dalam mode emulasi Rosetta 2 (`uname -m` menampilkan `x86_64`). | Tutup Terminal, klik kanan `Terminal.app` di `/Applications/Utilities` -> **Get Info**, pastikan **Open using Rosetta** tidak dicentang, lalu buka ulang dan instal Homebrew di `/opt/homebrew`. |
| `git clone` gagal (`SSL certificate problem` / autentikasi ditolak) | GitHub tidak menerima password akun untuk HTTPS, atau jaringan memakai proxy/sertifikat bermasalah. | Gunakan Personal Access Token (PAT), atau `brew install gh && gh auth login`, atau clone memakai URL SSH. Periksa juga koneksi/proxy (`git config --global --unset http.proxy`). |
| `php -v` masih membaca versi lama atau `which php` bukan dari Homebrew | PATH sistem atau instalasi PHP lama menimpa PATH Homebrew. | Pastikan `eval "$(/opt/homebrew/bin/brew shellenv)"` ada di `~/.zshrc`, lalu jalankan `brew link --overwrite --force php && hash -r && php -v`. |
| `composer install` gagal: `requires php ^8.3` atau memory limit habis | Sistem masih memakai PHP di bawah 8.3 atau `memory_limit` terlalu kecil. | Jalankan `brew upgrade php`, cek `php -v` (`>= 8.3`), dan ulangi `php -d memory_limit=-1 $(which composer) install`. |
| `could not find driver` (`PDOException`) di Laravel atau saat `php artisan test` | Ekstensi `pdo_mysql` (aplikasi) atau `pdo_sqlite` (PHPUnit) tidak aktif pada PHP yang sedang dipakai. | Pastikan memakai PHP dari Homebrew (`which php` -> `/opt/homebrew/bin/php` atau `/usr/local/bin/php`), cek `php -m`, dan hindari binary PHP lama. |
| Error Vite saat `npm run build` / `npm run dev` (`SyntaxError` atau peringatan versi Node) | Versi Node.js di bawah syarat Vite 8 (`^20.19.0` atau `>=22.12.0`), misalnya sisa `nvm` lama. | Jalankan `brew upgrade node` (atau `nvm use 22` jika memakai nvm), verifikasi `node -v`, lalu hapus `node_modules` dan jalankan ulang `npm install`. |
| `npm install` gagal (`EACCES` / `ERESOLVE` / timeout) | Cache npm rusak atau izin folder global npm pernah berubah karena `sudo`. | Jangan pernah pakai `sudo npm`; jalankan `npm cache clean --force`, pastikan `npm config get prefix` di `/opt/homebrew` atau `/usr/local`, lalu ulangi `npm install`. |
| DBngin tidak bisa dibuka karena peringatan keamanan macOS Tahoe | Gatekeeper memblokir aplikasi yang baru diunduh. | Buka **System Settings -> Privacy & Security**, gulir ke bawah lalu klik **Open Anyway** di samping keterangan DBngin. |
| `command not found: mysql` di Terminal biasa | Binary MySQL milik DBngin berada di dalam paket aplikasi DBngin, bukan di `/opt/homebrew/bin`. | Gunakan tombol ikon terminal **`>_`** langsung dari jendela DBngin untuk membuka sesi MySQL CLI. |
| `No application encryption key has been specified` (`MissingAppKeyException`) | File `.env` baru disalin dari `.env.example` dan `APP_KEY` masih kosong. | Jalankan `php artisan key:generate`, lalu jalankan `php artisan config:clear`. |

### B. Error Database MySQL & Migrasi Laravel (DBngin)

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `SQLSTATE[HY000] [2002] No such file or directory` saat migrasi | Di `.env` tertulis `DB_HOST=localhost` sehingga PHP mencari Unix socket `/tmp/mysql.sock` yang tidak dipakai DBngin. | Ubah menjadi `DB_HOST=127.0.0.1` dan `DB_PORT=3306` di `.env`, lalu jalankan `php artisan config:clear && php artisan migrate:fresh --seed`. |
| `SQLSTATE[HY000] [2002] Connection refused` | Layanan MySQL di aplikasi **DBngin** belum dijalankan (masih berhenti). | Buka DBngin lalu klik tombol **Start** di samping server `simpeg-mysql` hingga indikator berwarna hijau. |
| Layanan MySQL di DBngin gagal Start atau indikator tetap merah | Port `3306` sudah dipakai MySQL lain (misalnya `mysql` dari `brew services` atau MAMP). | Cek dengan `lsof -i :3306`, jalankan `brew services stop mysql` (atau ubah port server DBngin ke `3307` dan samakan `DB_PORT=3307` di `.env`). |
| `SQLSTATE[HY000] [1049] Unknown database 'simpeg_kms'` | Database `simpeg_kms` belum dibuat di DBngin. | Klik tombol **`>_`** di DBngin lalu jalankan `mysql -h 127.0.0.1 -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS simpeg_kms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"`. |
| `SQLSTATE[HY000] [1045] Access denied for user 'root'@'127.0.0.1'` | Password user `root` pada server DBngin Anda diubah dari bawaan kosong. | Sesuaikan `DB_USERNAME` dan `DB_PASSWORD` di `.env`, lalu jalankan `php artisan config:clear`. |
| `SQLSTATE[42S02]: Base table or view not found` | Migrasi belum dijalankan atau `.env` masih memakai `DB_CONNECTION=sqlite`. | Pastikan `.env` memakai `DB_CONNECTION=mysql` dan `DB_DATABASE=simpeg_kms`, lalu jalankan `php artisan migrate:fresh --seed`. |
| `SQLSTATE[23000]: Integrity constraint violation` saat hapus/simpan | Ada data duplikat (`nip`/`email`/`code` unik) atau mencoba menghapus unit yang masih punya pegawai. | Gunakan NIP/email/kode unik, atau pindahkan pegawai sebelum menghapus unit. |

### C. Error Vite, Inertia.js, Ziggy, Session, Port & Storage

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `Vite manifest not found at: public/build/manifest.json` (`ViteException`) | `npm run build` belum pernah dijalankan dan `npm run dev` sedang tidak jalan. | Jalankan `npm run build` (atau nyalakan `npm run dev` di tab Terminal terpisah saat pengembangan). |
| Halaman blank putih atau gagal memuat CSS/JS setelah menutup `npm run dev` | File `public/hot` tertinggal sehingga Laravel tetap mengarah ke `localhost:5173`. | Jalankan `rm -f public/hot && npm run build`, lalu refresh browser (`Cmd + Shift + R`). |
| `Failed to listen on 127.0.0.1:8000` saat `php artisan serve` | Port `8000` sudah dipakai aplikasi atau sesi terminal lain. | Cek proses dengan `lsof -i :8000`, hentikan proses lama atau jalankan di port lain: `php artisan serve --port=8001`. |
| `419 Page Expired` (`TokenMismatchException`) saat mengirim formulir | Sesi CSRF kedaluwarsa atau `SESSION_DRIVER=database` bermasalah. | Pastikan `SESSION_DRIVER=file` di `.env`, jalankan `php artisan optimize:clear`, lalu refresh halaman. |
| `Ziggy error: route '...' is not in the route list` | Cache rute Laravel usang atau rute baru belum terbaca browser. | Jalankan `php artisan route:clear` lalu muat ulang browser. |
| File dokumen yang diunggah gagal diunduh (`404`) atau gagal simpan (`Permission denied`) | Tautan simbolis `public/storage` belum dibuat atau hak akses folder `storage/` terkunci. | Jalankan `php artisan storage:link` dan pastikan izin tulis folder dengan `chmod -R 775 storage bootstrap/cache`. |

### D. Error per Modul Aplikasi (Dashboard, Pegawai, Dokumen, Evaluasi, Unit)

| Modul | Gejala Error / Masalah | Penyebab & Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| **Dashboard (`/dashboard`)** | Grafik Recharts tidak muncul / tinggi `0`, KPI `0%`, atau filter status kosong | Pastikan `npm run build` terbaru sudah jalan, `php artisan migrate:fresh --seed` sudah dieksekusi, dan klik `"Tampilkan Semua Pegawai"` jika filter status kosong. |
| **Data Pegawai (`/employees`)** | `400 InvalidFilterQuery` / `InvalidSortQuery` dari Spatie Query Builder | Gunakan hanya filter resmi (`search`, `unit_id`, `education_grade`, `functional_position`, `status`, `retirement`) dan sort resmi (`name`, `nip`, `education_grade`, `birth_date`, `status`), atau klik **Reset Filter**. |
| **Form Pegawai (`/employees/create`, `/edit`)** | Error validasi NIP/email duplikat, tanggal lahir, atau `Data truncated` | Gunakan NIP 18 digit dan email unik, isi tanggal lahir sebelum hari ini, dan pilih jenjang/jabatan/status langsung dari dropdown. |
| **Repositori Dokumen (`/employees/{id}`)** | `"Berkas harus berformat PDF, JPG, JPEG, atau PNG"` atau `"Ukuran berkas maksimal 5 MB"` / error `413` | Gunakan file PDF/JPG/PNG di bawah 5 MB dan pastikan `upload_max_filesize = 10M` & `post_max_size = 12M` di `php.ini` (`php --ini`). |
| **Evaluasi (`/employees/{id}`)** | Gagal simpan evaluasi atau skor ditolak | Pastikan keempat skor (`target_achievement`, `workload_score`, `performance_score`, `competency_score`) bernilai `0` sampai `100` dan `period` serta `competency_summary` terisi. |
| **Unit & Kapasitas (`/units`)** | Error merah `"Unit ... tidak dapat dihapus karena masih memiliki pegawai terdaftar"` | Proteksi relasi `restrictOnDelete()`. Pindahkan semua pegawai di unit tersebut ke unit lain lewat menu **Data Pegawai -> Edit**, lalu ulangi hapus unit. |
| **Reset Data Demo** | Data uji coba sudah berantakan saat simulasi | Jalankan `php artisan migrate:fresh --seed` untuk mengembalikan 5 unit, 25 pegawai, 84 dokumen, dan 35 evaluasi awal. |
