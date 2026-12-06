# Dokumentasi Lengkap SIMPEG KMS (Sistem Informasi Kepegawaian & Executive Monitoring Dashboard)

Panduan ini menjelaskan aplikasi **SIMPEG KMS (MVP v1)** secara menyeluruh dari nol hingga siap dijalankan di komputer lokal maupun server daring. Bahasanya disusun agar mudah diikuti oleh pimpinan institusi, operator kepegawaian (HR/SDM), maupun pengembang baru.

---

## Daftar Isi
1. [Tujuan Sistem dan Konsep Utama](#1-tujuan-sistem-dan-konsep-utama)
2. [Panduan Penggunaan Aplikasi per Modul (beserta Error & Troubleshooting)](#2-panduan-penggunaan-aplikasi-per-modul-beserta-error--troubleshooting)
3. [Alur Kerja dan Cara Sistem Bekerja](#3-alur-kerja-dan-cara-sistem-bekerja)
4. [Struktur Database MySQL dan Kamus Data](#4-struktur-database-mysql-dan-kamus-data)
5. [Peta Folder dan Daftar Rute Aplikasi](#5-peta-folder-dan-daftar-rute-aplikasi)
6. [Alasan Pemilihan Teknologi](#6-alasan-pemilihan-teknologi)
7. [Panduan Instalasi Lokal (Windows & macOS Tahoe)](#7-panduan-instalasi-lokal-windows--macos-tahoe)
8. [Panduan Deploy ke Internet (Produksi)](#8-panduan-deploy-ke-internet-produksi)
9. [Troubleshooting Umum & Infrastruktur Sistem](#9-troubleshooting-umum--infrastruktur-sistem)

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

## 2. Panduan Penggunaan Aplikasi per Modul (beserta Error & Troubleshooting)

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

**Kemungkinan Error & Troubleshooting Modul Dashboard (`/dashboard`):**

| Gejala Error / Masalah | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| Grafik Recharts tidak muncul, tinggi nol, atau terpotong di layar kecil | Pembungkus grafik kehilangan kelas `min-w-0` / tinggi tetap, atau bundel Vite belum dibangun. | Jalankan `npm run build` lalu muat ulang browser (`Ctrl+Shift+R` / `Cmd+Shift+R`). |
| Angka KPI rata-rata kinerja & target tampil `0%` atau grafik proyeksi pensiun kosong | Tabel masih kosong (seeder belum dijalankan) atau belum ada evaluasi pada pegawai berstatus `Aktif`. | Jalankan `php artisan migrate:fresh --seed` untuk data demo, atau input evaluasi pegawai di tab Evaluasi & Progres. |
| Halaman Error 500 `SQLSTATE[42S02]: Base table or view not found` | Tabel database MySQL belum dibuat atau `.env` belum mengarah ke database `simpeg_kms`. | Pastikan `DB_DATABASE=simpeg_kms` di `.env`, lalu jalankan `php artisan migrate:fresh --seed`. |
| Tabel Monitoring menampilkan `"Tidak ada pegawai berstatus ..."` | Filter status tertentu (misal `Selesai`) sedang aktif namun tidak ada pegawai aktif berstatus tersebut. | Klik tombol `"Tampilkan Semua Pegawai"` atau pilih filter `"Semua"`. |
| Angka jumlah pegawai di KPI berbeda dengan total data di tabel Pegawai | KPI `Total Pegawai Aktif` hanya menghitung pegawai berstatus `Aktif`, sedangkan pegawai `Cuti` dan `Pensiun` dipisahkan di sub-teks. | Ini perilaku normal; cek keterangan di bawah angka KPI atau buka `/employees` untuk seluruh status. |

### B. Direktori & Data Pegawai (`/employees`)
Halaman manajemen SDM penuh (CRUD):
- **Pencarian & Filter Bertingkat:** Cari berdasarkan Nama, NIP, atau Email; saring berdasarkan Unit Penempatan, Jenjang Pendidikan, Jabatan Fungsional, serta tombol fokus `Mendekati Pensiun (<= 5 Tahun)` dan pengurutan (`Nama A-Z`, `Nama Z-A`, `Usia Tertua`, `Usia Termuda`, `Pendidikan`).
- **Tambah & Edit Pegawai (`/employees/create` dan `/employees/{id}/edit`):**
  - Formulir terbagi menjadi 3 bagian: (1) Identitas & Keluarga (termasuk No. KK dan Jumlah Anak), (2) Penempatan Unit, Jabatan & Batas Usia Pensiun (otomatis mengisi 60/65/70 saat jabatan dipilih, dan tetap bisa disesuaikan manual), dan (3) Deskripsi Tupoksi.
  - Tersedia kotak **Prakiraan Pensiun Otomatis** yang menghitung tanggal dan sisa tahun pensiun secara langsung saat mengisi tanggal lahir dan batas usia pensiun.
- **Hapus Pegawai:** Menggunakan dialog konfirmasi modal (dapat ditutup dengan tombol `Escape`).

**Kemungkinan Error & Troubleshooting Modul Data Pegawai (`/employees`):**

| Gejala Error / Masalah | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| Halaman `/employees` blank putih saat dibuka tanpa parameter filter | `filters` terkirim sebagai array kosong `[]` sehingga JS membaca `Array.prototype.sort` sebagai fungsi initializer `useState`. | Pastikan `EmployeeController@index` mengembalikan `filters` sebagai objek asosiatif dan `Employees/Index.jsx` sudah di-build ulang via `npm run build`. |
| Error `400 Bad Request` (`InvalidFilterQuery` / `InvalidSortQuery`) | Parameter URL `filter[...]` atau `sort=` memakai nama kolom yang tidak diizinkan oleh `spatie/laravel-query-builder`. | Gunakan hanya filter resmi (`search`, `unit_id`, `education_grade`, `functional_position`, `status`, `retirement`) dan sort (`name`, `nip`, `education_grade`, `birth_date`, `status`), atau klik `"Reset Filter"`. |
| Gagal simpan: `"NIP tersebut sudah terdaftar"` atau `"Email tersebut sudah digunakan pegawai lain"` | Aturan validasi unik di `StoreEmployeeRequest` / `UpdateEmployeeRequest` menolak NIP atau email duplikat. | Periksa apakah pegawai sudah ada di direktori, atau gunakan NIP dan alamat email institusi yang unik. |
| Gagal simpan: `"Tanggal lahir harus sebelum hari ini"` atau pesan wajib isi lainnya | Input wajib ada yang kosong, jumlah anak bernilai negatif, atau tanggal lahir diisi tanggal hari ini / masa depan. | Lengkapi seluruh bidang bertanda `*`, isi jumlah anak minimal `0`, dan pastikan tanggal lahir sebelum hari ini. |
| Gagal simpan: `Data truncated` / nilai pilihan ditolak database | Nilai `education_grade`, `functional_position`, atau `status` tidak cocok dengan daftar `enum` di migrasi. | Pilih opsi resmi langsung dari menu dropdown pada formulir (`D3/S1/S2/S3`, jabatan fungsional, dan status). |
| Daftar pegawai kosong saat membuka tautan `Mendekati Pensiun` | Tidak ada pegawai berstatus `Aktif` dengan sisa masa pengabdian `<= 5` tahun, atau semua pegawai senior berstatus `Pensiun`. | Klik `"Reset Filter"` untuk melihat seluruh pegawai, atau cek `birth_date` dan `retirement_age` pegawai. |
| Foto profil tampil sebagai ikon siluet abu-abu | Komputer sedang offline atau akses ke CDN foto placeholder (`randomuser.me`) diblokir jaringan. | Periksa koneksi internet jika ingin foto eksternal tampil; fallback siluet SVG menjaga UI tidak rusak saat offline. |

### C. Detail Pegawai (`/employees/{id}`)
Memiliki 3 tab terpisah untuk menjaga tampilan tetap fokus:
1. **Tab 1: Profil & Prediksi Pensiun:** Menampilkan seluruh data identitas, No. KK, jumlah anak, jabatan, tupoksi lengkap, dan panel khusus Prediksi Masa Pensiun (BUP, estimasi tanggal pensiun, sisa tahun pengabdian).
2. **Tab 2: Repositori Dokumen:** Berisi tombol `"Catat Pembaruan Dokumen"` untuk menyimpan arsip (`Kartu Keluarga`, `Ijazah`, `SK Jabatan`, `Sertifikat Kompetensi`), catatan perubahan, tanggal pencatatan, serta unggah berkas opsional (`PDF/JPG/PNG`, maksimal 5 MB) yang bisa diunduh kembali kapan saja.
3. **Tab 3: Evaluasi & Progres:** Berisi tombol `"Input Evaluasi Baru"` untuk mencatat skor target, beban kerja, kinerja, kompetensi, status progres, serta ringkasan narasi pimpinan, diikuti riwayat evaluasi antar periode.

**Kemungkinan Error & Troubleshooting Modul Detail Pegawai, Dokumen & Evaluasi (`/employees/{id}`):**

| Sub-Modul | Gejala Error / Masalah | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- | :--- |
| Profil & Pensiun | Sisa tahun pensiun `0` atau tanggal pensiun tidak sesuai | `birth_date` atau `retirement_age` (batas valid `50` sampai `75`) belum tepat. | Klik **Edit Data**, perbaiki tanggal lahir dan sesuaikan batas usia pensiun (60 Tendik, 65 Dosen, 70 Guru Besar). |
| Repositori Dokumen | `"Berkas harus berformat PDF, JPG, JPEG, atau PNG"` | File yang dipilih berformat lain (misal `.docx`, `.zip`, `.webp`). | Konversi berkas menjadi PDF, JPG, atau PNG sebelum mengunggah. |
| Repositori Dokumen | `"Ukuran berkas maksimal 5 MB"` atau upload gagal/timeout (`413`) | Ukuran file melebihi `5120 KB`, atau batas `upload_max_filesize` / `post_max_size` di `php.ini` terlalu kecil. | Kompres PDF/gambar di bawah 5 MB, dan pastikan konfigurasi `php.ini` serta Nginx `client_max_body_size` >= `10M`. |
| Repositori Dokumen | Error `404 Not Found` saat klik tombol **Unduh** | Berkas fisik hilang di `storage/app/public/employee-documents/`, atau `php artisan storage:link` belum dibuat. | Jalankan `php artisan storage:link`; catatan arsip bawaan seeder memang hanya berupa catatan fisik (`has_file: false`) tanpa file. |
| Repositori Dokumen | Gagal menyimpan file (`Permission denied` di Linux/macOS) | Folder `storage/app/public` tidak memiliki izin tulis oleh proses PHP/web server. | Pastikan kepemilikan dan izin tulis pada folder `storage/` dan `bootstrap/cache/`. |
| Evaluasi & Progres | Validasi gagal saat simpan evaluasi | Salah satu skor (`target_achievement`, `workload_score`, `performance_score`, `competency_score`) di luar `0` sampai `100`, `period` kosong, atau ringkasan kosong. | Isi periode (misal `2026-S2`), masukkan keempat skor angka bulat `0` hingga `100`, dan isi ringkasan kompetensi. |
| Navigasi Tab | Setelah simpan/hapus dokumen atau evaluasi kembali ke tab Profil | Redirect controller kehilangan parameter `?tab=documents` atau `?tab=evaluations`. | Pastikan `EmployeeDocumentController` dan `EmployeeEvaluationController` mengarahkan ke rute dengan query `tab` dan browser tidak memblokir URL parameter. |

### D. Unit Kerja & Kapasitas SDM (`/units`)
Halaman untuk mengelola unit/fakultas/biro beserta `ideal_capacity`:
- Menampilkan ringkasan total unit serta jumlah unit berstatus `Normal`, `Kekurangan`, dan `Overload`.
- Dilengkapi pencarian unit, pagination 10 baris per halaman, serta modal Tambah/Edit dan Hapus Unit.
- **Proteksi Data:** Sistem otomatis menolak penghapusan unit apabila di unit tersebut masih ada pegawai terdaftar, agar data kepegawaian tidak kehilangan relasi unitnya.

**Kemungkinan Error & Troubleshooting Modul Unit & Kapasitas (`/units`):**

| Gejala Error / Masalah | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| Toast error merah `"Unit ... tidak dapat dihapus karena masih memiliki pegawai terdaftar"` | Proteksi `restrictOnDelete()` dan pengecekan `UnitController@destroy` mencegah pegawai kehilangan relasi `unit_id`. | Pindahkan dulu semua pegawai di unit tersebut ke unit lain lewat menu **Data Pegawai -> Edit**, lalu ulangi hapus unit. |
| Gagal simpan: `"Kode unit sudah terdaftar"` | Kode unit bersifat unik di tabel `units` (otomatis diubah ke huruf kapital sebelum validasi). | Gunakan kode unit unik yang belum dipakai unit lain (maksimal 20 karakter). |
| Gagal simpan: `"Kapasitas ideal minimal 1 pegawai"` atau melebihi batas | Input `ideal_capacity` bernilai `0`, negatif, atau lebih dari `500`. | Isi bilangan bulat antara `1` sampai `500`. |
| Status unit tetap `Kekurangan` atau tiba-tiba `Overload` | Status hanya menghitung pegawai berstatus `Aktif` (`Cuti`/`Pensiun` tidak dihitung) dibanding `ideal_capacity` (`<80%` = Kekurangan, `>100%` = Overload). | Periksa jumlah pegawai berstatus `Aktif` pada unit tersebut atau sesuaikan angka `ideal_capacity` melalui tombol Edit Unit. |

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

## 9. Troubleshooting Umum & Infrastruktur Sistem

*(Untuk kendala instalasi khusus sistem operasi, lihat bagian Troubleshooting di [docs/INSTALASI_WINDOWS.md](./docs/INSTALASI_WINDOWS.md) atau [docs/INSTALASI_MACOS_TAHOE.md](./docs/INSTALASI_MACOS_TAHOE.md).)*

| Modul / Lapisan | Gejala Error | Penyebab Utama | Solusi Cepat |
| :--- | :--- | :--- | :--- |
| **Database MySQL** | `SQLSTATE[HY000] [2002] Connection refused` / `No such file or directory` | Layanan MySQL di Laragon/DBngin belum dinyalakan, atau `.env` memakai `DB_HOST=localhost` alih-alih `127.0.0.1`. | Nyalakan MySQL pada port `3306` dan pastikan `.env` berisi `DB_HOST=127.0.0.1`. |
| **Database MySQL** | `SQLSTATE[HY000] [1049] Unknown database 'simpeg_kms'` atau `[1045] Access denied` | Database `simpeg_kms` belum dibuat atau `DB_USERNAME`/`DB_PASSWORD` di `.env` tidak sesuai server MySQL lokal. | Buat database `simpeg_kms` dan samakan kredensial `.env`, lalu jalankan `php artisan config:clear`. |
| **Encryption Key** | `No application encryption key has been specified` (`MissingAppKeyException`) | File `.env` baru disalin dari `.env.example` dan `APP_KEY` masih kosong. | Jalankan `php artisan key:generate` lalu `php artisan config:clear`. |
| **PDO Driver** | `could not find driver` (`PDOException`) | Ekstensi `pdo_mysql` belum aktif pada PHP CLI atau web server. | Aktifkan `pdo_mysql` di `php.ini` (Laragon PHP Extensions atau Homebrew PHP). |
| **Session / CSRF** | Error `419 Page Expired` (`TokenMismatchException`) saat menyimpan atau menghapus data | Sesi browser kedaluwarsa, `SESSION_DRIVER=database` saat tabel `sessions` belum siap, atau cache konfigurasi usang. | Refresh halaman, pastikan `SESSION_DRIVER=file` di `.env`, lalu jalankan `php artisan optimize:clear`. |
| **Vite / Frontend** | `Vite manifest not found at: public/build/manifest.json` atau blank setelah menutup `npm run dev` | Aset frontend belum dikompilasi, atau file `public/hot` tertinggal setelah dev server berhenti. | Hapus `public/hot` jika ada, lalu jalankan `npm run build` (atau `npm run dev` saat pengembangan). |
| **Ziggy Routing** | `Ziggy error: route '...' is not in the route list` | Cache rute Laravel usang atau `@routes` tidak termuat di `app.blade.php`. | Jalankan `php artisan route:clear` dan muat ulang browser. |
| **Storage Link** | File dokumen yang baru diunggah tidak bisa diunduh (`404`) atau `Permission denied` | Tautan simbolis `public/storage` belum dibuat atau folder `storage/` tidak bisa ditulis. | Jalankan `php artisan storage:link` dan pastikan izin tulis `storage/` serta `bootstrap/cache/`. |
| **Composer / PHP** | Error kompatibilitas atau `Allowed memory size exhausted` saat `composer install` | Versi PHP CLI di bawah `8.2`, ekstensi wajib nonaktif, atau `memory_limit` terlalu kecil. | Gunakan PHP `>= 8.2`, aktifkan `pdo_mysql`, `mbstring`, `fileinfo`, `openssl`, atau jalankan `php -d memory_limit=-1`. |
| **Reset Demo** | Data uji coba rusak atau ingin kembali ke 5 unit dan 25 pegawai awal | Data sudah banyak diubah selama demonstrasi. | Jalankan `php artisan migrate:fresh --seed`. |
