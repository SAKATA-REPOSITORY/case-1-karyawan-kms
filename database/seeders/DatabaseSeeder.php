<?php

namespace Database\Seeders;

use App\Models\Employee;
use App\Models\EmployeeDocument;
use App\Models\EmployeeEvaluation;
use App\Models\Unit;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $unitsData = [
            [
                'code' => 'FTI',
                'name' => 'Fakultas Teknologi Informasi',
                'ideal_capacity' => 6,
                'description' => 'Mengelola program studi Teknik Informatika, Sistem Informasi, dan riset transformasi digital kampus.',
            ],
            [
                'code' => 'FEB',
                'name' => 'Fakultas Ekonomi dan Bisnis',
                'ideal_capacity' => 6,
                'description' => 'Menyelenggarakan pendidikan manajemen, akuntansi, dan ekonomi pembangunan daerah.',
            ],
            [
                'code' => 'FKIP',
                'name' => 'Fakultas Keguruan dan Ilmu Pendidikan',
                'ideal_capacity' => 5,
                'description' => 'Mengelola pendidikan guru, kurikulum pembelajaran, serta program pengabdian sekolah mitra.',
            ],
            [
                'code' => 'FH',
                'name' => 'Fakultas Hukum',
                'ideal_capacity' => 6,
                'description' => 'Menyelenggarakan kajian hukum perdata, pidana, tata negara, dan layanan bantuan hukum.',
            ],
            [
                'code' => 'BAAK',
                'name' => 'Biro Administrasi Akademik dan Kemahasiswaan',
                'ideal_capacity' => 3,
                'description' => 'Menangani registrasi mahasiswa, penjadwalan perkuliahan, pelaporan PDDIKTI, dan layanan wisuda.',
            ],
        ];

        $units = [];
        foreach ($unitsData as $unitItem) {
            $units[$unitItem['code']] = Unit::create($unitItem);
        }

        $today = Carbon::today();

        // Birth dates for near-retirement staff are anchored relative to today so 5 active employees retire within 1 to 4 years.
        $birthDateForYearsRemaining = function (int $retirementAge, float $yearsRemaining) use ($today): string {
            $daysRemaining = (int) round($yearsRemaining * 365.25);

            return $today->copy()->addDays($daysRemaining)->subYears($retirementAge)->toDateString();
        };

        $employeesData = [
            // FTI: 8 active employees (ideal 6 -> Overload)
            [
                'unit' => 'FTI',
                'nip' => '196304121990031001',
                'name' => 'Prof. Dr. Hendra Wijaya, M.Kom.',
                'email' => 'hendra.wijaya@kampus.ac.id',
                'birth_date' => $birthDateForYearsRemaining(70, 1.4),
                'family_card_number' => '3273011204630001',
                'children_count' => 3,
                'education_grade' => 'S3',
                'functional_position' => 'Guru Besar',
                'tupoksi' => 'Memimpin kelompok riset rekayasa perangkat lunak, membimbing disertasi doktoral, dan menjadi penjamin mutu publikasi internasional.',
                'retirement_age' => 70,
                'status' => 'Aktif',
                'eval' => [92, 86, 94, 95, 'Selesai', 'Produktivitas publikasi bereputasi tinggi dan pembimbingan riset berjalan optimal.'],
            ],
            [
                'unit' => 'FTI',
                'nip' => '197608192005012002',
                'name' => 'Dr. Ratna Sari Dewi, M.T.',
                'email' => 'ratna.dewi@kampus.ac.id',
                'birth_date' => '1976-08-19',
                'family_card_number' => '3273021908760004',
                'children_count' => 2,
                'education_grade' => 'S3',
                'functional_position' => 'Lektor Kepala',
                'tupoksi' => 'Mengampu mata kuliah arsitektur sistem terdistribusi, mengoordinasi akreditasi program studi, dan mengelola hibah penelitian.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [88, 92, 89, 90, 'Perlu Perhatian', 'Beban kerja pengajaran dan akreditasi tinggi; perlu redistribusi jam mengajar.'],
            ],
            [
                'unit' => 'FTI',
                'nip' => '198405112010121003',
                'name' => 'Budi Santoso, S.Kom., M.Cs.',
                'email' => 'budi.santoso@kampus.ac.id',
                'birth_date' => '1984-05-11',
                'family_card_number' => '3273031105840007',
                'children_count' => 2,
                'education_grade' => 'S2',
                'functional_position' => 'Lektor',
                'tupoksi' => 'Mengajar basis data lanjut, membimbing tugas akhir sarjana, dan mengawal integrasi repositori data akademik.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [84, 88, 85, 86, 'On Track', 'Capaian pembelajaran dan bimbingan skripsi semester berjalan sesuai jadwal.'],
            ],
            [
                'unit' => 'FTI',
                'nip' => '198911242015041004',
                'name' => 'Arif Rahman Hakim, M.Kom.',
                'email' => 'arif.hakim@kampus.ac.id',
                'birth_date' => '1989-11-24',
                'family_card_number' => '3273042411890002',
                'children_count' => 1,
                'education_grade' => 'S2',
                'functional_position' => 'Asisten Ahli',
                'tupoksi' => 'Mengajar pemrograman web modern, mendampingi praktikum rekayasa aplikasi, dan membina tim kompetisi mahasiswa.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [82, 85, 84, 83, 'On Track', 'Inovasi modul praktikum berjalan baik dan respons mahasiswa positif.'],
            ],
            [
                'unit' => 'FTI',
                'nip' => '199103072018032005',
                'name' => 'Nadia Putri Lestari, M.T.I.',
                'email' => 'nadia.lestari@kampus.ac.id',
                'birth_date' => '1991-03-07',
                'family_card_number' => '3273050703910009',
                'children_count' => 1,
                'education_grade' => 'S2',
                'functional_position' => 'Asisten Ahli',
                'tupoksi' => 'Mengampu mata kuliah tata kelola TI, menyusun borang evaluasi diri fakultas, dan membimbing magang industri.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [79, 91, 80, 82, 'Perlu Perhatian', 'Tingkat beban administratif tinggi menjelang audit mutu internal.'],
            ],
            [
                'unit' => 'FTI',
                'nip' => '198706152014021006',
                'name' => 'Dimas Prasetyo Nugroho, S.T., M.Kom.',
                'email' => 'dimas.nugroho@kampus.ac.id',
                'birth_date' => '1987-06-15',
                'family_card_number' => '3273061506870003',
                'children_count' => 2,
                'education_grade' => 'S2',
                'functional_position' => 'Lektor',
                'tupoksi' => 'Mengelola kurikulum jaringan komputer, keamanan siber kampus, dan pelatihan sertifikasi mahasiswa.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [90, 82, 88, 91, 'Selesai', 'Program sertifikasi keamanan jaringan terlaksana 100% tepat waktu.'],
            ],
            [
                'unit' => 'FTI',
                'nip' => '199309022019031007',
                'name' => 'Fajar Kurniawan, S.Kom.',
                'email' => 'fajar.kurniawan@kampus.ac.id',
                'birth_date' => '1993-09-02',
                'family_card_number' => '3273070209930005',
                'children_count' => 0,
                'education_grade' => 'S1',
                'functional_position' => 'Staf/Tendik',
                'tupoksi' => 'Mengelola infrastruktur laboratorium komputer FTI, pemeliharaan server praktikum, dan inventarisasi perangkat keras.',
                'retirement_age' => 60,
                'status' => 'Aktif',
                'eval' => [85, 89, 86, 84, 'On Track', 'Kesiapan perangkat laboratorium terjaga sepanjang semester aktif.'],
            ],
            [
                'unit' => 'FTI',
                'nip' => '199502182020122008',
                'name' => 'Siti Aminah Rahmawati, A.Md.Kom.',
                'email' => 'siti.rahmawati@kampus.ac.id',
                'birth_date' => '1995-02-18',
                'family_card_number' => '3273081802950008',
                'children_count' => 1,
                'education_grade' => 'D3',
                'functional_position' => 'Staf/Tendik',
                'tupoksi' => 'Melayani administrasi akademik mahasiswa FTI, verifikasi berkas yudisium, dan arsip surat tugas dosen.',
                'retirement_age' => 60,
                'status' => 'Aktif',
                'eval' => [87, 84, 85, 83, 'On Track', 'Pelayanan administrasi mahasiswa berjalan tertib dengan waktu respon cepat.'],
            ],

            // FEB: 6 active employees (ideal 6 -> Normal)
            [
                'unit' => 'FEB',
                'nip' => '195809101986031009',
                'name' => 'Prof. Dr. Bambang Sudjatmiko, M.Si.',
                'email' => 'bambang.sudjatmiko@kampus.ac.id',
                'birth_date' => $birthDateForYearsRemaining(70, 2.2),
                'family_card_number' => '3273091009580001',
                'children_count' => 3,
                'education_grade' => 'S3',
                'functional_position' => 'Guru Besar',
                'tupoksi' => 'Memimpin senat akademik fakultas, mengampu metodologi riset ekonomi makro, dan membina dosen muda.',
                'retirement_age' => 70,
                'status' => 'Aktif',
                'eval' => [91, 74, 92, 96, 'Selesai', 'Kontribusi keilmuan dan pendampingan hibah riset dosen junior sangat baik.'],
            ],
            [
                'unit' => 'FEB',
                'nip' => '197904222006042010',
                'name' => 'Dr. Maya Kusumawardhani, S.E., M.Ak.',
                'email' => 'maya.kusuma@kampus.ac.id',
                'birth_date' => '1979-04-22',
                'family_card_number' => '3273102204790004',
                'children_count' => 2,
                'education_grade' => 'S3',
                'functional_position' => 'Lektor Kepala',
                'tupoksi' => 'Mengajar akuntansi sektor publik, mengevaluasi laporan keuangan unit bisnis kampus, dan membimbing tesis magister.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [89, 80, 90, 91, 'On Track', 'Penyelesaian target riset dan pengabdian masyarakat sesuai rencana kerja.'],
            ],
            [
                'unit' => 'FEB',
                'nip' => '198310152009121011',
                'name' => 'Teguh Prasetyo, S.E., M.M.',
                'email' => 'teguh.prasetyo@kampus.ac.id',
                'birth_date' => '1983-10-15',
                'family_card_number' => '3273111510830006',
                'children_count' => 2,
                'education_grade' => 'S2',
                'functional_position' => 'Lektor',
                'tupoksi' => 'Mengampu manajemen sumber daya manusia, menjalin kemitraan UMKM binaan, dan menjadi dosen wali mahasiswa.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [83, 78, 84, 85, 'On Track', 'Pendampingan program inkubasi bisnis mahasiswa berjalan konsisten.'],
            ],
            [
                'unit' => 'FEB',
                'nip' => '199007092016032012',
                'name' => 'Rina Oktaviani, S.E., M.Sc.',
                'email' => 'rina.oktaviani@kampus.ac.id',
                'birth_date' => '1990-07-09',
                'family_card_number' => '3273120907900002',
                'children_count' => 1,
                'education_grade' => 'S2',
                'functional_position' => 'Asisten Ahli',
                'tupoksi' => 'Mengajar ekonometrika terapan, mengelola jurnal ilmiah fakultas, dan menyusun modul ajar digital.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [86, 79, 85, 87, 'On Track', 'Terbitan jurnal berkala fakultas terbit tepat waktu dengan indeksasi terjaga.'],
            ],
            [
                'unit' => 'FEB',
                'nip' => '198812032014041013',
                'name' => 'Bagus Setiawan, S.Ak.',
                'email' => 'bagus.setiawan@kampus.ac.id',
                'birth_date' => '1988-12-03',
                'family_card_number' => '3273130312880005',
                'children_count' => 2,
                'education_grade' => 'S1',
                'functional_position' => 'Staf/Tendik',
                'tupoksi' => 'Mengelola administrasi anggaran operasional FEB, verifikasi SPJ kegiatan fakultas, dan pelaporan serapan dana.',
                'retirement_age' => 60,
                'status' => 'Aktif',
                'eval' => [90, 76, 89, 88, 'Selesai', 'Rekonsiliasi anggaran triwulan rampung tanpa temuan koreksi.'],
            ],
            [
                'unit' => 'FEB',
                'nip' => '196505201992032014',
                'name' => 'Sri Wahyuni, A.Md.',
                'email' => 'sri.wahyuni@kampus.ac.id',
                'birth_date' => $birthDateForYearsRemaining(60, 2.8),
                'family_card_number' => '3273142005650001',
                'children_count' => 3,
                'education_grade' => 'D3',
                'functional_position' => 'Staf/Tendik',
                'tupoksi' => 'Mengelola arsip persuratan dekanat FEB, penjadwalan ruang ujian skripsi, dan dokumentasi rapat pimpinan.',
                'retirement_age' => 60,
                'status' => 'Aktif',
                'eval' => [84, 72, 86, 85, 'On Track', 'Kearsipan surat masuk dan keluar tersusun rapi; siap transfer pengetahuan ke staf baru.'],
            ],

            // FKIP: 4 active + 1 Cuti (ideal 5 -> 4 active = Normal)
            [
                'unit' => 'FKIP',
                'nip' => '196401181989032015',
                'name' => 'Dr. Sri Mulyani Handayani, M.Pd.',
                'email' => 'sri.handayani@kampus.ac.id',
                'birth_date' => $birthDateForYearsRemaining(65, 3.5),
                'family_card_number' => '3273151801640003',
                'children_count' => 2,
                'education_grade' => 'S3',
                'functional_position' => 'Lektor Kepala',
                'tupoksi' => 'Mengampu evaluasi pembelajaran, memimpin tim penjaminan mutu PPG, dan mengawal kemitraan sekolah laboratorium.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [88, 82, 89, 92, 'On Track', 'Koordinasi program PPL mahasiswa bersama dinas pendidikan terlaksana lancar.'],
            ],
            [
                'unit' => 'FKIP',
                'nip' => '198108292008011016',
                'name' => 'Agus Salim Pratama, S.Pd., M.Pd.',
                'email' => 'agus.pratama@kampus.ac.id',
                'birth_date' => '1981-08-29',
                'family_card_number' => '3273162908810004',
                'children_count' => 2,
                'education_grade' => 'S2',
                'functional_position' => 'Lektor',
                'tupoksi' => 'Mengajar pengembangan media pembelajaran digital, membimbing penelitian tindakan kelas, dan mengampu microteaching.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [80, 81, 82, 84, 'On Track', 'Pengembangan perangkat ajar berbasis kurikulum merdeka berjalan sesuai target.'],
            ],
            [
                'unit' => 'FKIP',
                'nip' => '199204142018032017',
                'name' => 'Dewi Anggraini, M.Pd.',
                'email' => 'dewi.anggraini@kampus.ac.id',
                'birth_date' => '1992-04-14',
                'family_card_number' => '3273171404920007',
                'children_count' => 1,
                'education_grade' => 'S2',
                'functional_position' => 'Asisten Ahli',
                'tupoksi' => 'Mengampu psikologi pendidikan dan bimbingan konseling mahasiswa baru di lingkungan FKIP.',
                'retirement_age' => 65,
                'status' => 'Cuti',
                'eval' => [75, 45, 78, 82, 'On Track', 'Sedang menjalani cuti melahirkan; tugas pengajaran dialihkan sementara ke tim dosen serumpun.'],
            ],
            [
                'unit' => 'FKIP',
                'nip' => '198611052012121018',
                'name' => 'Eko Yulianto, S.Pd.',
                'email' => 'eko.yulianto@kampus.ac.id',
                'birth_date' => '1986-11-05',
                'family_card_number' => '3273180511860002',
                'children_count' => 2,
                'education_grade' => 'S1',
                'functional_position' => 'Staf/Tendik',
                'tupoksi' => 'Mengelola laboratorium microteaching, koordinasi jadwal PPL sekolah mitra, dan dokumentasi sertifikat pendidik.',
                'retirement_age' => 60,
                'status' => 'Aktif',
                'eval' => [85, 79, 86, 84, 'On Track', 'Penjadwalan praktik mengajar seluruh peserta PPL semester genap selesai tepat waktu.'],
            ],
            [
                'unit' => 'FKIP',
                'nip' => '197803122005012019',
                'name' => 'Lilik Suryani, S.Pd., M.Hum.',
                'email' => 'lilik.suryani@kampus.ac.id',
                'birth_date' => '1978-03-12',
                'family_card_number' => '3273191203780005',
                'children_count' => 3,
                'education_grade' => 'S2',
                'functional_position' => 'Lektor',
                'tupoksi' => 'Mengampu mata kuliah linguistik terapan, membina unit kegiatan literasi kampus, dan menyunting prosiding seminar.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [87, 83, 88, 89, 'Selesai', 'Prosiding seminar nasional pendidikan terbit sesuai tenggat waktu.'],
            ],

            // FH: 3 active employees (ideal 6 -> Kekurangan)
            [
                'unit' => 'FH',
                'nip' => '195711221985031020',
                'name' => 'Prof. Dr. Ahmad Fauzi, S.H., M.H.',
                'email' => 'ahmad.fauzi@kampus.ac.id',
                'birth_date' => $birthDateForYearsRemaining(70, 4.3),
                'family_card_number' => '3273202211570001',
                'children_count' => 4,
                'education_grade' => 'S3',
                'functional_position' => 'Guru Besar',
                'tupoksi' => 'Mengampu hukum tata negara, memimpin klinik konsultasi hukum masyarakat, dan menjadi saksi ahli kebijakan daerah.',
                'retirement_age' => 70,
                'status' => 'Aktif',
                'eval' => [90, 94, 91, 95, 'Perlu Perhatian', 'Beban kelas besar sangat padat akibat rasio dosen Fakultas Hukum yang masih kurang.'],
            ],
            [
                'unit' => 'FH',
                'nip' => '197706042006041021',
                'name' => 'Dr. Ridwan Kamiluddin, S.H., M.H.',
                'email' => 'ridwan.kamiluddin@kampus.ac.id',
                'birth_date' => '1977-06-04',
                'family_card_number' => '3273210406770003',
                'children_count' => 2,
                'education_grade' => 'S3',
                'functional_position' => 'Lektor Kepala',
                'tupoksi' => 'Mengajar hukum acara pidana, mengoordinasi peradilan semu mahasiswa, dan menyusun kajian naskah akademik.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [72, 95, 76, 85, 'Perlu Perhatian', 'Keterbatasan jumlah dosen menyebabkan penundaan penyelesaian artikel riset semester ini.'],
            ],
            [
                'unit' => 'FH',
                'nip' => '199109182019032022',
                'name' => 'Putri Maharani, S.H., M.Kn.',
                'email' => 'putri.maharani@kampus.ac.id',
                'birth_date' => '1991-09-18',
                'family_card_number' => '3273221809910006',
                'children_count' => 1,
                'education_grade' => 'S2',
                'functional_position' => 'Asisten Ahli',
                'tupoksi' => 'Mengampu hukum bisnis dan kenotariatan, mendampingi tim debat hukum nasional, dan mengelola administrasi laboratorium hukum.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [74, 93, 78, 82, 'Perlu Perhatian', 'Membutuhkan penambahan tenaga pengajar pendamping untuk mata kuliah wajib semester ganjil.'],
            ],

            // BAAK: 3 active employees (ideal 3 -> Normal)
            [
                'unit' => 'BAAK',
                'nip' => '197402112000031023',
                'name' => 'Andi Wijanarko, S.Sos., M.A.P.',
                'email' => 'andi.wijanarko@kampus.ac.id',
                'birth_date' => '1974-02-11',
                'family_card_number' => '3273231102740002',
                'children_count' => 2,
                'education_grade' => 'S2',
                'functional_position' => 'Lektor Kepala',
                'tupoksi' => 'Kepala Biro Administrasi Akademik, menyelaraskan kalender akademik universitas, dan mengawasi pelaporan PDDIKTI.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [93, 81, 92, 91, 'Selesai', 'Sinkronisasi pelaporan semester ke PDDIKTI mencapai 100% sebelum tenggat nasional.'],
            ],
            [
                'unit' => 'BAAK',
                'nip' => '198905272015042024',
                'name' => 'Kartika Sari, S.Kom.',
                'email' => 'kartika.sari@kampus.ac.id',
                'birth_date' => '1989-05-27',
                'family_card_number' => '3273242705890004',
                'children_count' => 1,
                'education_grade' => 'S1',
                'functional_position' => 'Lektor',
                'tupoksi' => 'Mengelola sistem informasi akademik (SIAKAD), validasi ijazah nasional (PISN), dan integrasi data registrasi mahasiswa.',
                'retirement_age' => 65,
                'status' => 'Aktif',
                'eval' => [88, 79, 87, 89, 'On Track', 'Migrasi penomoran ijazah nasional berjalan tanpa kendala data.'],
            ],
            [
                'unit' => 'BAAK',
                'nip' => '199408132019031025',
                'name' => 'Reza Pahlevi, A.Md.',
                'email' => 'reza.pahlevi@kampus.ac.id',
                'birth_date' => '1994-08-13',
                'family_card_number' => '3273251308940009',
                'children_count' => 0,
                'education_grade' => 'D3',
                'functional_position' => 'Staf/Tendik',
                'tupoksi' => 'Melayani loket administrasi kemahasiswaan, legalisir dokumen akademik, dan penerbitan surat keterangan aktif kuliah.',
                'retirement_age' => 60,
                'status' => 'Aktif',
                'eval' => [86, 77, 85, 84, 'On Track', 'Rata-rata waktu layanan legalisir dan surat keterangan di bawah 1 hari kerja.'],
            ],
        ];

        foreach ($employeesData as $index => $item) {
            $evalData = $item['eval'];
            $unitCode = $item['unit'];

            $employee = Employee::create([
                'unit_id' => $units[$unitCode]->id,
                'nip' => $item['nip'],
                'name' => $item['name'],
                'email' => $item['email'],
                'birth_date' => $item['birth_date'],
                'family_card_number' => $item['family_card_number'],
                'children_count' => $item['children_count'],
                'education_grade' => $item['education_grade'],
                'functional_position' => $item['functional_position'],
                'tupoksi' => $item['tupoksi'],
                'retirement_age' => $item['retirement_age'],
                'status' => $item['status'],
            ]);

            // Seed current period evaluation (2026-S1) for all employees, plus historical 2025-S2 for the first 10.
            if ($index < 10) {
                EmployeeEvaluation::create([
                    'employee_id' => $employee->id,
                    'period' => '2025-S2',
                    'target_achievement' => max(60, $evalData[0] - 4),
                    'workload_score' => max(55, $evalData[1] - 3),
                    'performance_score' => max(60, $evalData[2] - 3),
                    'competency_score' => max(65, $evalData[3] - 2),
                    'competency_summary' => 'Evaluasi periode semester sebelumnya sebagai pembanding progres tahunan.',
                    'progress_status' => 'Selesai',
                ]);
            }

            EmployeeEvaluation::create([
                'employee_id' => $employee->id,
                'period' => '2026-S1',
                'target_achievement' => $evalData[0],
                'workload_score' => $evalData[1],
                'performance_score' => $evalData[2],
                'competency_score' => $evalData[3],
                'progress_status' => $evalData[4],
                'competency_summary' => $evalData[5],
            ]);

            // Seed repository documents (static archived snapshots, not live documents).
            EmployeeDocument::create([
                'employee_id' => $employee->id,
                'category' => 'Ijazah',
                'title' => "Salinan Ijazah Terakhir ({$employee->education_grade})",
                'file_path' => null,
                'change_note' => 'Arsip legalisir ijazah pendidikan terakhir saat pengangkatan.',
                'recorded_at' => '2023-08-15',
            ]);

            EmployeeDocument::create([
                'employee_id' => $employee->id,
                'category' => 'SK Jabatan',
                'title' => "SK Penetapan Jabatan {$employee->functional_position}",
                'file_path' => null,
                'change_note' => "Penetapan resmi jabatan fungsional di {$unitCode}.",
                'recorded_at' => '2024-03-10',
            ]);

            if ($employee->children_count >= 2) {
                EmployeeDocument::create([
                    'employee_id' => $employee->id,
                    'category' => 'Kartu Keluarga',
                    'title' => 'Kartu Keluarga Terbaru (Revisi Data Keluarga)',
                    'file_path' => null,
                    'change_note' => "Update KK penambahan anak ke-{$employee->children_count} dan pembaruan tanggungan.",
                    'recorded_at' => '2025-11-20',
                ]);
            } else {
                EmployeeDocument::create([
                    'employee_id' => $employee->id,
                    'category' => 'Kartu Keluarga',
                    'title' => 'Arsip Kartu Keluarga Pegawai',
                    'file_path' => null,
                    'change_note' => 'Pencatatan data keluarga awal ke dalam repositori kepegawaian.',
                    'recorded_at' => '2024-01-12',
                ]);
            }

            if ($index % 3 === 0) {
                EmployeeDocument::create([
                    'employee_id' => $employee->id,
                    'category' => 'Sertifikat Kompetensi',
                    'title' => 'Sertifikat Pelatihan Kepemimpinan dan Tata Kelola SDM',
                    'file_path' => null,
                    'change_note' => 'Pembaruan sertifikat kompetensi tahunan unit kerja.',
                    'recorded_at' => '2026-02-05',
                ]);
            }
        }
    }
}
