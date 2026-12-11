# Panduan Instalasi SIMPEG KMS di Windows (Laragon + MySQL)

Panduan ini disusun lengkap dari nol khusus untuk pengguna **Windows 10 / Windows 11 (64-bit)** hingga aplikasi **SIMPEG KMS (MVP v1)** berjalan penuh di browser lokal menggunakan **Laragon**.

---

## Ringkasan Kebutuhan Sistem & Versi Minimum

Berdasarkan konfigurasi proyek (`composer.json` dan `package.json`), pastikan seluruh perangkat lunak yang terpasang memenuhi versi minimum berikut:

| Komponen | Versi Minimum | Keterangan |
| :--- | :--- | :--- |
| **Sistem Operasi** | Windows 10 / 11 (64-bit) | Disarankan akun Windows memiliki akses Administrator |
| **Laragon (Full Edition)** | Terbaru | Menyertakan Apache/Nginx, MySQL 8, PHP, Composer, HeidiSQL, dan Laragon Terminal |
| **Git for Windows** | `2.x` terbaru | Meng-clone dan mengelola repositori GitHub |
| **PHP** | **`^8.3`** (8.3 / 8.4 / 8.5) | Wajib PHP 8.3+ beserta ekstensi `pdo_mysql`, `pdo_sqlite`, `mbstring`, `fileinfo`, `openssl`, `curl`, `xml`, `zip`, `ctype`, `bcmath` |
| **Composer** | `2.x` terbaru | Dependency manager PHP (Laravel 13, Inertia Laravel, Spatie Query Builder, Ziggy) |
| **Node.js & npm** | **`^20.19.0`** atau **`>=22.12.0`** | Dibutuhkan oleh Vite 8, React 19, Inertia React, dan Tailwind CSS v4 |
| **MySQL (via Laragon)** | `8.0+` | Server database lokal pada TCP `127.0.0.1:3306` |
| **Ruang Disk & Koneksi** | Min. ~3 GB kosong | Koneksi internet stabil untuk mengunduh Laragon, Git, Node.js, Composer, dan npm |

---

