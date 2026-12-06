# Dokumentasi Lengkap SIMPEG KMS (Sistem Informasi Kepegawaian & Executive Monitoring Dashboard)

Panduan ini menjelaskan aplikasi **SIMPEG KMS (MVP v1)** secara menyeluruh dari nol hingga siap dijalankan di komputer lokal maupun server daring. Bahasanya disusun agar mudah diikuti oleh pimpinan institusi, operator kepegawaian (HR/SDM), maupun pengembang baru.

---

## Daftar Isi
1. [Tujuan Sistem dan Konsep Utama](#1-tujuan-sistem-dan-konsep-utama)
2. [Panduan Penggunaan Aplikasi per Halaman](#2-panduan-penggunaan-aplikasi-per-halaman)
3. [Alur Kerja dan Cara Sistem Bekerja](#3-alur-kerja-dan-cara-sistem-bekerja)
4. [Struktur Database MySQL dan Kamus Data](#4-struktur-database-mysql-dan-kamus-data)
5. [Peta Folder dan Daftar Rute Aplikasi](#5-peta-folder-dan-daftar-rute-aplikasi)
6. [Alasan Pemilihan Teknologi](#6-alasan-pemilihan-teknologi)
7. [Panduan Instalasi Lokal (Windows & macOS Tahoe)](#7-panduan-instalasi-lokal-windows--macos-tahoe)
8. [Panduan Deploy ke Internet (Produksi)](#8-panduan-deploy-ke-internet-produksi)
9. [Troubleshooting Umum](#9-troubleshooting-umum)

---

## 1. Tujuan Sistem dan Konsep Utama

**SIMPEG KMS** (*Knowledge Management & Staffing System*) menggabungkan pengelolaan data administratif pegawai dengan papan pemantauan pimpinan (*executive monitoring dashboard*) berbasis **MySQL**.

### Masalah yang Diselesaikan
1. **Memantau Keseimbangan SDM per Unit:** Pimpinan dapat melihat langsung unit/fakultas mana yang mengalami kekurangan tenaga kerja atau kelebihan beban dibanding kapasitas idealnya (`ideal_capacity`).
2. **Peringatan Dini Pensiun (Kaderisasi):** Sistem otomatis menghitung tanggal pensiun setiap pegawai berdasarkan tanggal lahir (`birth_date`) dan Batas Usia Pensiun (`retirement_age`: 60 tahun untuk Staf/Tendik, 65 tahun untuk Dosen, 70 tahun untuk Guru Besar). Pegawai dengan sisa masa pengabdian 5 tahun atau kurang langsung ditandai untuk persiapan regenerasi.
3. **Pemantauan Beban Kerja dan Kinerja:** Setiap pegawai dievaluasi per periode (misalnya `2026-S1`) berdasarkan 4 indikator skor 0 sampai 100: Pencapaian Target, Beban Kerja (*Workload*), Kinerja (*Performance*), dan Kompetensi (*Competency*).
4. **Arsip Dokumen Model Repositori (*Repository Document*):**
   - Pada model *living document*, file lama terus ditimpa saat diedit sehingga riwayat perubahan hilang.
   - Pada model **Repository Document** di SIMPEG KMS, setiap perubahan penting (misalnya penambahan anak ke-2 pada Kartu Keluarga atau SK kenaikan jabatan baru) disimpan sebagai catatan arsip baru (*snapshot*) beserta tanggal pencatatan, catatan perubahan, dan berkas unggahan opsional. Riwayat arsip sebelumnya tetap terjaga rapi.

### Peran Pengguna Target
- **Pimpinan Institusi (Rektorat / Dekanat / Direksi):** Membuka Dashboard Eksekutif untuk membaca kondisi unit, grafik komposisi kualifikasi, daftar pegawai mendekati pensiun, dan pegawai berstatus `Perlu Perhatian`.
- **Admin SDM / Kepegawaian:** Mengelola direktori pegawai, memperbarui data keluarga/unit/tupoksi, mengunggah catatan dokumen repositori, menginput skor evaluasi periodik, dan mengatur kapasitas ideal unit.

---

## 2. Panduan Penggunaan Aplikasi per Halaman

### A. Dashboard Eksekutif (`/dashboard`)
Halaman utama bagi pengambil keputusan, berisi:
- **4 Kartu Indikator Utama (KPI):**
  1. **Total Pegawai Aktif:** Menampilkan jumlah pegawai aktif beserta ringkasan total pegawai terdaftar, cuti, dan pensiun.
  2. **Rata-rata Kinerja & Target:** Nilai rata-rata kinerja dan pencapaian target dari evaluasi terbaru seluruh pegawai aktif.
  3. **Mendekati Pensiun (<= 5 Thn):** Jumlah pegawai aktif yang memasuki masa persiapan pensiun. Jika diklik, langsung membuka daftar pegawai yang sudah tersaring khusus pegawai mendekati pensiun.
  4. **Unit Overload:** Jumlah unit dengan jumlah pegawai aktif melebihi `ideal_capacity`, disertai catatan jumlah unit yang kekurangan SDM. Jika diklik, langsung menuju halaman Unit & Kapasitas.
- **4 Grafik Visualisasi (`recharts`):**
  1. *Keseimbangan SDM per Unit (Eksisting vs Kapasitas Ideal):* Membandingkan jumlah pegawai aktif (biru) terhadap target kapasitas ideal (abu-abu slate) pada setiap unit.
  2. *Proyeksi Pegawai Pensiun 5 Tahun ke Depan:* Menampilkan berapa pegawai yang pensiun pada tiap tahun kalender mendatang; saat kursor diarahkan ke batang grafik, daftar nama pegawainya ikut tampil di tooltip.
  3. *Komposisi Jenjang Pendidikan:* Grafik horizontal jumlah pegawai berpendidikan `D3`, `S1`, `S2`, dan `S3`.
  4. *Sebaran Jabatan Fungsional:* Grafik batang mulai dari `Staf/Tendik`, `Asisten Ahli`, `Lektor`, `Lektor Kepala`, hingga `Guru Besar`.
- **Tabel Ringkas Monitoring SDM (dengan Filter Status & Pagination):**
  - Pegawai berstatus `Perlu Perhatian` otomatis diletakkan di urutan teratas agar segera terlihat pimpinan.
  - Dilengkapi tombol filter cepat (`Semua`, `Perlu Perhatian`, `On Track`, `Selesai`) dan pagination 8 baris per halaman.

### B. Direktori & Data Pegawai (`/employees`)
Halaman manajemen SDM penuh (CRUD):
- **Pencarian & Filter Bertingkat:** Cari berdasarkan Nama, NIP, atau Email; saring berdasarkan Unit Penempatan, Jenjang Pendidikan, Jabatan Fungsional, serta tombol fokus `Mendekati Pensiun (<= 5 Tahun)` dan pengurutan (`Nama A-Z`, `Nama Z-A`, `Usia Tertua`, `Usia Termuda`, `Pendidikan`).
- **Tambah & Edit Pegawai (`/employees/create` dan `/employees/{id}/edit`):**
  - Formulir terbagi menjadi 3 bagian: (1) Identitas & Keluarga (termasuk No. KK dan Jumlah Anak), (2) Penempatan Unit, Jabatan & Batas Usia Pensiun (otomatis mengisi 60/65/70 saat jabatan dipilih, dan tetap bisa disesuaikan manual), dan (3) Deskripsi Tupoksi.
  - Tersedia kotak **Prakiraan Pensiun Otomatis** yang menghitung tanggal dan sisa tahun pensiun secara langsung saat mengisi tanggal lahir dan batas usia pensiun.
- **Hapus Pegawai:** Menggunakan dialog konfirmasi modal (dapat ditutup dengan tombol `Escape`).

### C. Detail Pegawai (`/employees/{id}`)
Memiliki 3 tab terpisah untuk menjaga tampilan tetap fokus:
1. **Tab 1: Profil & Prediksi Pensiun:** Menampilkan seluruh data identitas, No. KK, jumlah anak, jabatan, tupoksi lengkap, dan panel khusus Prediksi Masa Pensiun (BUP, estimasi tanggal pensiun, sisa tahun pengabdian).
2. **Tab 2: Repositori Dokumen:** Berisi tombol `"Catat Pembaruan Dokumen"` untuk menyimpan arsip (`Kartu Keluarga`, `Ijazah`, `SK Jabatan`, `Sertifikat Kompetensi`), catatan perubahan, tanggal pencatatan, serta unggah berkas opsional (`PDF/JPG/PNG`, maksimal 5 MB) yang bisa diunduh kembali kapan saja.
3. **Tab 3: Evaluasi & Progres:** Berisi tombol `"Input Evaluasi Baru"` untuk mencatat skor target, beban kerja, kinerja, kompetensi, status progres, serta ringkasan narasi pimpinan, diikuti riwayat evaluasi antar periode.

### D. Unit Kerja & Kapasitas SDM (`/units`)
Halaman untuk mengelola unit/fakultas/biro beserta `ideal_capacity`:
- Menampilkan ringkasan total unit serta jumlah unit berstatus `Normal`, `Kekurangan`, dan `Overload`.
- Dilengkapi pencarian unit, pagination 10 baris per halaman, serta modal Tambah/Edit dan Hapus Unit.
- **Proteksi Data:** Sistem otomatis menolak penghapusan unit apabila di unit tersebut masih ada pegawai terdaftar, agar data kepegawaian tidak kehilangan relasi unitnya.

---

## 3. Alur Kerja dan Cara Sistem Bekerja

### A. Diagram Alur Penggunaan (Flowchart)

```mermaid
flowchart TD
    A["Buka Aplikasi SIMPEG KMS"] --> B["Dashboard Eksekutif (/dashboard)"]
    B --> C{"Pilih Kebutuhan"}
    C -->|"Pantau KPI & Grafik"| D["Lihat 4 KPI, 4 Grafik Recharts, dan Tabel Monitoring"]
    D -->|"Klik KPI Pensiun"| E["Daftar Pegawai Terfilter Pensiun <= 5 Tahun"]
    C -->|"Kelola Pegawai"| F["Halaman Data Pegawai (/employees)"]
    F --> G["Cari / Filter via Spatie Query Builder"]
    F --> H["Tambah atau Edit Pegawai (/employees/create, /edit)"]
    F --> I["Detail Pegawai (/employees/{id})"]
    I --> J["Tab 1: Profil & Prediksi Pensiun"]
    I --> K["Tab 2: Repositori Dokumen & Upload Berkas"]
    I --> L["Tab 3: Riwayat & Input Evaluasi"]
    C -->|"Atur Kapasitas Unit"| M["Halaman Unit & Kapasitas (/units)"]
    M --> N["Hitung Status Otomatis: Normal, Kekurangan, Overload"]
```

### B. Alur Teknis Request (Laravel + Inertia.js + MySQL)

```mermaid
sequenceDiagram
    participant Browser as "Browser (React + Inertia)"
    participant Route as "Laravel Router & Controller"
    participant Model as "Eloquent Model & Query Builder"
    participant MySQL as "Database MySQL (simpeg_kms)"

    Browser->>Route: "Klik menu atau kirim filter/form"
    Route->>Model: "Validasi FormRequest / Jalankan QueryBuilder"
    Model->>MySQL: "Query SQL terstruktur (JOIN, filter, paginate)"
    MySQL-->>Model: "Data baris unit, pegawai, dokumen, evaluasi"
    Model-->>Route: "Hitung accessor pensiun & format via Resource"
    Route-->>Browser: "Kirim JSON Inertia (tanpa reload penuh)"
    Browser-->>Browser: "Render halaman React + tampilkan toast Sonner"
```

---

## 4. Struktur Database MySQL dan Kamus Data

Database bernama **`simpeg_kms`** berisi 4 tabel relasional utama (ditambah tabel standar Laravel seperti `users`, `cache`, dan `jobs`).

### Diagram Relasi Database (ERD)

```mermaid
erDiagram
    UNITS ||--o{ EMPLOYEES : "memiliki"
    EMPLOYEES ||--o{ EMPLOYEE_DOCUMENTS : "mengarsipkan"
    EMPLOYEES ||--o{ EMPLOYEE_EVALUATIONS : "memiliki_riwayat"

    UNITS {
        bigint id PK
        string code UK
        string name
        int ideal_capacity
        text description
        timestamp created_at
        timestamp updated_at
    }
    EMPLOYEES {
        bigint id PK
        bigint unit_id FK
        string nip UK
        string name
        string email UK
        date birth_date
        string family_card_number
        smallint children_count
        enum education_grade
        enum functional_position
        text tupoksi
        tinyint retirement_age
        enum status
        timestamp created_at
        timestamp updated_at
    }
    EMPLOYEE_DOCUMENTS {
        bigint id PK
        bigint employee_id FK
        enum category
        string title
        string file_path
        text change_note
        date recorded_at
        timestamp created_at
        timestamp updated_at
    }
    EMPLOYEE_EVALUATIONS {
        bigint id PK
        bigint employee_id FK
        string period
        tinyint target_achievement
        tinyint workload_score
        tinyint performance_score
        tinyint competency_score
        text competency_summary
        enum progress_status
        timestamp created_at
        timestamp updated_at
    }
```

### Kamus Data & Aturan Bisnis

1. **Tabel `units`**
   - `code` (`varchar(20)`, unik): Singkatan unit, misalnya `FTI`, `FEB`, `FKIP`, `FH`, `BAAK`.
   - `name` (`varchar(150)`): Nama lengkap unit atau fakultas.
   - `ideal_capacity` (`int unsigned`): Batas jumlah pegawai aktif ideal.
   - **Rumus Status Kapasitas (`Unit::resolveCapacityStatus`):**
     - `Overload`: `pegawai_aktif > ideal_capacity`
     - `Kekurangan`: `pegawai_aktif < ceil(ideal_capacity * 0.8)` (di bawah 80% kapasitas ideal)
     - `Normal`: di antara 80% sampai 100% kapasitas ideal.

2. **Tabel `employees`**
   - Relasi ke `units` menggunakan `restrictOnDelete()` (unit tidak bisa terhapus jika masih punya pegawai).
   - `education_grade`: Pilihan `D3`, `S1`, `S2`, `S3`.
   - `functional_position`: Pilihan `Staf/Tendik`, `Asisten Ahli`, `Lektor`, `Lektor Kepala`, `Guru Besar`.
   - `status`: Pilihan `Aktif`, `Cuti`, `Pensiun`.
   - **Atribut Kalkulasi Otomatis (Model Accessor):**
     - `retirement_date`: `birth_date + retirement_age tahun`
     - `years_to_retirement`: Selisih hari dari hari ini ke `retirement_date` dibagi `365.25` (dibulatkan 1 desimal, minimum `0`)
     - `is_near_retirement`: Bernilai `true` jika `status === 'Aktif'` dan `years_to_retirement <= 5.0`.

3. **Tabel `employee_documents`**
   - Relasi ke `employees` menggunakan `cascadeOnDelete()`.
   - `category`: `Kartu Keluarga`, `Ijazah`, `SK Jabatan`, `Sertifikat Kompetensi`.
   - `file_path` (`nullable`): Lokasi berkas di `storage/app/public/employee-documents/{employee_id}/`. Boleh kosong untuk catatan arsip fisik/data awal seeder.

4. **Tabel `employee_evaluations`**
   - Relasi ke `employees` menggunakan `cascadeOnDelete()`.
   - Keempat skor (`target_achievement`, `workload_score`, `performance_score`, `competency_score`) bernilai bilangan bulat `0` sampai `100`.
   - `progress_status`: `On Track`, `Perlu Perhatian`, `Selesai`.

### Data Contoh Bawaan (`DatabaseSeeder`)
Saat menjalankan `php artisan migrate:fresh --seed`, sistem mengisi data realistis kampus Indonesia:
- **5 Unit:** `FTI` (8 aktif vs ideal 6 = `Overload`), `FEB` (6 aktif vs ideal 6 = `Normal`), `FKIP` (4 aktif + 1 cuti vs ideal 5 = `Normal`), `FH` (3 aktif vs ideal 6 = `Kekurangan`), `BAAK` (3 aktif vs ideal 3 = `Normal`).
- **25 Pegawai:** 24 `Aktif`, 1 `Cuti`; 5 pegawai aktif dirancang pensiun dalam rentang 1 sampai 4 tahun ke depan.
- **84 Catatan Dokumen:** Mencakup Ijazah, SK Jabatan, Sertifikat Kompetensi, dan pembaruan Kartu Keluarga (seperti `"Update KK penambahan anak ke-2"`).
- **35 Catatan Evaluasi:** Seluruh 25 pegawai pada periode `2026-S1` ditambah 10 riwayat historis periode `2025-S2`.

---

## 5. Peta Folder dan Daftar Rute Aplikasi

### Struktur File Utama
- `app/Models/`: `Unit.php`, `Employee.php`, `EmployeeDocument.php`, `EmployeeEvaluation.php`
- `app/Http/Controllers/`: `DashboardController.php`, `EmployeeController.php`, `EmployeeDocumentController.php`, `EmployeeEvaluationController.php`, `UnitController.php`
- `app/Http/Requests/`: 6 Form Request validasi input berbahasa Indonesia
- `app/Http/Resources/`: 4 Eloquent Resource (`UnitResource`, `EmployeeResource`, `EmployeeDocumentResource`, `EmployeeEvaluationResource`)
- `resources/js/Layouts/AppLayout.jsx`: Kerangka navigasi sidebar navy persisten (*sticky* saat scroll), laci mobile, dan footer
- `resources/js/Components/ui/`: Komponen modular (`Button`, `Badge`, `Modal`, `FormField`, `EmptyState`, `AvatarInitials`, `ProgressBar`, `Pagination`)
- `resources/js/Pages/`: `Dashboard/Index.jsx`, `Employees/Index.jsx`, `Employees/Form.jsx`, `Employees/Show.jsx`, `Units/Index.jsx`
- `tests/Feature/SimpegKmsTest.php`: Pengujian otomatis untuk seluruh halaman, filter, CRUD, upload berkas, dan proteksi unit

### Rute Web (`routes/web.php`)
- `GET /` -> diarahkan ke `/dashboard`
- `GET /dashboard` (`dashboard`) -> Halaman Dashboard Eksekutif
- `GET /employees` (`employees.index`) -> Direktori Pegawai (search, filter, sort, pagination)
- `GET /employees/create` (`employees.create`) -> Form Tambah Pegawai
- `POST /employees` (`employees.store`) -> Simpan Pegawai Baru
- `GET /employees/{employee}` (`employees.show`) -> Detail Pegawai (3 tab)
- `GET /employees/{employee}/edit` (`employees.edit`) -> Form Edit Pegawai
- `PUT/PATCH /employees/{employee}` (`employees.update`) -> Perbarui Pegawai
- `DELETE /employees/{employee}` (`employees.destroy`) -> Hapus Pegawai
- `POST /employees/{employee}/documents` (`employees.documents.store`) -> Tambah Dokumen Repositori
- `GET /employees/{employee}/documents/{document}/download` (`employees.documents.download`) -> Unduh Berkas Dokumen
- `DELETE /employees/{employee}/documents/{document}` (`employees.documents.destroy`) -> Hapus Dokumen
- `POST /employees/{employee}/evaluations` (`employees.evaluations.store`) -> Simpan Evaluasi Baru
- `DELETE /employees/{employee}/evaluations/{evaluation}` (`employees.evaluations.destroy`) -> Hapus Evaluasi
- `GET /units` (`units.index`), `POST /units` (`units.store`), `PUT/PATCH /units/{unit}` (`units.update`), `DELETE /units/{unit}` (`units.destroy`)

---

## 6. Alasan Pemilihan Teknologi

| Komponen | Peran dalam Sistem | Analogi Sederhana |
| :--- | :--- | :--- |
| **Laravel 13 (PHP)** | Mengatur validasi formulir, aturan bisnis pensiun, proteksi data, dan koneksi ke MySQL. | Seperti kepala tata usaha yang memeriksa kelengkapan berkas sebelum masuk arsip resmi. |
| **Inertia.js + React** | Menghubungkan Laravel langsung ke komponen React tanpa perlu membangun REST API terpisah. | Seperti layanan satu pintu: perpindahan halaman cepat tanpa perlu muat ulang layar dari awal. |
| **Tailwind CSS v4** | Menjaga konsistensi tata letak, warna korporat, kontras teks, dan responsivitas layar HP hingga desktop. | Seperti pedoman desain interior kantor agar ruang rapat dan loket layanan tertata rapi. |
| **MySQL** | Menyimpan data relasional antar unit, pegawai, dokumen, dan evaluasi secara aman dan terstruktur. | Seperti lemari arsip terkunci dengan nomor indeks agar pencarian ribuan pegawai tetap cepat. |
| **Spatie Query Builder** | Menyederhanakan fitur cari, saring, dan urutkan pada URL tanpa menulis kode SQL kondisional panjang. | Seperti penyaring katalog buku berdasarkan pengarang, rak, dan tahun sekaligus. |
| **Tightenco Ziggy** | Membagikan nama rute Laravel ke JavaScript (`route('employees.show', id)`) agar URL tidak ditulis manual. | Seperti daftar ekstensi telepon internal yang otomatis cocok meski nomor ruang berubah. |
| **Recharts, Lucide & Sonner** | Menyajikan 4 grafik interaktif, ikon fungsional yang konsisten, serta notifikasi toast setiap aksi CRUD. | Seperti papan grafik rapat pimpinan disertai bel konfirmasi saat berkas tersimpan. |

---

## 7. Panduan Instalasi Lokal (Windows & macOS Tahoe)

Panduan instalasi lengkap dari pemasangan alat hingga menjalankan aplikasi secara lokal sudah dipisahkan per sistem operasi di dalam folder `docs/`:

- **Pengguna Windows (Laragon + MySQL):** Buka [docs/INSTALASI_WINDOWS.md](./docs/INSTALASI_WINDOWS.md)
- **Pengguna macOS Tahoe (Homebrew + DBngin):** Buka [docs/INSTALASI_MACOS_TAHOE.md](./docs/INSTALASI_MACOS_TAHOE.md)

Ringkasan alur instalasi di kedua platform:
1. Clone repositori: `git clone https://github.com/SAKATA-REPOSITORY/case-1-karyawan-kms.git`
2. Pasang dependensi: `composer install` dan `npm install`
3. Siapkan `.env` dari `.env.example` dengan `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_DATABASE=simpeg_kms`, `DB_USERNAME=root`
4. Siapkan aplikasi & database: `php artisan key:generate`, `php artisan storage:link`, `php artisan migrate:fresh --seed`, dan `npm run build`
5. Jalankan `php artisan serve` lalu buka `http://127.0.0.1:8000`

---

## 8. Panduan Deploy ke Internet (Produksi)

1. **Siapkan Lingkungan Server:**
   - Gunakan VPS (Ubuntu/Nginx) atau hosting yang mendukung **PHP 8.2+** (ekstensi `pdo_mysql`, `mbstring`, `fileinfo`, `openssl`, `tokenizer`), **MySQL 8**, **Composer**, dan **Node.js**.
2. **Atur `.env` Produksi dengan Aman:**
   - Ubah `APP_ENV=production` dan `APP_DEBUG=false`.
   - Isi `APP_URL` dengan alamat domain resmi ber-HTTPS (contoh: `https://simpeg.institusi.ac.id`).
   - Gunakan akun MySQL produksi dengan kata sandi kuat (hindari `root` kosong).
3. **Deploy Kode, Build Aset, dan Optimasi Laravel:**
   ```bash
   composer install --no-dev --optimize-autoloader
   npm ci
   npm run build
   php artisan storage:link
   php artisan migrate --force
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```
   *(Catatan: Jika ingin memasukkan data awal contoh ke server demo, jalankan `php artisan db:seed --force` satu kali saja. Untuk penggunaan institusi nyata, cukup jalankan `migrate --force` lalu input unit dan pegawai asli.)*
4. **Konfigurasi Web Server:**
   - Arahkan `DocumentRoot` Nginx atau Apache langsung ke folder **`public/`** di dalam proyek, bukan folder root proyek, agar file `.env` dan kode sumber terlindungi.
5. **HTTPS & Pencadangan Berkala:**
   - Aktifkan sertifikat SSL (HTTPS), misalnya dengan Certbot / Let's Encrypt.
   - Jadwalkan backup harian database MySQL (`mysqldump`) dan folder `storage/app/public/employee-documents` tempat file unggahan pegawai disimpan.

---

## 9. Troubleshooting Umum

*(Untuk kendala spesifik sistem operasi, lihat bagian Troubleshooting di [docs/INSTALASI_WINDOWS.md](./docs/INSTALASI_WINDOWS.md) atau [docs/INSTALASI_MACOS_TAHOE.md](./docs/INSTALASI_MACOS_TAHOE.md).)*

| Gejala | Penyebab Umum | Solusi Cepat |
| :--- | :--- | :--- |
| `mysql` CLI gagal konek pada `localhost` di Windows atau macOS DBngin | Klien MySQL mencoba soket lokal (`mysql.sock`), sedangkan Laragon/DBngin memakai TCP port `3306`. | Selalu isi `DB_HOST=127.0.0.1` di `.env` dan gunakan `mysql -h 127.0.0.1 -P 3306 -u root`. |
| `zsh: command not found: brew` di macOS Tahoe | Path Homebrew belum ditambahkan ke profil `~/.zshrc`. | Jalankan `echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zshrc` lalu buka ulang Terminal. |
| Port `3306` di DBngin gagal Start (merah) | Sudah ada layanan MySQL lain (misalnya dari Homebrew `brew services`) yang memakai port `3306`. | Hentikan MySQL lain dengan `brew services stop mysql`, lalu klik Start kembali di DBngin. |
| Tampilan tidak berubah setelah mengedit file `.jsx` atau `.css` | Browser masih membaca hasil build lama atau `npm run dev` belum jalan. | Jalankan `npm run build` (atau `npm run dev` saat coding), lalu refresh halaman. |
| File dokumen yang baru diunggah tidak bisa diunduh (`404`) | Tautan simbolis `public/storage` belum dibuat. | Jalankan `php artisan storage:link`. |
| Unit gagal dihapus dengan pesan error merah | Di dalam unit tersebut masih ada pegawai terdaftar (`restrictOnDelete`). | Pindahkan atau edit unit penempatan pegawai terlebih dahulu di menu Data Pegawai, baru hapus unitnya. |
| Ingin mengembalikan data demo ke kondisi awal | Data uji coba sudah banyak diubah atau dihapus saat demo. | Jalankan `php artisan migrate:fresh --seed` untuk mereset database ke 5 unit dan 25 pegawai awal. |
