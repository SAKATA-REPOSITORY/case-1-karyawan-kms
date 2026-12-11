# Dokumentasi Lengkap SIMPEG KMS (Sistem Informasi Kepegawaian & Executive Monitoring Dashboard)

Panduan ini menjelaskan aplikasi **SIMPEG KMS (MVP v1)** secara menyeluruh, mulai dari konsep bisnis, alur penggunaan tiap modul, kamus data & validasi, arsitektur kode & rute, pengujian otomatis, hingga panduan instalasi lokal dan deployment produksi. Dokumen ini disusun agar mudah dipahami oleh pimpinan institusi, operator kepegawaian (HR/SDM), maupun pengembang baru.

---

## Ringkasan Stack Teknologi Aktual

Mengacu pada `composer.json` dan `package.json`:

| Lapisan | Teknologi & Versi | Peran Utama |
| :--- | :--- | :--- |
| **Bahasa & Framework Backend** | PHP `^8.3` + Laravel `^13.17` | Logika bisnis, validasi Form Request, Eloquent ORM, routing, storage |
| **Bridge SPA** | Inertia.js (`inertiajs/inertia-laravel` `^3.8` + `@inertiajs/react` `^3.11.0`) | Penghubung server-side Laravel dengan komponen React tanpa REST API terpisah |
| **Frontend UI** | React `^19.3.1` + Tailwind CSS `^4.0.0` | Antarmuka responsif, tabel direktori, modal, form, dan komponen UI modular |
| **Build Tool** | Vite `^8.0.0` (Node.js `^20.19.0` atau `>=22.12.0`) | Kompilasi aset CSS/JS dan *hot reload* pengembangan (`npm run dev` / `build`) |
| **Query & Routing JS** | `spatie/laravel-query-builder` `^7.3` + `tightenco/ziggy` `^2.7` | Filter/sort berbasis URL yang aman serta helper `route()` Laravel di React |
| **Visualisasi, Ikon & Notifikasi** | `recharts` `^3.11.3`, `lucide-react` `^1.88.0`, `sonner` `^2.0.8` | 4 grafik eksekutif, ikon antarmuka konsisten, dan toast umpan balik CRUD |
| **Database & Pengujian** | MySQL `8.0+` (produksi/lokal) & PHPUnit `^12.5` (SQLite `:memory:`) | Penyimpanan relasional & pengujian fitur otomatis yang terisolasi |

---