## Daftar Isi
1. [Langkah 1: Pasang & Konfigurasi Alat Pengembangan (Laragon, Git, PHP, Composer, Node.js)](#langkah-1-pasang--konfigurasi-alat-pengembangan-laragon-git-php-composer-nodejs)
2. [Langkah 2: Menyalakan MySQL & Membuat Database `simpeg_kms` di Laragon](#langkah-2-menyalakan-mysql--membuat-database-simpeg_kms-di-laragon)
3. [Langkah 3: Clone Repositori GitHub ke Lokal](#langkah-3-clone-repositori-github-ke-lokal)
4. [Langkah 4: Instalasi Dependensi Backend & Frontend](#langkah-4-instalasi-dependensi-backend--frontend)
5. [Langkah 5: Konfigurasi File `.env`](#langkah-5-konfigurasi-file-env)
6. [Langkah 6: Generate Key, Storage Link, Migrasi Database, Seeder & Build Frontend](#langkah-6-generate-key-storage-link-migrasi-database-seeder--build-frontend)
7. [Langkah 7: Menjalankan Aplikasi di Browser](#langkah-7-menjalankan-aplikasi-di-browser)
8. [Langkah 8: Perintah Harian, Mode Pengembangan & Pengujian Otomatis](#langkah-8-perintah-harian-mode-pengembangan--pengujian-otomatis)
9. [Daftar Lengkap Kemungkinan Error & Troubleshooting (Windows + Laragon)](#9-daftar-lengkap-kemungkinan-error--troubleshooting-windows--laragon)

---

## Langkah 1: Pasang & Konfigurasi Alat Pengembangan (Laragon, Git, PHP, Composer, Node.js)

Ikuti seluruh sub-langkah di bawah secara berurutan agar tidak ada alat, PATH, atau ekstensi PHP yang terlewat.

### 1A. Pasang Laragon (Full Edition) & Atur PHP 8.3+

1. **Unduh & Pasang Laragon Full Edition** dari situs resmi Laragon (`laragon.org/download`):
   - Pilih edisi **Full** (bukan Portable/Lite) agar **MySQL**, **PHP**, **Composer**, dan **HeidiSQL** langsung tersedia.
   - Pasang di direktori standar **`C:\laragon`** (hindari folder yang mengandung spasi agar tidak memicu masalah path pada CLI).

2. **Pastikan PHP yang aktif di Laragon minimal versi `8.3`:**
   - Buka Laragon, klik kanan di area kosong jendela Laragon -> **PHP -> Version**.
   - Pilih **PHP 8.3 / 8.4 / 8.5**.
   - *(Jika versi PHP bawaan Laragon Anda masih 8.1 atau 8.2: unduh paket **PHP 8.3+ VS16/VS17 x64 Thread Safe (Zip)** dari `windows.php.net/download`, ekstrak ke folder baru misalnya `C:\laragon\bin\php\php-8.3.x-Win32-vs16-x64`, lalu pilih versi tersebut dari menu **PHP -> Version** di Laragon.)*

3. **Aktifkan ekstensi PHP wajib:**
   - Klik kanan Laragon -> **PHP -> Extensions**, lalu pastikan ekstensi berikut **tercentang**:
     - `pdo_mysql` (koneksi aplikasi ke MySQL)
     - `pdo_sqlite` dan `sqlite3` (dibutuhkan oleh `php artisan test` / PHPUnit)
     - `mbstring`, `fileinfo`, `openssl`, `curl`, `zip`, `gd`, `intl`

4. **Sesuaikan batas ukuran upload di `php.ini`:**
   - Fitur Repositori Dokumen SIMPEG KMS mengizinkan unggah PDF/JPG/PNG hingga **5 MB**, sedangkan bawaan PHP sering membatasi upload hanya `2M`.
   - Klik kanan Laragon -> **PHP -> php.ini**, cari dan pastikan nilai baris berikut memadai:
     ```ini
     upload_max_filesize = 10M
     post_max_size = 12M
     memory_limit = 512M
     ```
   - Simpan `php.ini` (`Ctrl + S`).

5. **Tambahkan Laragon ke Windows PATH & aktifkan PowerShell Script Policy:**
   - Di jendela Laragon, klik ikon roda gigi atau klik kanan -> **Tools -> Path -> Add Laragon to Path** agar `php`, `composer`, dan `mysql` bisa dipanggil langsung dari **PowerShell** biasa maupun **Terminal VS Code** (jika diminta konfirmasi UAC Windows, klik **Yes**).
   - Buka **PowerShell** baru dan jalankan perintah berikut agar perintah `npm` tidak diblokir kebijakan skrip Windows:
     ```powershell
     Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
     ```
     Ketik `Y` lalu tekan `Enter` jika diminta konfirmasi.

### 1B. Pasang & Konfigurasi Git for Windows

1. Unduh **Git for Windows** dari `https://git-scm.com/download/win` (atau lewat PowerShell menggunakan winget: `winget install --id Git.Git -e --source winget`).
2. Jika memakai installer GUI, perhatikan opsi penting berikut saat wizard pemasangan:
   - **Adjusting your PATH environment:** pilih **`Git from the command line and also from 3rd-party software`** (opsi rekomendasi tengah).
   - **Choosing the SSH executable:** pilih **Use bundled OpenSSH**.
   - **Choosing HTTPS transport backend:** pilih **Use the OpenSSL library**.
   - **Configuring the line ending conversions:** pilih **Checkout Windows-style, commit Unix-style line endings**.
   - **Configuring the credential helper:** pilih **Git Credential Manager** (memudahkan login GitHub melalui browser).
3. Tutup PowerShell lama, buka **PowerShell** baru, lalu verifikasi dan atur identitas Git global Anda:
   ```powershell
   git --version
   git config --global user.name "Nama Lengkap Anda"
   git config --global user.email "email-anda@contoh.com"
   git config --global init.defaultBranch main
   git config --global core.autocrlf true
   git config --list
   ```

### 1C. Pasang & Verifikasi Node.js (Minimal `20.19+` atau `22.12+` LTS) & npm

Proyek ini memakai **Vite 8** (`vite: ^8.0.0`), yang mewajibkan **Node.js `^20.19.0` atau `>=22.12.0`**.

1. Unduh installer **Node.js LTS** dari `https://nodejs.org` (pastikan versi yang terunduh minimal **v20.19+** atau **v22 LTS / v24**; **jangan** gunakan Node 18 atau 20 lama), atau pasang melalui winget:
   ```powershell
   winget install --id OpenJS.NodeJS.LTS -e --source winget
   ```
2. Saat menjalankan installer `.msi`, biarkan opsi **Add to PATH** dalam keadaan aktif.
3. Tutup PowerShell lama, buka **PowerShell** baru agar `PATH` terbaru terbaca, lalu verifikasi:
   ```powershell
   where.exe node
   node -v
   where.exe npm
   npm -v
   ```
   Pastikan `node -v` menampilkan minimal `v20.19.0` atau `v22.12.0` ke atas.

### 1D. Verifikasi PHP & Composer

Di **PowerShell** baru (atau **Laragon Terminal**):

```powershell
where.exe php
php -v
php -m
where.exe composer
composer --version
composer diagnose
```

- Pastikan `php -v` menampilkan **PHP 8.3** ke atas.
- Pastikan `composer --version` menampilkan **Composer version 2.x** dan `composer diagnose` tidak melaporkan error SSL atau jaringan.
- *(Catatan: Jika `composer` belum terdeteksi di PowerShell, pastikan Anda sudah menjalankan **Laragon -> Tools -> Path -> Add Laragon to Path** lalu buka ulang PowerShell, atau unduh installer resmi `Composer-Setup.exe` dari `https://getcomposer.org/download/` dan arahkan ke `C:\laragon\bin\php\php-8.x\php.exe`.)*

### 1E. Checklist Verifikasi Cepat Seluruh Alat

Jalankan blok perintah PowerShell berikut untuk memastikan semua alat sudah siap sebelum melangkah ke setup database:

```powershell
git --version
php -v
composer --version
node -v
npm -v
```

Pastikan kelima perintah berjalan tanpa error `is not recognized`, dan versi PHP >= `8.3` serta Node.js >= `20.19.0` (atau >= `22.12.0`).

---

## Langkah 2: Menyalakan MySQL & Membuat Database `simpeg_kms` di Laragon

1. **Periksa apakah port `3306` belum dipakai aplikasi lain (seperti XAMPP atau MySQL Service terpisah):**
   ```powershell
   Get-NetTCPConnection -LocalPort 3306 -ErrorAction SilentlyContinue
   ```
   Jika muncul proses yang mendengarkan di port `3306` padahal MySQL Laragon belum menyala, buka `services.msc` (`Win + R`, ketik `services.msc`) lalu hentikan layanan `MySQL` lain agar tidak bentrok dengan Laragon.

2. **Nyalakan layanan Laragon:**
   - Buka aplikasi **Laragon**.
   - Klik tombol **Start All** dan tunggu sampai layanan **MySQL** menyala (port default `3306`).

3. **Buat database baru bernama `simpeg_kms` dengan salah satu cara berikut:**
   - **Cara A (Lewat PowerShell / Terminal Laragon):**
     ```powershell
     mysql -h 127.0.0.1 -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS simpeg_kms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
     ```
     Lalu verifikasi database berhasil dibuat:
     ```powershell
     mysql -h 127.0.0.1 -P 3306 -u root -e "SHOW DATABASES; SELECT VERSION();"
     ```
     *(Catatan: Jika MySQL Laragon Anda menggunakan password selain kosong, tambahkan `-p` setelah `root`.)*

   - **Cara B (Lewat HeidiSQL di Laragon):**
     1. Klik tombol **Database** pada jendela Laragon untuk membuka **HeidiSQL**.
     2. Buka sesi koneksi Laragon (Host `127.0.0.1`, User `root`, Password kosong, Port `3306`).
     3. Klik kanan pada nama koneksi di panel kiri -> **Create new** -> **Database**.
     4. Isi nama **`simpeg_kms`** dan Collation **`utf8mb4_unicode_ci`**, lalu klik **OK**.

---

## Langkah 3: Clone Repositori GitHub ke Lokal

Buka **PowerShell** atau **Terminal Laragon**, pastikan direktori `C:\laragon\www` tersedia, lalu clone repositori proyek:

```powershell
New-Item -ItemType Directory -Force -Path C:\laragon\www | Out-Null
cd C:\laragon\www
git clone https://github.com/SAKATA-REPOSITORY/case-1-karyawan-kms.git
cd case-1-karyawan-kms
```

*(Catatan: Jika repositori bersifat private dan muncul jendela **Git Credential Manager**, login menggunakan akun GitHub Anda atau Personal Access Token. Jika lebih nyaman dengan SSH, Anda bisa memakai URL `git@github.com:SAKATA-REPOSITORY/case-1-karyawan-kms.git` setelah menyiapkan SSH key.)*

Verifikasi isi folder proyek:
```powershell
Get-ChildItem
git status
```

---

## Langkah 4: Instalasi Dependensi Backend & Frontend

Di dalam folder `C:\laragon\www\case-1-karyawan-kms`, pasang seluruh pustaka PHP dan JavaScript:

1. **Pasang dependensi PHP dengan Composer:**
   ```powershell
   composer install --no-interaction
   ```
   Proses ini mengunduh `laravel/framework`, `inertiajs/inertia-laravel`, `spatie/laravel-query-builder`, `tightenco/ziggy`, dan `phpunit/phpunit` ke direktori `vendor\`.

2. **Pasang dependensi JavaScript dengan npm:**
   ```powershell
   npm install
   ```
   Proses ini mengunduh `react`, `@inertiajs/react`, `tailwindcss`, `@tailwindcss/vite`, `lucide-react`, `recharts`, `sonner`, dan `vite` ke direktori `node_modules\`.

3. **Verifikasi kedua folder terbentuk tanpa pesan error:**
   ```powershell
   Test-Path vendor
   Test-Path node_modules
   ```
   Keduanya harus menghasilkan `True`.

---

## Langkah 5: Konfigurasi File `.env`

File `.env` tidak ikut tersimpan di GitHub demi menjaga keamanan kredensial. Salin file templat `.env.example` menjadi `.env`:

```powershell
Copy-Item .env.example .env
```

Buka file `.env` menggunakan VS Code (`code .env`) atau Notepad (`notepad .env`), lalu pastikan konfigurasi aplikasi dan database MySQL sudah sesuai:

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

> **Catatan Penting Windows + Laragon:**
> - Tetap gunakan `DB_HOST=127.0.0.1` (bukan `localhost`) agar tidak terkena masalah resolusi IPv6 `::1` di Windows.
> - Jika Anda memakai password MySQL selain kosong di Laragon, isi pada `DB_PASSWORD=`.
> - Jika nanti mengakses aplikasi lewat Virtual Host Laragon (`http://case-1-karyawan-kms.test`), ubah `APP_URL=http://case-1-karyawan-kms.test`.

---

## Langkah 6: Generate Key, Storage Link, Migrasi Database, Seeder & Build Frontend

Jalankan rangkaian perintah berikut secara berurutan di dalam folder `C:\laragon\www\case-1-karyawan-kms`:

```powershell
php artisan key:generate
php artisan storage:link
php artisan optimize:clear
php artisan migrate:fresh --seed
npm run build
```

Penjelasan fungsi tiap perintah:
- `php artisan key:generate`: Mengisi kunci enkripsi acak `APP_KEY` pada file `.env`.
- `php artisan storage:link`: Menautkan folder `public\storage` ke `storage\app\public` agar berkas dokumen pegawai yang diunggah dapat diunduh melalui browser. *(Jika Windows menolak membuat symlink, aktifkan **Developer Mode** di Windows Settings -> System -> For developers, atau jalankan PowerShell **Run as Administrator** lalu ulangi perintah ini.)*
- `php artisan optimize:clear`: Membersihkan cache konfigurasi/rute sebelum menjalankan migrasi.
- `php artisan migrate:fresh --seed`: Membuat tabel sistem Laravel beserta 4 tabel utama (`units`, `employees`, `employee_documents`, `employee_evaluations`) dan mengisinya dengan data contoh realistis (**5 unit kerja, 25 pegawai, 84 arsip dokumen, 35 evaluasi**).
- `npm run build`: Mengompilasi kode React, Inertia, Recharts, dan Tailwind CSS v4 menjadi aset siap pakai di `public\build\manifest.json`.

**Verifikasi hasil Langkah 6:**
```powershell
Test-Path public\storage
Test-Path public\build\manifest.json
php artisan migrate:status
```
Pastikan kedua `Test-Path` bernilai `True` dan seluruh migrasi berstatus `Ran`.

---

## Langkah 7: Menjalankan Aplikasi di Browser

Anda dapat memilih salah satu dari dua cara berikut:

### Cara A: Menggunakan Server Bawaan Laravel (Direkomendasikan untuk Demo & Uji Cepat)
```powershell
php artisan serve
```
Buka browser dan akses **`http://127.0.0.1:8000`** (otomatis diarahkan ke `/dashboard`).

*(Jika port `8000` sedang dipakai aplikasi lain, jalankan di port lain misalnya `php artisan serve --port=8001`, lalu akses `http://127.0.0.1:8001`.)*

### Cara B: Menggunakan Virtual Host Otomatis Laragon
1. Pastikan **Apache** (atau **Nginx**) dan **MySQL** menyala di Laragon (**Start All**).
2. Pastikan fitur **Auto Virtual Hosts** aktif di pengaturan Laragon (klik kanan -> **Preferences** -> **General** -> centang **Auto virtual hosts**).
3. Klik **Reload** (atau **Stop** lalu **Start All**) di Laragon agar host `case-1-karyawan-kms.test` terdaftar di file `hosts` Windows.
4. Sesuaikan `APP_URL=http://case-1-karyawan-kms.test` di `.env`, lalu jalankan `php artisan config:clear`.
5. Buka browser dan akses **`http://case-1-karyawan-kms.test`**.

---

## Langkah 8: Perintah Harian, Mode Pengembangan & Pengujian Otomatis

- **Mode pengembangan (*hot reload* React & Tailwind CSS):**
  Anda bisa memilih salah satu dari dua cara berikut:
  - **Cara A (2 Jendela PowerShell terpisah — direkomendasikan):**
    - Terminal 1 (di `C:\laragon\www\case-1-karyawan-kms`): `php artisan serve`
    - Terminal 2 (di `C:\laragon\www\case-1-karyawan-kms`): `npm run dev`
  - **Cara B (1 Perintah Composer script):**
    - Jalankan `composer run dev` untuk menjalankan orkestrasi dev Laravel secara bersamaan.
  > **Penting:** Saat selesai memakai `npm run dev` dan menutupnya (`Ctrl + C`), pastikan file `public\hot` tidak tertinggal (`Remove-Item public\hot -ErrorAction SilentlyContinue`) lalu jalankan `npm run build` agar `php artisan serve` / Laragon Virtual Host kembali membaca aset hasil build.

- **Menjalankan seluruh pengujian otomatis (PHPUnit):**
  ```powershell
  php artisan test
  ```
  Atau format ringkas:
  ```powershell
  php artisan test --compact
  ```
  *(Catatan: sesuai konfigurasi `phpunit.xml`, PHPUnit menggunakan SQLite `:memory:` sehingga **aman** dan tidak menghapus atau mengubah data MySQL `simpeg_kms` di Laragon.)*

- **Checklist verifikasi fungsional di browser:**
  - **`/dashboard`**: KPI, 3 grafik Recharts, dan tabel monitoring tampil tanpa error konsol.
  - **`/employees`**: Pencarian NIP/nama, filter unit/pendidikan/jabatan/pensiun, paginasi, dan menu aksi titik tiga di kolom **Aksi** berfungsi normal.
  - **`/employees/{id}`**: Tab Profil, Repositori Dokumen (uji unggah & unduh berkas PDF/JPG/PNG), dan Evaluasi & Progres berjalan lancar.
  - **`/units`**: Daftar kapasitas unit, tambah/ubah unit, dan proteksi hapus unit yang masih memiliki pegawai bekerja sesuai aturan.

---

## 9. Daftar Lengkap Kemungkinan Error & Troubleshooting (Windows + Laragon)

### A. Error Git, PHP, Composer, Node/NPM & Environment Windows

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `'php'`, `'composer'`, atau `'mysql'` tidak dikenali di PowerShell | Path binary Laragon belum masuk ke Environment Variables Windows. | Buka **Laragon -> Menu/Klik kanan -> Tools -> Path -> Add Laragon to Path**, tutup lalu buka ulang PowerShell (atau gunakan **Laragon Terminal**). |
| PowerShell error `running scripts is disabled on this system` saat `npm` | Kebijakan eksekusi skrip PowerShell Windows masih `Restricted`. | Jalankan `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` di PowerShell, atau gunakan **Command Prompt / Laragon Terminal**. |
| `git clone` gagal (`SSL certificate problem` / autentikasi ditolak) | Koneksi internet terputus, proxy kantor, atau perlu autentikasi GitHub. | Periksa jaringan/proxy (`git config --global --unset http.proxy`), perbarui Git for Windows, dan gunakan **Git Credential Manager** atau Personal Access Token saat diminta login. |
| `composer install` gagal: `requires php ^8.3` atau ekstensi `mbstring`/`fileinfo`/`pdo_mysql` hilang | Versi PHP aktif di Laragon di bawah `8.3` atau ekstensi belum dicentang. | Di Laragon: klik kanan -> **PHP -> Version** -> pilih **PHP 8.3+**, lalu centang `pdo_mysql`, `pdo_sqlite`, `mbstring`, `fileinfo`, `openssl`, `curl`, `zip` di **PHP -> Extensions**. |
| `composer install` gagal: `Allowed memory size of ... bytes exhausted` | Batas memori PHP CLI terlalu kecil saat mengunduh paket Composer. | Jalankan `php -d memory_limit=-1 C:\laragon\bin\composer\composer.phar install` atau naikkan `memory_limit = 512M` di `php.ini`. |
| Error Vite saat `npm run build` / `npm run dev` (`SyntaxError` atau versi Node tidak cocok) | Versi Node.js terpasang di bawah syarat Vite 8 (`^20.19.0` atau `>=22.12.0`). | Perbarui Node.js ke versi **20.19+ / 22 LTS** dari `nodejs.org`, buka ulang PowerShell, hapus `node_modules` (`Remove-Item -Recurse -Force node_modules`), lalu jalankan `npm install`. |
| `npm install` gagal (`ERESOLVE` / network timeout / `EPERM`) | Cache npm rusak, file terkunci antivirus/editor, atau jaringan tidak stabil. | Tutup editor sebentar, jalankan `npm cache clean --force`, lalu ulangi `npm install`. |
| `No application encryption key has been specified` (`MissingAppKeyException`) | File `.env` baru disalin dari `.env.example` dan `APP_KEY` masih kosong. | Jalankan `php artisan key:generate`, lalu jalankan `php artisan config:clear`. |
| `could not find driver` (`PDOException`) di aplikasi atau `php artisan test` | Ekstensi `pdo_mysql` (aplikasi) atau `pdo_sqlite` (PHPUnit) belum aktif pada PHP CLI atau Apache/Nginx Laragon. | Aktifkan `extension=pdo_mysql` dan `extension=pdo_sqlite` melalui **Laragon -> PHP -> Extensions** (atau edit `php.ini`), lalu restart Laragon. |

### B. Error Database MySQL & Migrasi Laravel

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `SQLSTATE[HY000] [2002] No connection could be made because the target machine actively refused it` | Layanan **MySQL** di Laragon belum dinyalakan atau port bukan `3306`. | Buka Laragon, klik **Start All**, dan pastikan MySQL berjalan di port `3306` serta `.env` berisi `DB_HOST=127.0.0.1`. |
| MySQL Laragon gagal Start (bentrok port `3306`) | Layanan MySQL lain (XAMPP atau MySQL Service Windows) sedang memakai port `3306`. | Buka `services.msc`, hentikan service `MySQL` lain, lalu klik **Start All** ulang di Laragon. |
| `mysql` CLI gagal terhubung saat memakai `localhost` | Klien MySQL Windows mencoba soket/IPv6 `::1` yang berbeda dari port IPv4 Laragon. | Selalu gunakan `127.0.0.1`: `mysql -h 127.0.0.1 -P 3306 -u root` dan `DB_HOST=127.0.0.1` di `.env`. |
| `SQLSTATE[HY000] [1049] Unknown database 'simpeg_kms'` | Database `simpeg_kms` belum dibuat di MySQL Laragon. | Buat database lewat HeidiSQL atau jalankan `mysql -h 127.0.0.1 -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS simpeg_kms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"`. |
| `SQLSTATE[HY000] [1045] Access denied for user 'root'@'127.0.0.1'` | Password MySQL pada Laragon Anda tidak kosong, sementara `.env` masih `DB_PASSWORD=`. | Isi `DB_USERNAME` dan `DB_PASSWORD` di `.env` sesuai kredensial MySQL Laragon Anda, lalu jalankan `php artisan config:clear`. |
| `SQLSTATE[42S02]: Base table or view not found` | Tabel belum dimigrasi atau `.env` masih memakai `DB_CONNECTION=sqlite`. | Pastikan `.env` memakai `DB_CONNECTION=mysql` dan `DB_DATABASE=simpeg_kms`, lalu jalankan `php artisan migrate:fresh --seed`. |
| `SQLSTATE[23000]: Integrity constraint violation` saat hapus/simpan | Ada data duplikat (`nip`/`email`/`code` unik) atau mencoba menghapus unit yang masih punya pegawai. | Gunakan NIP/email/kode unit unik, atau pindahkan pegawai sebelum menghapus unit. |

### C. Error Vite, Inertia.js, Ziggy, Session, Port & Storage

| Pesan / Gejala Error | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| `Vite manifest not found at: public/build/manifest.json` (`ViteException`) | `npm run build` belum pernah dijalankan dan dev server `npm run dev` tidak aktif. | Jalankan `npm run build` di folder proyek (atau nyalakan `npm run dev` saat pengembangan). |
| Halaman blank putih atau gagal memuat CSS/JS setelah menutup `npm run dev` | File `public\hot` tertinggal sehingga Laravel tetap mengarahkan browser ke `localhost:5173`. | Jalankan `Remove-Item public\hot -ErrorAction SilentlyContinue` lalu `npm run build`, kemudian refresh browser (`Ctrl + Shift + R`). |
| `Failed to listen on 127.0.0.1:8000` saat `php artisan serve` | Port `8000` sudah dipakai aplikasi atau jendela PowerShell lain. | Tutup proses lama atau jalankan di port lain: `php artisan serve --port=8001`. |
| `419 Page Expired` (`TokenMismatchException`) saat mengirim formulir | Token CSRF sesi browser kedaluwarsa atau `SESSION_DRIVER=database` belum siap. | Pastikan `SESSION_DRIVER=file` di `.env`, jalankan `php artisan optimize:clear`, lalu refresh halaman. |
| `Ziggy error: route '...' is not in the route list` | Cache rute Laravel usang atau rute belum dimuat ulang oleh browser. | Jalankan `php artisan route:clear` lalu muat ulang browser. |
| `The stream or file "storage/logs/laravel.log" could not be opened` | Folder `storage\` belum memiliki izin tulis atau file log terkunci. | Periksa hak akses folder `storage` dan `bootstrap\cache` agar bisa ditulis. |
| `php artisan storage:link` gagal atau file yang diunggah gagal diunduh (`404`) | Windows membatasi pembuatan symlink atau tautan `public\storage` belum dibuat. | Aktifkan **Developer Mode** di Windows Settings (atau buka PowerShell **Run as Administrator**), lalu jalankan `php artisan storage:link`. |

### D. Error per Modul Aplikasi (Dashboard, Pegawai, Dokumen, Evaluasi, Unit)

| Modul | Gejala Error / Masalah | Penyebab & Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| **Dashboard (`/dashboard`)** | Grafik Recharts tidak muncul / tinggi `0`, KPI `0%`, atau filter status kosong | Pastikan `npm run build` terbaru sudah jalan, `php artisan migrate:fresh --seed` sudah dieksekusi, dan klik `"Tampilkan Semua Pegawai"` jika filter status kosong. |
| **Data Pegawai (`/employees`)** | `400 InvalidFilterQuery` / `InvalidSortQuery` dari Spatie Query Builder | Gunakan hanya filter resmi (`search`, `unit_id`, `education_grade`, `functional_position`, `status`, `retirement`) dan sort resmi (`name`, `nip`, `education_grade`, `birth_date`, `status`), atau klik **Reset Filter**. |
| **Form Pegawai (`/employees/create`, `/edit`)** | Error validasi NIP/email duplikat, tanggal lahir, atau `Data truncated` | Gunakan NIP 18 digit dan email unik, isi tanggal lahir sebelum hari ini, dan pilih jenjang/jabatan/status langsung dari dropdown. |
| **Repositori Dokumen (`/employees/{id}`)** | `"Berkas harus berformat PDF, JPG, JPEG, atau PNG"` atau `"Ukuran berkas maksimal 5 MB"` / error `413` | Gunakan file PDF/JPG/PNG di bawah 5 MB dan pastikan `upload_max_filesize = 10M` & `post_max_size = 12M` di `php.ini` Laragon. |
| **Evaluasi (`/employees/{id}`)** | Gagal simpan evaluasi atau skor ditolak | Pastikan keempat skor (`target_achievement`, `workload_score`, `performance_score`, `competency_score`) bernilai `0` sampai `100` dan `period` serta `competency_summary` terisi. |
| **Unit & Kapasitas (`/units`)** | Error merah `"Unit ... tidak dapat dihapus karena masih memiliki pegawai terdaftar"` | Proteksi relasi `restrictOnDelete()`. Pindahkan semua pegawai di unit tersebut ke unit lain lewat menu **Data Pegawai -> Edit**, lalu ulangi hapus unit. |
| **Reset Data Demo** | Data uji coba sudah berantakan saat simulasi | Jalankan `php artisan migrate:fresh --seed` untuk mengembalikan 5 unit, 25 pegawai, 84 dokumen, dan 35 evaluasi awal. |
