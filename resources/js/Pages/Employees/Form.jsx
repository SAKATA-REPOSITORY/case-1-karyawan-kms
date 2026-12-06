import { useMemo, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CalendarClock, Save } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import { Button } from '../../Components/ui/Button';
import { FormField } from '../../Components/ui/FormField';

function defaultRetirementAgeForPosition(position) {
    if (position === 'Staf/Tendik') return 60;
    if (position === 'Guru Besar') return 70;
    return 65;
}

export default function EmployeeForm({ employee = null, units = [], options = {} }) {
    const isEditing = Boolean(employee);
    const [ageManuallyChanged, setAgeManuallyChanged] = useState(isEditing);

    const { data, setData, post, put, processing, errors } = useForm({
        unit_id: employee?.unit_id ? String(employee.unit_id) : units[0]?.id ? String(units[0].id) : '',
        nip: employee?.nip || '',
        name: employee?.name || '',
        email: employee?.email || '',
        birth_date: employee?.birth_date || '',
        family_card_number: employee?.family_card_number || '',
        children_count: employee?.children_count ?? 0,
        education_grade: employee?.education_grade || 'S2',
        functional_position: employee?.functional_position || 'Lektor',
        tupoksi: employee?.tupoksi || '',
        retirement_age: employee?.retirement_age ?? 65,
        status: employee?.status || 'Aktif',
    });

    const handlePositionChange = (nextPosition) => {
        setData((prev) => ({
            ...prev,
            functional_position: nextPosition,
            retirement_age: ageManuallyChanged
                ? prev.retirement_age
                : defaultRetirementAgeForPosition(nextPosition),
        }));
    };

    const retirementPreview = useMemo(() => {
        if (!data.birth_date || !data.retirement_age) return null;
        const parsed = new Date(`${data.birth_date}T00:00:00`);
        if (Number.isNaN(parsed.getTime())) return null;

        const targetDate = new Date(parsed);
        targetDate.setFullYear(targetDate.getFullYear() + Number(data.retirement_age));

        const diffDays = (targetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
        const yearsLeft = Math.max(0, Number((diffDays / 365.25).toFixed(1)));

        return {
            formattedDate: targetDate.toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
            }),
            yearsLeft,
        };
    }, [data.birth_date, data.retirement_age]);

    const handleSubmit = (event) => {
        event.preventDefault();
        if (isEditing) {
            put(route('employees.update', employee.id));
        } else {
            post(route('employees.store'));
        }
    };

    return (
        <AppLayout
            title={isEditing ? `Edit Profil: ${employee.name}` : 'Tambah Pegawai Baru'}
            subtitle={
                isEditing
                    ? 'Perbarui data kepegawaian, susunan keluarga, penempatan unit, atau tugas pokok.'
                    : 'Lengkapi identitas pegawai, data keluarga, dan penempatan unit kerja.'
            }
            actions={
                <Link
                    href={isEditing ? route('employees.show', employee.id) : route('employees.index')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-500 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
                >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Kembali</span>
                </Link>
            }
        >
            <Head title={isEditing ? `Edit ${employee.name}` : 'Tambah Pegawai'} />

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <h2 className="text-base font-semibold text-slate-900">
                        1. Identitas Pegawai &amp; Data Keluarga
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Data nomor induk, tanggal lahir untuk proyeksi pensiun, serta informasi Kartu Keluarga.
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <FormField id="nip" label="NIP" required error={errors.nip}>
                            {(fieldProps) => (
                                <input
                                    {...fieldProps}
                                    type="text"
                                    value={data.nip}
                                    onChange={(e) => setData('nip', e.target.value)}
                                    placeholder="Contoh: 198504122010121001"
                                />
                            )}
                        </FormField>

                        <FormField id="name" label="Nama Lengkap (beserta gelar)" required error={errors.name} className="sm:col-span-2">
                            {(fieldProps) => (
                                <input
                                    {...fieldProps}
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Nama lengkap beserta gelar akademik"
                                />
                            )}
                        </FormField>

                        <FormField id="email" label="Alamat Email Institusi" required error={errors.email}>
                            {(fieldProps) => (
                                <input
                                    {...fieldProps}
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="nama@kampus.ac.id"
                                />
                            )}
                        </FormField>

                        <FormField id="birth_date" label="Tanggal Lahir" required error={errors.birth_date}>
                            {(fieldProps) => (
                                <input
                                    {...fieldProps}
                                    type="date"
                                    value={data.birth_date}
                                    onChange={(e) => setData('birth_date', e.target.value)}
                                />
                            )}
                        </FormField>

                        <FormField id="family_card_number" label="Nomor Kartu Keluarga (KK)" required error={errors.family_card_number}>
                            {(fieldProps) => (
                                <input
                                    {...fieldProps}
                                    type="text"
                                    value={data.family_card_number}
                                    onChange={(e) => setData('family_card_number', e.target.value)}
                                    placeholder="16 digit nomor KK"
                                />
                            )}
                        </FormField>

                        <FormField
                            id="children_count"
                            label="Jumlah Anak"
                            required
                            hint="Dapat diperbarui sewaktu-waktu jika ada penambahan anggota keluarga."
                            error={errors.children_count}
                        >
                            {(fieldProps) => (
                                <input
                                    {...fieldProps}
                                    type="number"
                                    min={0}
                                    max={20}
                                    value={data.children_count}
                                    onChange={(e) => setData('children_count', Number(e.target.value))}
                                />
                            )}
                        </FormField>
                    </div>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <h2 className="text-base font-semibold text-slate-900">
                        2. Penempatan Unit, Jabatan &amp; Batas Pensiun
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Usia pensiun otomatis disesuaikan (60 tahun Tendik, 65 tahun Dosen, 70 tahun Guru Besar) dan dapat diubah manual.
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <FormField id="unit_id" label="Unit / Fakultas Penempatan" required error={errors.unit_id}>
                            {(fieldProps) => (
                                <select {...fieldProps} value={data.unit_id} onChange={(e) => setData('unit_id', e.target.value)}>
                                    <option value="">Pilih unit penempatan</option>
                                    {units.map((unit) => (
                                        <option key={unit.id} value={String(unit.id)}>
                                            {unit.code} - {unit.name}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </FormField>

                        <FormField id="education_grade" label="Jenjang Pendidikan Terakhir" required error={errors.education_grade}>
                            {(fieldProps) => (
                                <select {...fieldProps} value={data.education_grade} onChange={(e) => setData('education_grade', e.target.value)}>
                                    {(options.educationGrades || []).map((grade) => (
                                        <option key={grade} value={grade}>
                                            {grade}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </FormField>

                        <FormField id="functional_position" label="Jabatan Fungsional" required error={errors.functional_position}>
                            {(fieldProps) => (
                                <select {...fieldProps} value={data.functional_position} onChange={(e) => handlePositionChange(e.target.value)}>
                                    {(options.functionalPositions || []).map((pos) => (
                                        <option key={pos} value={pos}>
                                            {pos}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </FormField>

                        <FormField id="retirement_age" label="Batas Usia Pensiun (Tahun)" required error={errors.retirement_age}>
                            {(fieldProps) => (
                                <input
                                    {...fieldProps}
                                    type="number"
                                    min={50}
                                    max={75}
                                    value={data.retirement_age}
                                    onChange={(e) => {
                                        setAgeManuallyChanged(true);
                                        setData('retirement_age', Number(e.target.value));
                                    }}
                                />
                            )}
                        </FormField>

                        <FormField id="status" label="Status Kepegawaian" required error={errors.status}>
                            {(fieldProps) => (
                                <select {...fieldProps} value={data.status} onChange={(e) => setData('status', e.target.value)}>
                                    {(options.statuses || []).map((st) => (
                                        <option key={st} value={st}>
                                            {st}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </FormField>

                        {retirementPreview && (
                            <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3.5 text-xs text-blue-900">
                                <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" strokeWidth={1.75} aria-hidden="true" />
                                <div>
                                    <p className="font-semibold">Prakiraan Pensiun Otomatis</p>
                                    <p className="mt-0.5">
                                        {retirementPreview.formattedDate} (sisa {retirementPreview.yearsLeft} tahun)
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <h2 className="text-base font-semibold text-slate-900">
                        3. Tugas Pokok &amp; Fungsi (Tupoksi)
                    </h2>

                    <div className="mt-4">
                        <FormField
                            id="tupoksi"
                            label="Deskripsi Tupoksi Pegawai"
                            required
                            hint="Tuliskan tanggung jawab inti yang dipantau pada dashboard eksekutif."
                            error={errors.tupoksi}
                        >
                            {(fieldProps) => (
                                <textarea
                                    {...fieldProps}
                                    rows={4}
                                    value={data.tupoksi}
                                    onChange={(e) => setData('tupoksi', e.target.value)}
                                    placeholder="Uraikan tugas pokok dan tanggung jawab utama pegawai di unit penempatan..."
                                />
                            )}
                        </FormField>
                    </div>
                </section>

                <div className="flex flex-wrap items-center justify-end gap-3">
                    <Link
                        href={isEditing ? route('employees.show', employee.id) : route('employees.index')}
                        className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-500 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
                    >
                        Batal
                    </Link>
                    <Button type="submit" disabled={processing}>
                        <Save className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        <span>{processing ? 'Menyimpan...' : isEditing ? 'Simpan Perubahan' : 'Simpan Pegawai Baru'}</span>
                    </Button>
                </div>
            </form>
        </AppLayout>
    );
}