## Daftar Isi
1. [Tujuan Sistem dan Konsep Utama](#1-tujuan-sistem-dan-konsep-utama)
2. [Panduan Penggunaan Aplikasi per Modul (beserta Error & Troubleshooting)](#2-panduan-penggunaan-aplikasi-per-modul-beserta-error--troubleshooting)
3. [Alur Kerja dan Cara Sistem Bekerja](#3-alur-kerja-dan-cara-sistem-bekerja)
4. [Struktur Database MySQL, Kamus Data & Aturan Validasi](#4-struktur-database-mysql-kamus-data--aturan-validasi)
5. [Peta Folder, Kontrak Inertia & Daftar Rute Aplikasi](#5-peta-folder-kontrak-inertia--daftar-rute-aplikasi)
6. [Alasan Pemilihan Teknologi](#6-alasan-pemilihan-teknologi)
7. [Pengujian Otomatis (PHPUnit)](#7-pengujian-otomatis-phpunit)
8. [Panduan Instalasi Lokal (Windows & macOS Tahoe)](#8-panduan-instalasi-lokal-windows--macos-tahoe)
9. [Panduan Deploy ke Internet (Produksi)](#9-panduan-deploy-ke-internet-produksi)
10. [Troubleshooting Umum & Infrastruktur Sistem](#10-troubleshooting-umum--infrastruktur-sistem)

---

## 1. Tujuan Sistem dan Konsep Utama

**SIMPEG KMS** (*Knowledge Management & Staffing System*) menggabungkan pengelolaan data administratif pegawai dengan papan pemantauan pimpinan (*executive monitoring dashboard*) berbasis **MySQL**.

### Masalah yang Diselesaikan
1. **Memantau Keseimbangan SDM per Unit:** Pimpinan dapat melihat langsung unit/fakultas mana yang mengalami kekurangan tenaga kerja (`< 80%` kapasitas ideal) atau kelebihan beban (`> 100%` kapasitas ideal) dibanding `ideal_capacity`.
2. **Peringatan Dini Pensiun (Kaderisasi):** Sistem otomatis menghitung tanggal pensiun setiap pegawai berdasarkan tanggal lahir (`birth_date`) dan Batas Usia Pensiun (`retirement_age`: **60 tahun** untuk `Staf/Tendik`, **65 tahun** untuk `Asisten Ahli`, `Lektor`, dan `Lektor Kepala`, serta **70 tahun** untuk `Guru Besar`, dan tetap dapat disesuaikan dalam rentang `50-75` tahun). Pegawai berstatus `Aktif` dengan sisa masa pengabdian `<= 5.0` tahun langsung ditandai untuk persiapan regenerasi.
3. **Pemantauan Beban Kerja dan Kinerja:** Setiap pegawai dievaluasi per periode (misalnya `2026-S1`) berdasarkan 4 indikator skor `0` sampai `100`: Pencapaian Target (`target_achievement`), Beban Kerja (`workload_score`), Kinerja (`performance_score`), dan Kompetensi (`competency_score`), dilengkapi status progres (`On Track`, `Perlu Perhatian`, `Selesai`).
4. **Arsip Dokumen Model Repositori (*Repository Document*):**
   - Pada model *living document*, file lama terus ditimpa saat diedit sehingga riwayat perubahan hilang.
   - Pada model **Repository Document** di SIMPEG KMS, setiap perubahan penting (misalnya penambahan anak ke-2 pada Kartu Keluarga atau SK kenaikan jabatan baru) disimpan sebagai catatan arsip baru (*snapshot*) beserta tanggal pencatatan (`recorded_at`), catatan perubahan (`change_note`), dan berkas unggahan opsional (`PDF/JPG/PNG` maks. 5 MB). Riwayat arsip sebelumnya tetap terjaga rapi.

### Peran Pengguna Target
- **Pimpinan Institusi (Rektorat / Dekanat / Direksi):** Membuka Dashboard Eksekutif untuk membaca kondisi unit, grafik komposisi kualifikasi, daftar pegawai mendekati pensiun, dan pegawai berstatus `Perlu Perhatian`.
- **Admin SDM / Kepegawaian:** Mengelola direktori pegawai, memperbarui data keluarga/unit/tupoksi, mengunggah catatan dokumen repositori, menginput skor evaluasi periodik, dan mengatur kapasitas ideal unit.

---

## 2. Panduan Penggunaan Aplikasi per Modul (beserta Error & Troubleshooting)

### A. Dashboard Eksekutif (`/dashboard`)
Halaman utama bagi pengambil keputusan, berisi:
- **4 Kartu Indikator Utama (KPI):**
  1. **Total Pegawai Aktif:** Menampilkan jumlah pegawai berstatus `Aktif` beserta ringkasan total pegawai terdaftar, `Cuti`, dan `Pensiun`.
  2. **Rata-rata Kinerja & Target:** Nilai rata-rata bulat (`round`) dari `performance_score` dan `target_achievement` berdasarkan `latestEvaluation` seluruh pegawai berstatus `Aktif` yang sudah memiliki evaluasi.
  3. **Mendekati Pensiun (<= 5 Thn):** Jumlah pegawai aktif dengan `is_near_retirement = true` (sisa masa pengabdian `<= 5.0` tahun). Jika diklik, langsung membuka `/employees?filter[retirement]=near`.
  4. **Unit Overload:** Jumlah unit dengan jumlah pegawai aktif melebihi `ideal_capacity`, disertai catatan jumlah unit berstatus `Kekurangan`. Jika diklik, langsung menuju `/units`.
- **4 Grafik Visualisasi (`recharts`):**
  1. *Keseimbangan SDM per Unit (Eksisting vs Kapasitas Ideal):* Membandingkan jumlah pegawai aktif (biru) terhadap target kapasitas ideal (abu-abu slate) pada setiap unit.
  2. *Proyeksi Pegawai Pensiun 5 Tahun ke Depan:* Menampilkan jumlah pegawai aktif yang pensiun per tahun untuk 5 tahun mendatang (dan otomatis menyertakan tahun berjalan di depan jika masih ada pegawai aktif yang pensiun pada sisa tahun ini). Saat kursor diarahkan ke batang grafik, daftar nama pegawainya tampil pada tooltip kustom (`ChartTooltip`).
  3. *Komposisi Jenjang Pendidikan:* Grafik distribusi pegawai aktif berpendidikan `D3`, `S1`, `S2`, dan `S3` beserta persentasenya.
  4. *Sebaran Jabatan Fungsional:* Grafik batang mulai dari `Staf/Tendik`, `Asisten Ahli`, `Lektor`, `Lektor Kepala`, hingga `Guru Besar`.
- **Tabel Ringkas Monitoring SDM (dengan Filter Status & Pagination):**
  - Menampilkan seluruh pegawai aktif yang diurutkan berdasarkan prioritas status evaluasi: `Perlu Perhatian` (prioritas 1), `On Track` (prioritas 2), lalu `Selesai` (prioritas 3), kemudian abjad nama.
  - Dilengkapi tombol filter cepat (`Semua`, `Perlu Perhatian`, `On Track`, `Selesai`) dengan penghitung jumlah masing-masing status dan pagination client-side **8 baris per halaman**.

**Kemungkinan Error & Troubleshooting Modul Dashboard (`/dashboard`):**

| Gejala Error / Masalah | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| Grafik Recharts tidak muncul, tinggi nol, atau terpotong di layar kecil | Pembungkus grafik kehilangan kelas `min-w-0` / tinggi tetap, atau bundel Vite belum dibangun. | Jalankan `npm run build` lalu muat ulang browser (`Ctrl+Shift+R` / `Cmd+Shift+R`). |
| Angka KPI rata-rata kinerja & target tampil `0%` atau grafik proyeksi pensiun kosong | Tabel masih kosong (seeder belum dijalankan) atau belum ada evaluasi pada pegawai berstatus `Aktif`. | Jalankan `php artisan migrate:fresh --seed` untuk data demo, atau input evaluasi pegawai di tab Evaluasi & Progres. |
| Halaman Error 500 `SQLSTATE[42S02]: Base table or view not found` | Tabel database MySQL belum dibuat atau `.env` belum mengarah ke database `simpeg_kms`. | Pastikan `DB_DATABASE=simpeg_kms` di `.env`, lalu jalankan `php artisan migrate:fresh --seed`. |
| Tabel Monitoring menampilkan `"Tidak ada pegawai berstatus ..."` | Filter status tertentu (misal `Selesai`) sedang aktif namun tidak ada pegawai aktif berstatus tersebut. | Klik tombol `"Tampilkan Semua Pegawai"` atau pilih filter `"Semua"`. |
| Angka jumlah pegawai di KPI berbeda dengan total data di tabel Pegawai | KPI `Total Pegawai Aktif` hanya menghitung pegawai berstatus `Aktif`, sedangkan pegawai `Cuti` dan `Pensiun` dipisahkan di sub-teks. | Ini perilaku normal; cek keterangan di bawah angka KPI atau buka `/employees` untuk seluruh status. |

### B. Direktori & Data Pegawai (`/employees`)
Halaman manajemen SDM penuh (CRUD) dengan paginasi **10 pegawai per halaman**:
- **Pencarian & Filter Bertingkat (`spatie/laravel-query-builder`):**
  - Pencarian real-time (debounce 300ms) `filter[search]` berdasarkan **Nama**, **NIP**, atau **Email**.
  - Filter dropdown berdasarkan **Unit Penempatan** (`filter[unit_id]`), **Pendidikan** (`filter[education_grade]`), dan **Jabatan Fungsional** (`filter[functional_position]`), serta tombol fokus **Mendekati Pensiun (<= 5 Tahun)** (`filter[retirement]=near`).
  - Pengurutan (`sort`): `Nama (A - Z)` (`name`, default), `Nama (Z - A)` (`-name`), `Usia Tertua` (`birth_date`), `Usia Termuda` (`-birth_date`), dan `Pendidikan` (`education_grade`).
  - Tersedia tombol **Reset Filter** saat salah satu filter/sort aktif.
- **Menu Aksi Baris Pegawai (`ActionMenu` Titik Tiga):**
  - Setiap baris pada kolom **Aksi** memakai tombol titik tiga (`MoreVertical`, ukuran tap target `44x44px`) yang membuka menu mengambang via React Portal (otomatis membalik arah ke atas jika berada di baris bawah tabel agar tidak terpotong scroll).
  - Menu mendukung navigasi keyboard penuh (`Enter`/`Space`/`ArrowDown`/`ArrowUp` untuk membuka, panah/`Home`/`End` untuk berpindah item, `Escape`/`Tab` untuk menutup dan mengembalikan fokus ke tombol pemicu) dan berisi 5 aksi nyata:
    1. **Detail & Profil** -> `/employees/{id}`
    2. **Repositori Dokumen** -> `/employees/{id}?tab=documents`
    3. **Evaluasi & Progres** -> `/employees/{id}?tab=evaluations`
    4. **Edit Pegawai** -> `/employees/{id}/edit`
    5. **Hapus Pegawai** (dipisahkan garis pembatas) -> membuka modal konfirmasi hapus.
- **Tambah & Edit Pegawai (`/employees/create` dan `/employees/{id}/edit`):**
  - Formulir terbagi menjadi 3 bagian: (1) Identitas & Keluarga (termasuk No. KK dan Jumlah Anak `0-20`), (2) Penempatan Unit, Jabatan & Batas Usia Pensiun (otomatis mengisi `60`/`65`/`70` saat jabatan dipilih, dan tetap bisa disesuaikan manual antara `50-75`), dan (3) Deskripsi Tupoksi.
  - Tersedia panel **Prakiraan Pensiun Otomatis** yang menghitung tanggal dan sisa tahun pensiun secara langsung saat mengisi tanggal lahir dan batas usia pensiun.
- **Hapus Pegawai:** Menggunakan dialog konfirmasi modal (`Modal.jsx`, dapat ditutup dengan tombol `Escape` atau klik backdrop).

**Kemungkinan Error & Troubleshooting Modul Data Pegawai (`/employees`):**

| Gejala Error / Masalah | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| Halaman `/employees` blank putih saat dibuka tanpa parameter filter | `filters` terkirim sebagai array kosong `[]` sehingga JS membaca `Array.prototype.sort` sebagai fungsi initializer `useState`. | Pastikan `EmployeeController@index` mengembalikan `filters.filter` sebagai `(object)` dan `Employees/Index.jsx` sudah di-build ulang via `npm run build`. |
| Error `400 Bad Request` (`InvalidFilterQuery` / `InvalidSortQuery`) | Parameter URL `filter[...]` atau `sort=` memakai nama kolom yang tidak diizinkan oleh `spatie/laravel-query-builder`. | Gunakan hanya filter resmi (`search`, `unit_id`, `education_grade`, `functional_position`, `status`, `retirement`) dan sort resmi (`name`, `nip`, `education_grade`, `birth_date`, `status`), atau klik `"Reset Filter"`. |
| Menu aksi titik tiga tidak muncul atau masih menampilkan 3 tombol lama | Aset Vite di `public/build` belum diperbarui atau `npm run dev` memakai cache lama. | Jalankan `npm run build` lalu refresh keras browser (`Ctrl+Shift+R` / `Cmd+Shift+R`). |
| Gagal simpan: `"NIP tersebut sudah terdaftar"` atau `"Email tersebut sudah digunakan pegawai lain"` | Aturan validasi unik di `StoreEmployeeRequest` / `UpdateEmployeeRequest` menolak NIP atau email duplikat. | Periksa apakah pegawai sudah ada di direktori, atau gunakan NIP (maks. 30 karakter) dan alamat email institusi yang unik. |
| Gagal simpan: `"Tanggal lahir harus sebelum hari ini"` atau pesan wajib isi lainnya | Input wajib ada yang kosong, jumlah anak bernilai negatif/`>20`, atau tanggal lahir diisi tanggal hari ini / masa depan. | Lengkapi seluruh bidang wajib, isi jumlah anak `0-20`, dan pastikan tanggal lahir sebelum hari ini. |
| Gagal simpan: `Data truncated` / nilai pilihan ditolak database | Nilai `education_grade`, `functional_position`, atau `status` tidak cocok dengan daftar `enum` di migrasi. | Pilih opsi resmi langsung dari menu dropdown pada formulir (`D3/S1/S2/S3`, jabatan fungsional, dan status). |
| Foto profil tampil sebagai ikon siluet abu-abu | Komputer sedang offline atau akses ke layanan foto eksternal (`randomuser.me`) diblokir jaringan. | Periksa koneksi internet jika ingin foto eksternal tampil; fallback siluet SVG bawaan menjaga UI tetap rapi saat offline. |

### C. Detail Pegawai (`/employees/{id}`)
Memiliki 3 tab terpisah (mendukung query URL `?tab=profile`, `?tab=documents`, `?tab=evaluations`):
1. **Tab 1: Profil & Prediksi Pensiun (`?tab=profile`):** Menampilkan seluruh data identitas, No. KK, jumlah anak, jabatan, tupoksi lengkap, dan panel khusus Prediksi Masa Pensiun (BUP, estimasi tanggal pensiun, sisa tahun pengabdian).
2. **Tab 2: Repositori Dokumen (`?tab=documents`):** Berisi tombol `"Catat Pembaruan Dokumen"` untuk menyimpan arsip (`Kartu Keluarga`, `Ijazah`, `SK Jabatan`, `Sertifikat Kompetensi`), catatan perubahan (`change_note`), tanggal pencatatan (`recorded_at`), serta unggah berkas opsional (`PDF/JPG/JPEG/PNG`, maksimal `5120 KB` / 5 MB) ke disk `public` yang dapat diunduh kapan saja dan otomatis terhapus dari storage saat catatan dokumen dihapus.
3. **Tab 3: Evaluasi & Progres (`?tab=evaluations`):** Berisi tombol `"Input Evaluasi Baru"` untuk mencatat periode (`period`), 4 skor (`target_achievement`, `workload_score`, `performance_score`, `competency_score`, masing-masing `0-100`), status progres (`On Track`, `Perlu Perhatian`, `Selesai`), serta ringkasan narasi pimpinan (`competency_summary`), diikuti riwayat evaluasi antar periode.

**Kemungkinan Error & Troubleshooting Modul Detail Pegawai, Dokumen & Evaluasi (`/employees/{id}`):**

| Sub-Modul | Gejala Error / Masalah | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- | :--- |
| Profil & Pensiun | Sisa tahun pensiun `0` atau tanggal pensiun tidak sesuai | `birth_date` atau `retirement_age` (batas valid `50` sampai `75`) belum tepat. | Klik **Edit Data**, perbaiki tanggal lahir dan sesuaikan batas usia pensiun (60 Tendik, 65 Dosen, 70 Guru Besar). |
| Repositori Dokumen | `"Berkas harus berformat PDF, JPG, JPEG, atau PNG"` | File yang dipilih berformat lain (misal `.docx`, `.zip`, `.webp`). | Konversi berkas menjadi PDF, JPG, atau PNG sebelum mengunggah. |
| Repositori Dokumen | `"Ukuran berkas maksimal 5 MB"` atau upload gagal/timeout (`413`) | Ukuran file melebihi `5120 KB`, atau batas `upload_max_filesize` / `post_max_size` di `php.ini` terlalu kecil (default PHP sering `2M`). | Kompres PDF/gambar di bawah 5 MB, dan pastikan `upload_max_filesize = 10M`, `post_max_size = 12M`, serta Nginx `client_max_body_size 10M;`. |
| Repositori Dokumen | Error `404 Not Found` saat klik tombol **Unduh** | Berkas fisik hilang di `storage/app/public/employee-documents/`, atau `php artisan storage:link` belum dibuat. | Jalankan `php artisan storage:link`; catatan arsip bawaan seeder memang hanya berupa catatan metadata (`file_path: null`) tanpa file fisik. |
| Repositori Dokumen | Gagal menyimpan file (`Permission denied` di Linux/macOS) | Folder `storage/app/public` tidak memiliki izin tulis oleh proses PHP/web server. | Pastikan kepemilikan dan izin tulis pada folder `storage/` dan `bootstrap/cache/`. |
| Evaluasi & Progres | Validasi gagal saat simpan evaluasi | Salah satu skor di luar `0` sampai `100`, `period` kosong (`max:20`), atau `competency_summary` kosong (`max:1500`). | Isi periode (misal `2026-S2`), masukkan keempat skor angka bulat `0` hingga `100`, dan isi ringkasan kompetensi. |
| Navigasi Tab | Setelah simpan/hapus dokumen atau evaluasi kembali ke tab Profil | Redirect controller kehilangan parameter `?tab=documents` atau `?tab=evaluations`. | Pastikan `EmployeeDocumentController` dan `EmployeeEvaluationController` mengarahkan ke rute dengan query `tab` dan browser tidak memblokir URL parameter. |

### D. Unit Kerja & Kapasitas SDM (`/units`)
Halaman untuk mengelola unit/fakultas/biro beserta `ideal_capacity`:
- Menampilkan 4 kartu ringkasan: **Total Unit Terdaftar**, **Status Normal**, **Status Kekurangan**, dan **Status Overload**.
- Dilengkapi pencarian unit (`filter[search]` berdasarkan kode/nama unit), pengurutan (`code`, `name`, `ideal_capacity`), pagination **10 baris per halaman**, progress bar rasio terisi, serta modal Tambah/Edit dan Hapus Unit.
- **Normalisasi Kode Otomatis:** Input `code` otomatis diubah menjadi huruf kapital (`strtoupper(trim(...))`) di sisi klien dan server (`StoreUnitRequest` / `UpdateUnitRequest`).
- **Proteksi Data:** Sistem otomatis menolak penghapusan unit apabila di unit tersebut masih ada pegawai terdaftar (baik aktif, cuti, maupun pensiun), baik di level controller (`UnitController@destroy`) maupun constraint database (`restrictOnDelete()`).

**Kemungkinan Error & Troubleshooting Modul Unit & Kapasitas (`/units`):**

| Gejala Error / Masalah | Penyebab Utama | Cara Mengatasi (Troubleshoot) |
| :--- | :--- | :--- |
| Toast error merah `"Unit ... tidak dapat dihapus karena masih memiliki pegawai terdaftar"` | Proteksi `restrictOnDelete()` dan pengecekan `UnitController@destroy` mencegah pegawai kehilangan relasi `unit_id`. | Pindahkan dulu semua pegawai di unit tersebut ke unit lain lewat menu **Data Pegawai -> Edit**, lalu ulangi hapus unit. |
| Gagal simpan: `"Kode unit sudah terdaftar"` | Kode unit bersifat unik di tabel `units` (otomatis diubah ke huruf kapital sebelum validasi). | Gunakan kode unit unik yang belum dipakai unit lain (maksimal 20 karakter). |
| Gagal simpan: `"Kapasitas ideal minimal 1 pegawai"` atau melebihi batas | Input `ideal_capacity` bernilai `0`, negatif, atau lebih dari `500`. | Isi bilangan bulat antara `1` sampai `500`. |
| Status unit tetap `Kekurangan` atau tiba-tiba `Overload` | Status hanya menghitung pegawai berstatus `Aktif` (`Cuti`/`Pensiun` tidak dihitung) dibanding `ideal_capacity` (`< ceil(ideal_capacity * 0.8)` = Kekurangan, `> ideal_capacity` = Overload). | Periksa jumlah pegawai berstatus `Aktif` pada unit tersebut atau sesuaikan angka `ideal_capacity` melalui tombol Edit Unit. |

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
    F --> G["Cari / Filter / Sort via Spatie Query Builder"]
    F --> H["Tambah atau Edit Pegawai (/employees/create, /edit)"]
    F --> AM["Menu Aksi Titik Tiga (ActionMenu)"]
    AM -->|"Detail / Dokumen / Evaluasi"| I["Detail Pegawai (/employees/{id})"]
    AM -->|"Edit"| H
    AM -->|"Hapus"| DEL["Modal Konfirmasi Hapus Pegawai"]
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

    Browser->>Route: "Klik menu, buka ActionMenu, atau kirim filter/form"
    Route->>Model: "Validasi FormRequest / Jalankan QueryBuilder"
    Model->>MySQL: "Query SQL terstruktur (JOIN, filter, paginate)"
    MySQL-->>Model: "Data baris unit, pegawai, dokumen, evaluasi"
    Model-->>Route: "Hitung accessor pensiun & format via Resource"
    Route-->>Browser: "Kirim JSON Inertia + shared flash (tanpa reload penuh)"
    Browser-->>Browser: "Render halaman React + tampilkan toast Sonner"
```

---

## 4. Struktur Database MySQL, Kamus Data & Aturan Validasi

Database bernama **`simpeg_kms`** berisi 4 tabel relasional utama (ditambah tabel standar Laravel dari migrasi awal `0001_01_01_*`: `users`, `password_reset_tokens`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`).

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

1. **Tabel `units`** (`2026_01_01_000001_create_units_table.php`)
   - `id` (`bigint unsigned`, PK, auto increment)
   - `code` (`varchar(20)`, unik): Singkatan unit, misalnya `FTI`, `FEB`, `FKIP`, `FH`, `BAAK`.
   - `name` (`varchar(150)`): Nama lengkap unit atau fakultas.
   - `ideal_capacity` (`int unsigned`): Batas jumlah pegawai aktif ideal (`1-500`).
   - `description` (`text`, nullable): Deskripsi singkat unit (`max:1000`).
   - **Rumus Status Kapasitas (`Unit::resolveCapacityStatus`):**
     - `Overload`: `pegawai_aktif > ideal_capacity`
     - `Kekurangan`: `pegawai_aktif < ceil(ideal_capacity * 0.8)` (di bawah 80% kapasitas ideal)
     - `Normal`: di antara `ceil(ideal_capacity * 0.8)` sampai `ideal_capacity`.
   - **Rasio Terisi (`UnitResource`):** `round((activeCount / max(1, ideal_capacity)) * 100)`.

2. **Tabel `employees`** (`2026_01_01_000002_create_employees_table.php`)
   - `id` (`bigint unsigned`, PK)
   - `unit_id` (`bigint unsigned`, FK -> `units.id` dengan `restrictOnDelete()`)
   - `nip` (`varchar(30)`, unik)
   - `name` (`varchar(150)`)
   - `email` (`varchar(150)`, unik)
   - `birth_date` (`date`, harus sebelum hari ini saat validasi)
   - `family_card_number` (`varchar(30)`)
   - `children_count` (`smallint unsigned`, default `0`, validasi `0-20`)
   - `education_grade` (`enum`: `D3`, `S1`, `S2`, `S3`)
   - `functional_position` (`enum`: `Staf/Tendik`, `Asisten Ahli`, `Lektor`, `Lektor Kepala`, `Guru Besar`)
   - `tupoksi` (`text`, validasi `max:2000`)
   - `retirement_age` (`tinyint unsigned`, default `60`, validasi `50-75`; otomatis diisi jika kosong berdasarkan jabatan fungsional)
   - `status` (`enum`: `Aktif`, `Cuti`, `Pensiun`, default `Aktif`)
   - **Atribut Kalkulasi Otomatis (`Employee` Model Accessor):**
     - `retirement_date`: `birth_date + retirement_age` tahun (`YYYY-MM-DD`, serta `retirement_date_formatted` di `EmployeeResource`)
     - `years_to_retirement`: `round(max(0, daysRemaining / 365.25), 1)`
     - `is_near_retirement`: `true` jika `status === 'Aktif'` dan `years_to_retirement <= 5.0`.

3. **Tabel `employee_documents`** (`2026_01_01_000003_create_employee_documents_table.php`)
   - `id` (`bigint unsigned`, PK)
   - `employee_id` (`bigint unsigned`, FK -> `employees.id` dengan `cascadeOnDelete()`)
   - `category` (`enum`: `Kartu Keluarga`, `Ijazah`, `SK Jabatan`, `Sertifikat Kompetensi`)
   - `title` (`varchar(200)`)
   - `file_path` (`varchar(255)`, nullable): Lokasi berkas di `storage/app/public/employee-documents/{employee_id}/`. Boleh kosong untuk catatan arsip fisik/data awal seeder.
   - `change_note` (`text`, nullable, validasi `max:1000`)
   - `recorded_at` (`date`)

4. **Tabel `employee_evaluations`** (`2026_01_01_000004_create_employee_evaluations_table.php`)
   - `id` (`bigint unsigned`, PK)
   - `employee_id` (`bigint unsigned`, FK -> `employees.id` dengan `cascadeOnDelete()`)
   - `period` (`varchar(20)`, contoh `2026-S1`)
   - `target_achievement`, `workload_score`, `performance_score`, `competency_score` (`tinyint unsigned`, masing-masing `0-100`)
   - `competency_summary` (`text`, validasi `max:1500`)
   - `progress_status` (`enum`: `On Track`, `Perlu Perhatian`, `Selesai`, default `On Track`)

### Ringkasan Aturan Validasi Input (Form Requests)

| Form Request | Aturan Utama |
| :--- | :--- |
| `StoreEmployeeRequest` / `UpdateEmployeeRequest` | `unit_id` (`exists:units,id`), `nip` (unik, `max:30`), `name` (`max:150`), `email` (`email`, unik, `max:150`), `birth_date` (`before:today`), `family_card_number` (`max:30`), `children_count` (`0-20`), `education_grade` / `functional_position` / `status` (enum), `tupoksi` (`max:2000`), `retirement_age` (`nullable`, `50-75`, auto-default dari jabatan bila kosong) |
| `StoreEmployeeDocumentRequest` | `category` (enum 4 kategori), `title` (`max:200`), `recorded_at` (`date`), `change_note` (`nullable`, `max:1000`), `file` (`nullable`, `mimes:pdf,jpg,jpeg,png`, `max:5120` KB) |
| `StoreEmployeeEvaluationRequest` | `period` (`max:20`), keempat skor (`integer`, `0-100`), `competency_summary` (`max:1500`), `progress_status` (enum 3 status) |
| `StoreUnitRequest` / `UpdateUnitRequest` | `code` (auto uppercase & trim, unik, `max:20`), `name` (`max:150`), `ideal_capacity` (`integer`, `1-500`), `description` (`nullable`, `max:1000`) |

### Data Contoh Bawaan (`DatabaseSeeder`)
Saat menjalankan `php artisan migrate:fresh --seed`, sistem mengisi data realistis kampus Indonesia:
- **5 Unit:** `FTI` (8 aktif vs ideal 6 = `Overload`), `FEB` (6 aktif vs ideal 6 = `Normal`), `FKIP` (4 aktif + 1 cuti vs ideal 5 = `Normal`), `FH` (3 aktif vs ideal 6 = `Kekurangan`), `BAAK` (3 aktif vs ideal 3 = `Normal`).
- **25 Pegawai:** 24 `Aktif`, 1 `Cuti`; 5 pegawai aktif dirancang pensiun dalam rentang 1 sampai 4 tahun ke depan.
- **84 Catatan Dokumen:** Mencakup Ijazah, SK Jabatan, Sertifikat Kompetensi, dan pembaruan Kartu Keluarga (seperti `"Update KK penambahan anak ke-2"`).
- **35 Catatan Evaluasi:** Seluruh 25 pegawai pada periode `2026-S1` ditambah 10 riwayat historis periode `2025-S2`.

---

## 5. Peta Folder, Kontrak Inertia & Daftar Rute Aplikasi

### Struktur File Utama
- **Models (`app/Models/`):** `Unit.php`, `Employee.php`, `EmployeeDocument.php`, `EmployeeEvaluation.php`, `User.php`
- **Controllers (`app/Http/Controllers/`):** `DashboardController.php`, `EmployeeController.php`, `EmployeeDocumentController.php`, `EmployeeEvaluationController.php`, `UnitController.php`
- **Form Requests (`app/Http/Requests/`):** `StoreEmployeeRequest.php`, `UpdateEmployeeRequest.php`, `StoreEmployeeDocumentRequest.php`, `StoreEmployeeEvaluationRequest.php`, `StoreUnitRequest.php`, `UpdateUnitRequest.php`
- **Resources (`app/Http/Resources/`):** `UnitResource.php`, `EmployeeResource.php`, `EmployeeDocumentResource.php`, `EmployeeEvaluationResource.php`
- **Middleware (`app/Http/Middleware/`):** `HandleInertiaRequests.php` (membagikan `appName` serta `flash.success` & `flash.error` ke semua halaman React)
- **Database (`database/`):** 4 migrasi domain SIMPEG KMS (`2026_01_01_000001` s.d. `000004`), 3 migrasi bawaan Laravel, dan `seeders/DatabaseSeeder.php`
- **Layouts & Utilities (`resources/js/`):** `Layouts/AppLayout.jsx` (sidebar navy persisten, laci mobile, toast Sonner, footer), `lib/cn.js`, `app.jsx`, `css/app.css`
- **UI Components (`resources/js/Components/ui/`):** `ActionMenu.jsx` (menu titik tiga Portal + keyboard navigation), `AvatarInitials.jsx`, `Badge.jsx`, `Button.jsx`, `EmptyState.jsx`, `FormField.jsx`, `Modal.jsx`, `Pagination.jsx`, `ProgressBar.jsx`
- **Pages (`resources/js/Pages/`):** `Dashboard/Index.jsx`, `Employees/Index.jsx`, `Employees/Form.jsx`, `Employees/Show.jsx`, `Units/Index.jsx`
- **Pengujian (`tests/Feature/SimpegKmsTest.php`):** Pengujian otomatis PHPUnit untuk seluruh halaman, filter, CRUD, upload/hapus berkas, evaluasi, dan proteksi unit

### Props Inertia per Halaman

| Halaman React | Controller | Props Utama yang Dikirim |
| :--- | :--- | :--- |
| `Dashboard/Index` | `DashboardController@index` | `kpis`, `charts` (`educationDistribution`, `positionDistribution`, `unitCapacityComparison`, `retirementProjection`), `monitoringRows`, `nearRetirementEmployees` |
| `Employees/Index` | `EmployeeController@index` | `employees` (paginator `EmployeeResource`), `filters` (`filter`, `sort`), `units`, `options` |
| `Employees/Form` | `EmployeeController@create` / `edit` | `employee` (`null` saat create), `units`, `options` |
| `Employees/Show` | `EmployeeController@show` | `employee` (memuat `unit`, `documents`, `evaluations`, `latestEvaluation`), `options` (`documentCategories`, `progressStatuses`) |
| `Units/Index` | `UnitController@index` | `units` (paginator `UnitResource`), `filters`, `summary` (`total`, `overload`, `normal`, `understaffed`) |

### Rute Web (`routes/web.php`)

| Method | URI | Nama Rute (Ziggy) | Aksi Controller | Fungsi |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | - | Redirect | Mengarahkan otomatis ke `/dashboard` |
| `GET` | `/dashboard` | `dashboard` | `DashboardController@index` | Halaman Dashboard Eksekutif |
| `GET` | `/employees` | `employees.index` | `EmployeeController@index` | Direktori pegawai (search, filter, sort, pagination) |
| `GET` | `/employees/create` | `employees.create` | `EmployeeController@create` | Form tambah pegawai |
| `POST` | `/employees` | `employees.store` | `EmployeeController@store` | Simpan pegawai baru |
| `GET` | `/employees/{employee}` | `employees.show` | `EmployeeController@show` | Detail pegawai (3 tab, dukung `?tab=`) |
| `GET` | `/employees/{employee}/edit` | `employees.edit` | `EmployeeController@edit` | Form edit pegawai |
| `PUT/PATCH` | `/employees/{employee}` | `employees.update` | `EmployeeController@update` | Perbarui data pegawai |
| `DELETE` | `/employees/{employee}` | `employees.destroy` | `EmployeeController@destroy` | Hapus pegawai beserta dokumen & evaluasinya |
| `POST` | `/employees/{employee}/documents` | `employees.documents.store` | `EmployeeDocumentController@store` | Simpan catatan & unggah berkas dokumen |
| `GET` | `/employees/{employee}/documents/{document}/download` | `employees.documents.download` | `EmployeeDocumentController@download` | Unduh berkas dokumen dari disk `public` |
| `DELETE` | `/employees/{employee}/documents/{document}` | `employees.documents.destroy` | `EmployeeDocumentController@destroy` | Hapus catatan & berkas dokumen |
| `POST` | `/employees/{employee}/evaluations` | `employees.evaluations.store` | `EmployeeEvaluationController@store` | Simpan evaluasi periode baru |
| `DELETE` | `/employees/{employee}/evaluations/{evaluation}` | `employees.evaluations.destroy` | `EmployeeEvaluationController@destroy` | Hapus riwayat evaluasi |
| `GET` | `/units` | `units.index` | `UnitController@index` | Daftar unit & kapasitas SDM |
| `POST` | `/units` | `units.store` | `UnitController@store` | Tambah unit baru |
| `PUT/PATCH` | `/units/{unit}` | `units.update` | `UnitController@update` | Perbarui kapasitas & data unit |
| `DELETE` | `/units/{unit}` | `units.destroy` | `UnitController@destroy` | Hapus unit (terproteksi jika masih berpenghuni) |

---

## 6. Alasan Pemilihan Teknologi

| Komponen | Peran dalam Sistem | Analogi Sederhana |
| :--- | :--- | :--- |
| **Laravel 13 (PHP `^8.3`)** | Mengatur validasi formulir, aturan bisnis pensiun, proteksi data, dan koneksi ke MySQL. | Seperti kepala tata usaha yang memeriksa kelengkapan berkas sebelum masuk arsip resmi. |
| **Inertia.js + React 19** | Menghubungkan Laravel langsung ke komponen React tanpa perlu membangun REST API terpisah. | Seperti layanan satu pintu: perpindahan halaman cepat tanpa perlu muat ulang layar dari awal. |
| **Tailwind CSS v4** | Menjaga konsistensi tata letak, warna korporat, kontras teks, dan responsivitas layar HP hingga desktop. | Seperti pedoman desain interior kantor agar ruang rapat dan loket layanan tertata rapi. |
| **MySQL** | Menyimpan data relasional antar unit, pegawai, dokumen, dan evaluasi secara aman dan terstruktur. | Seperti lemari arsip terkunci dengan nomor indeks agar pencarian ribuan pegawai tetap cepat. |
| **Spatie Query Builder** | Menyederhanakan fitur cari, saring, dan urutkan pada URL tanpa menulis kode SQL kondisional panjang. | Seperti penyaring katalog buku berdasarkan pengarang, rak, dan tahun sekaligus. |
| **Tightenco Ziggy** | Membagikan nama rute Laravel ke JavaScript (`route('employees.show', id)`) agar URL tidak ditulis manual. | Seperti daftar ekstensi telepon internal yang otomatis cocok meski nomor ruang berubah. |
| **Recharts, Lucide & Sonner** | Menyajikan 4 grafik interaktif, ikon fungsional yang konsisten, serta notifikasi toast setiap aksi CRUD. | Seperti papan grafik rapat pimpinan disertai bel konfirmasi saat berkas tersimpan. |

---

## 7. Pengujian Otomatis (PHPUnit)

Pengujian fitur utama terdapat di `tests/Feature/SimpegKmsTest.php` dan dijalankan menggunakan konfigurasi `phpunit.xml` (database SQLite `:memory:` sehingga **aman** dan tidak menyentuh data MySQL `simpeg_kms` di lingkungan lokal):

```bash
php artisan test
# atau format ringkas:
php artisan test --compact
```

Cakupan skenario yang diuji otomatis:
1. **`test_dashboard_displays_seeded_kpis_charts_and_monitoring_rows`**: Memverifikasi KPI (`24` aktif, `25` total, `5` mendekati pensiun, `1` unit overload, `1` unit kekurangan), struktur 3 grafik distribusi/kapasitas, dan `24` baris monitoring pegawai aktif.
2. **`test_employees_index_supports_spatie_query_builder_search_and_filters`**: Memverifikasi sorting default `name`, pencarian `filter[search]`, filter `filter[unit_id]`, dan filter `filter[retirement]=near`.
3. **`test_employee_full_crud_documents_and_evaluations`**: Memverifikasi create pegawai (beserta default `retirement_age`), view, update, upload berkas PDF ke `Storage::fake('public')`, hapus dokumen, simpan & hapus evaluasi, hingga hapus pegawai.
4. **`test_units_crud_and_delete_protection_when_occupied`**: Memverifikasi daftar unit, proteksi penolakan hapus unit `FTI` yang masih berpenghuni (`session error`), serta create, update, dan delete unit kosong (`LPPM`).

---

## 8. Panduan Instalasi Lokal (Windows & macOS Tahoe)

Panduan instalasi lengkap dari pemasangan alat hingga menjalankan aplikasi secara lokal sudah dipisahkan per sistem operasi di dalam folder `docs/`:

- **Pengguna Windows (Laragon + MySQL):** Buka [docs/INSTALASI_WINDOWS.md](./docs/INSTALASI_WINDOWS.md)
- **Pengguna macOS Tahoe (Homebrew + DBngin):** Buka [docs/INSTALASI_MACOS_TAHOE.md](./docs/INSTALASI_MACOS_TAHOE.md)

Ringkasan alur instalasi di kedua platform:
1. Pastikan syarat minimum terpasang: **Git**, **PHP `^8.3`** (ekstensi `pdo_mysql`, `pdo_sqlite`, `mbstring`, `fileinfo`, `openssl`), **Composer 2**, **Node.js `^20.19.0` atau `>=22.12.0`**, dan **MySQL 8**.
2. Clone repositori: `git clone https://github.com/SAKATA-REPOSITORY/case-1-karyawan-kms.git`
3. Pasang dependensi: `composer install` dan `npm install`
4. Siapkan `.env` (dari `.env.example` atau konfigurasi MySQL `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_DATABASE=simpeg_kms`, `DB_USERNAME=root`)
5. Siapkan aplikasi & database: `php artisan key:generate`, `php artisan storage:link`, `php artisan migrate:fresh --seed`, dan `npm run build`
6. Jalankan `php artisan serve` lalu buka `http://127.0.0.1:8000` (atau jalankan `php artisan test` untuk uji otomatis).

---

## 9. Panduan Deploy ke Internet (Produksi)

1. **Siapkan Lingkungan Server:**
   - Gunakan VPS (Ubuntu/Nginx) atau hosting yang mendukung **PHP `^8.3`** (ekstensi `pdo_mysql`, `mbstring`, `fileinfo`, `openssl`, `curl`, `xml`, `zip`, `tokenizer`), **MySQL 8.0+**, **Composer**, dan **Node.js `^20.19.0` / `>=22.12.0`**.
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
4. **Konfigurasi Web Server & Batas Upload:**
   - Arahkan `root` Nginx atau `DocumentRoot` Apache langsung ke folder **`public/`** di dalam proyek, bukan folder root proyek, agar file `.env` dan kode sumber terlindungi.
   - Contoh pengaturan penting di server block Nginx (termasuk batas upload agar dokumen 5 MB tidak terkena error `413 Request Entity Too Large`):
     ```nginx
     root /var/www/simpeg-kms/public;
     index index.php;
     client_max_body_size 10M;

     location / {
         try_files $uri $uri/ /index.php?$query_string;
     }
     ```
   - Pastikan juga `php.ini` PHP-FPM memakai `upload_max_filesize = 10M` dan `post_max_size = 12M`, serta folder `storage/` dan `bootstrap/cache/` dapat ditulis oleh user web server (`www-data`).
5. **HTTPS & Pencadangan Berkala:**
   - Aktifkan sertifikat SSL (HTTPS), misalnya dengan Certbot / Let's Encrypt.
   - Jadwalkan backup harian database MySQL (`mysqldump`) dan folder `storage/app/public/employee-documents` tempat file unggahan pegawai disimpan.

---

## 10. Troubleshooting Umum & Infrastruktur Sistem

*(Untuk kendala instalasi khusus sistem operasi, lihat bagian Troubleshooting di [docs/INSTALASI_WINDOWS.md](./docs/INSTALASI_WINDOWS.md) atau [docs/INSTALASI_MACOS_TAHOE.md](./docs/INSTALASI_MACOS_TAHOE.md).)*

| Modul / Lapisan | Gejala Error | Penyebab Utama | Solusi Cepat |
| :--- | :--- | :--- | :--- |
| **Database MySQL** | `SQLSTATE[HY000] [2002] Connection refused` / `No such file or directory` | Layanan MySQL di Laragon/DBngin belum dinyalakan, atau `.env` memakai `DB_HOST=localhost` alih-alih `127.0.0.1`. | Nyalakan MySQL pada port `3306` dan pastikan `.env` berisi `DB_HOST=127.0.0.1`. |
| **Database MySQL** | `SQLSTATE[HY000] [1049] Unknown database 'simpeg_kms'` atau `[1045] Access denied` | Database `simpeg_kms` belum dibuat atau `DB_USERNAME`/`DB_PASSWORD` di `.env` tidak sesuai server MySQL lokal. | Buat database `simpeg_kms` dan samakan kredensial `.env`, lalu jalankan `php artisan config:clear`. |
| **Encryption Key** | `No application encryption key has been specified` (`MissingAppKeyException`) | File `.env` baru dibuat namun `APP_KEY` masih kosong. | Jalankan `php artisan key:generate` lalu `php artisan config:clear`. |
| **PDO Driver** | `could not find driver` (`PDOException`) di aplikasi atau `php artisan test` | Ekstensi `pdo_mysql` (aplikasi) atau `pdo_sqlite` (PHPUnit) belum aktif pada PHP CLI atau web server. | Aktifkan `pdo_mysql` dan `pdo_sqlite` di `php.ini` (Laragon PHP Extensions atau Homebrew PHP). |
| **Session / CSRF** | Error `419 Page Expired` (`TokenMismatchException`) saat menyimpan atau menghapus data | Sesi browser kedaluwarsa, `SESSION_DRIVER=database` saat tabel `sessions` belum siap, atau cache konfigurasi usang. | Refresh halaman, pastikan `SESSION_DRIVER=file` di `.env`, lalu jalankan `php artisan optimize:clear`. |
| **Vite / Frontend** | `Vite manifest not found at: public/build/manifest.json` atau blank setelah menutup `npm run dev` | Aset frontend belum dikompilasi, Node.js di bawah syarat Vite 8, atau file `public/hot` tertinggal setelah dev server berhenti. | Hapus `public/hot` jika ada, pastikan Node `>=20.19.0` / `>=22.12.0`, lalu jalankan `npm run build` (atau `npm run dev` saat pengembangan). |
| **Ziggy Routing** | `Ziggy error: route '...' is not in the route list` | Cache rute Laravel usang atau `@routes` tidak termuat di `app.blade.php`. | Jalankan `php artisan route:clear` dan muat ulang browser. |
| **Storage Link & Upload** | File dokumen yang baru diunggah gagal diunduh (`404`), ditolak (`413`), atau `Permission denied` | Tautan simbolis `public/storage` belum dibuat, `upload_max_filesize` PHP (`2M`) terlalu kecil, atau folder `storage/` terkunci. | Jalankan `php artisan storage:link`, atur `upload_max_filesize = 10M` & `post_max_size = 12M`, dan beri izin tulis `storage/` serta `bootstrap/cache/`. |
| **Composer / PHP** | Error kompatibilitas atau `Allowed memory size exhausted` saat `composer install` | Versi PHP CLI di bawah `8.3`, ekstensi wajib nonaktif, atau `memory_limit` terlalu kecil. | Gunakan PHP `>= 8.3`, aktifkan ekstensi wajib, atau jalankan `php -d memory_limit=-1 $(which composer) install`. |
| **Reset Demo** | Data uji coba rusak atau ingin kembali ke 5 unit dan 25 pegawai awal | Data sudah banyak diubah selama demonstrasi. | Jalankan `php artisan migrate:fresh --seed`. |
