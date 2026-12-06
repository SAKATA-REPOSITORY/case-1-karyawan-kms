import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarClock,
    ClipboardCheck,
    Download,
    FileArchive,
    Pencil,
    Plus,
    Trash2,
    User,
} from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import { AvatarInitials } from '../../Components/ui/AvatarInitials';
import { Badge, getEmployeeStatusTone, getProgressTone } from '../../Components/ui/Badge';
import { Button } from '../../Components/ui/Button';
import { EmptyState } from '../../Components/ui/EmptyState';
import { FormField } from '../../Components/ui/FormField';
import { Modal } from '../../Components/ui/Modal';
import { ProgressBar } from '../../Components/ui/ProgressBar';
import { cn } from '../../lib/cn';

const TABS = [
    { id: 'profile', label: 'Profil & Prediksi Pensiun', icon: User },
    { id: 'documents', label: 'Repositori Dokumen', icon: FileArchive },
    { id: 'evaluations', label: 'Evaluasi & Progres', icon: ClipboardCheck },
];

function getInitialTab() {
    if (typeof window === 'undefined') return 'profile';
    const param = new URLSearchParams(window.location.search).get('tab');
    return param === 'documents' || param === 'evaluations' ? param : 'profile';
}

export default function EmployeeShow({ employee, options = {} }) {
    const [activeTab, setActiveTab] = useState(getInitialTab);
    const [showDocForm, setShowDocForm] = useState(false);
    const [showEvalForm, setShowEvalForm] = useState(false);
    const [deleteDocTarget, setDeleteDocTarget] = useState(null);
    const [deleteEvalTarget, setDeleteEvalTarget] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const documents = employee.documents || [];
    const evaluations = employee.evaluations || [];

    const docForm = useForm({
        category: options.documentCategories?.[0] || 'Kartu Keluarga',
        title: '',
        recorded_at: new Date().toISOString().slice(0, 10),
        change_note: '',
        file: null,
    });

    const evalForm = useForm({
        period: '2026-S2',
        target_achievement: 85,
        workload_score: 80,
        performance_score: 85,
        competency_score: 85,
        progress_status: 'On Track',
        competency_summary: '',
    });

    const handleDocSubmit = (event) => {
        event.preventDefault();
        docForm.post(route('employees.documents.store', employee.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                docForm.reset('title', 'change_note', 'file');
                setShowDocForm(false);
                setActiveTab('documents');
            },
        });
    };

    const handleEvalSubmit = (event) => {
        event.preventDefault();
        evalForm.post(route('employees.evaluations.store', employee.id), {
            preserveScroll: true,
            onSuccess: () => {
                evalForm.reset('competency_summary');
                setShowEvalForm(false);
                setActiveTab('evaluations');
            },
        });
    };

    const confirmDeleteDocument = () => {
        if (!deleteDocTarget) return;
        setIsDeleting(true);
        router.delete(
            route('employees.documents.destroy', { employee: employee.id, document: deleteDocTarget.id }),
            {
                preserveScroll: true,
                onSuccess: () => {
                    setDeleteDocTarget(null);
                    setActiveTab('documents');
                },
                onFinish: () => setIsDeleting(false),
            },
        );
    };

    const confirmDeleteEvaluation = () => {
        if (!deleteEvalTarget) return;
        setIsDeleting(true);
        router.delete(
            route('employees.evaluations.destroy', { employee: employee.id, evaluation: deleteEvalTarget.id }),
            {
                preserveScroll: true,
                onSuccess: () => {
                    setDeleteEvalTarget(null);
                    setActiveTab('evaluations');
                },
                onFinish: () => setIsDeleting(false),
            },
        );
    };

    return (
        <AppLayout
            title={employee.name}
            subtitle={`NIP ${employee.nip} · ${employee.unit?.name || '-'} (${employee.functional_position})`}
            actions={
                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href={route('employees.index')}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-500 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
                    >
                        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        <span>Daftar Pegawai</span>
                    </Link>
                    <Link
                        href={route('employees.edit', employee.id)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        <span>Edit Data</span>
                    </Link>
                </div>
            }
        >
            <Head title={employee.name} />

            <div className="space-y-5">
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <AvatarInitials name={employee.name} size="lg" />
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge tone={getEmployeeStatusTone(employee.status)}>{employee.status}</Badge>
                                    <Badge tone="neutral">{employee.education_grade}</Badge>
                                    {employee.is_near_retirement && (
                                        <Badge tone="warning" icon={CalendarClock}>
                                            Mendekati Pensiun ({employee.years_to_retirement} thn)
                                        </Badge>
                                    )}
                                </div>
                                <p className="mt-1.5 text-sm text-slate-600">{employee.email}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-6 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                            <div>
                                <p className="text-xs text-slate-500">Unit Penempatan</p>
                                <p className="font-semibold text-slate-900">
                                    {employee.unit?.code} - {employee.unit?.name}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">Arsip Dokumen</p>
                                <p className="font-semibold text-slate-900 tabular-nums">{documents.length} catatan</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">Riwayat Evaluasi</p>
                                <p className="font-semibold text-slate-900 tabular-nums">{evaluations.length} periode</p>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div
                        role="tablist"
                        aria-label="Detail informasi pegawai"
                        className="flex flex-wrap rounded-t-xl border-b border-slate-200 bg-slate-50 px-4 pt-2"
                    >
                        {TABS.map((tab) => {
                            const Icon = tab.icon;
                            const isSelected = activeTab === tab.id;

                            return (
                                <button
                                    key={tab.id}
                                    id={`tab-${tab.id}`}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    aria-controls={`panel-${tab.id}`}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={cn(
                                        'inline-flex min-h-[44px] items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
                                        isSelected
                                            ? 'border-blue-600 bg-white font-semibold text-blue-700'
                                            : 'border-transparent text-slate-600 hover:text-slate-900',
                                    )}
                                >
                                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div id="panel-profile" role="tabpanel" aria-labelledby="tab-profile" hidden={activeTab !== 'profile'} className="p-6">
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                            <div className="space-y-6 lg:col-span-7">
                                <div>
                                    <h2 className="text-base font-semibold text-slate-900">Informasi Kepegawaian &amp; Keluarga</h2>
                                    <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                                            <dt className="text-xs text-slate-500">NIP</dt>
                                            <dd className="mt-1 font-medium text-slate-900 tabular-nums">{employee.nip}</dd>
                                        </div>
                                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                                            <dt className="text-xs text-slate-500">Tanggal Lahir</dt>
                                            <dd className="mt-1 font-medium text-slate-900">{employee.birth_date_formatted}</dd>
                                        </div>
                                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                                            <dt className="text-xs text-slate-500">Nomor Kartu Keluarga</dt>
                                            <dd className="mt-1 font-medium text-slate-900 tabular-nums">{employee.family_card_number}</dd>
                                        </div>
                                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                                            <dt className="text-xs text-slate-500">Jumlah Anak Tercatat</dt>
                                            <dd className="mt-1 font-medium text-slate-900 tabular-nums">{employee.children_count} anak</dd>
                                        </div>
                                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                                            <dt className="text-xs text-slate-500">Pendidikan Terakhir</dt>
                                            <dd className="mt-1 font-medium text-slate-900">{employee.education_grade}</dd>
                                        </div>
                                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                                            <dt className="text-xs text-slate-500">Jabatan Fungsional</dt>
                                            <dd className="mt-1 font-medium text-slate-900">{employee.functional_position}</dd>
                                        </div>
                                    </dl>
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold text-slate-900">Tugas Pokok &amp; Fungsi (Tupoksi)</h3>
                                    <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
                                        {employee.tupoksi}
                                    </p>
                                </div>
                            </div>

                            <div className="lg:col-span-5">
                                <div
                                    className={cn(
                                        'rounded-xl border p-5',
                                        employee.is_near_retirement
                                            ? 'border-amber-200 bg-amber-50'
                                            : 'border-blue-200 bg-blue-50',
                                    )}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <CalendarClock
                                            className={cn('h-5 w-5', employee.is_near_retirement ? 'text-amber-800' : 'text-blue-800')}
                                            strokeWidth={1.75}
                                            aria-hidden="true"
                                        />
                                        <h2 className={cn('text-base font-semibold', employee.is_near_retirement ? 'text-amber-900' : 'text-blue-900')}>
                                            Prediksi Masa Pensiun
                                        </h2>
                                    </div>

                                    <dl className="mt-4 space-y-3 text-sm">
                                        <div className="flex items-center justify-between border-b border-slate-900/10 pb-2">
                                            <dt className="text-slate-700">Batas Usia Pensiun (BUP)</dt>
                                            <dd className="font-semibold text-slate-900 tabular-nums">{employee.retirement_age} tahun</dd>
                                        </div>
                                        <div className="flex items-center justify-between border-b border-slate-900/10 pb-2">
                                            <dt className="text-slate-700">Estimasi Tanggal Pensiun</dt>
                                            <dd className="font-semibold text-slate-900">{employee.retirement_date_formatted}</dd>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <dt className="text-slate-700">Sisa Masa Pengabdian</dt>
                                            <dd className="text-2xl font-bold text-slate-900 tabular-nums">{employee.years_to_retirement} tahun</dd>
                                        </div>
                                    </dl>

                                    <p className="mt-4 text-xs leading-relaxed text-slate-700">
                                        {employee.is_near_retirement
                                            ? 'Pegawai ini memasuki jendela regenerasi 5 tahun ke depan. Pimpinan disarankan menyiapkan rencana kaderisasi atau rekrutmen pengganti di unit terkait.'
                                            : 'Masa pengabdian masih lebih dari 5 tahun. Kalkulasi ini dihitung otomatis dari tanggal lahir dan batas usia pensiun jabatan.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div id="panel-documents" role="tabpanel" aria-labelledby="tab-documents" hidden={activeTab !== 'documents'} className="p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900">Repositori Dokumen Statis</h2>
                                <p className="mt-0.5 max-w-2xl text-xs text-slate-600">
                                    Dokumen disimpan sebagai catatan arsip (snapshot) setiap kali ada pembaruan data seperti perubahan Kartu Keluarga atau SK Jabatan, bukan dokumen suntingan langsung.
                                </p>
                            </div>
                            <Button variant={showDocForm ? 'secondary' : 'primary'} onClick={() => setShowDocForm((prev) => !prev)}>
                                <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                                <span>{showDocForm ? 'Tutup Form' : 'Catat Pembaruan Dokumen'}</span>
                            </Button>
                        </div>

                        {showDocForm && (
                            <form onSubmit={handleDocSubmit} className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
                                <h3 className="text-sm font-semibold text-slate-900">Tambah Catatan Dokumen ke Repositori</h3>

                                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    <FormField id="doc-category" label="Kategori Dokumen" required error={docForm.errors.category}>
                                        {(fieldProps) => (
                                            <select {...fieldProps} value={docForm.data.category} onChange={(e) => docForm.setData('category', e.target.value)}>
                                                {(options.documentCategories || []).map((cat) => (
                                                    <option key={cat} value={cat}>
                                                        {cat}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                    </FormField>

                                    <FormField id="doc-title" label="Judul Dokumen" required error={docForm.errors.title}>
                                        {(fieldProps) => (
                                            <input
                                                {...fieldProps}
                                                type="text"
                                                value={docForm.data.title}
                                                onChange={(e) => docForm.setData('title', e.target.value)}
                                                placeholder="Contoh: Pembaruan Kartu Keluarga 2026"
                                            />
                                        )}
                                    </FormField>

                                    <FormField id="doc-recorded-at" label="Tanggal Pencatatan" required error={docForm.errors.recorded_at}>
                                        {(fieldProps) => (
                                            <input
                                                {...fieldProps}
                                                type="date"
                                                value={docForm.data.recorded_at}
                                                onChange={(e) => docForm.setData('recorded_at', e.target.value)}
                                            />
                                        )}
                                    </FormField>

                                    <FormField
                                        id="doc-change-note"
                                        label="Catatan Perubahan"
                                        hint="Jelaskan alasan pembaruan arsip, mis. Update KK penambahan anak ke-2."
                                        error={docForm.errors.change_note}
                                        className="sm:col-span-2"
                                    >
                                        {(fieldProps) => (
                                            <input
                                                {...fieldProps}
                                                type="text"
                                                value={docForm.data.change_note}
                                                onChange={(e) => docForm.setData('change_note', e.target.value)}
                                                placeholder="Contoh: Update KK penambahan anak ke-2"
                                            />
                                        )}
                                    </FormField>

                                    <FormField id="doc-file" label="Unggah Berkas (Opsional, PDF/JPG/PNG)" error={docForm.errors.file}>
                                        {(fieldProps) => (
                                            <input
                                                {...fieldProps}
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                onChange={(e) => docForm.setData('file', e.target.files?.[0] || null)}
                                            />
                                        )}
                                    </FormField>
                                </div>

                                <div className="mt-4 flex justify-end gap-2.5">
                                    <Button variant="secondary" onClick={() => setShowDocForm(false)}>Batal</Button>
                                    <Button type="submit" disabled={docForm.processing}>
                                        {docForm.processing ? 'Menyimpan...' : 'Simpan ke Repositori'}
                                    </Button>
                                </div>
                            </form>
                        )}

                        <div className="mt-5">
                            {documents.length === 0 ? (
                                <EmptyState
                                    icon={FileArchive}
                                    title="Belum ada arsip dokumen tercatat"
                                    description="Tambahkan catatan pembaruan Kartu Keluarga, Ijazah, SK Jabatan, atau sertifikat kompetensi pegawai ini."
                                    action={<Button onClick={() => setShowDocForm(true)}>Catat Dokumen Pertama</Button>}
                                />
                            ) : (
                                <div className="space-y-3">
                                    {documents.map((doc) => (
                                        <div key={doc.id} className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4">
                                            <div className="min-w-0 flex-1 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Badge tone="info">{doc.category}</Badge>
                                                    <span className="text-xs text-slate-500">Dicatat {doc.recorded_at_formatted}</span>
                                                </div>
                                                <h3 className="font-semibold text-slate-900">{doc.title}</h3>
                                                {doc.change_note && <p className="text-sm text-slate-600">{doc.change_note}</p>}
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {doc.has_file ? (
                                                    <a
                                                        href={route('employees.documents.download', { employee: employee.id, document: doc.id })}
                                                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-500 bg-white px-3 text-xs font-medium text-slate-900 hover:bg-slate-50"
                                                    >
                                                        <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                                        <span>Unduh</span>
                                                    </a>
                                                ) : (
                                                    <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-500">
                                                        Arsip catatan fisik
                                                    </span>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteDocTarget(doc)}
                                                    aria-label={`Hapus dokumen ${doc.title}`}
                                                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50"
                                                >
                                                    <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div id="panel-evaluations" role="tabpanel" aria-labelledby="tab-evaluations" hidden={activeTab !== 'evaluations'} className="p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900">Evaluasi Kinerja, Beban Kerja &amp; Kompetensi</h2>
                                <p className="mt-0.5 text-xs text-slate-600">
                                    Catatan evaluasi berkala yang menyuplai indikator pemantauan pada dashboard eksekutif.
                                </p>
                            </div>
                            <Button variant={showEvalForm ? 'secondary' : 'primary'} onClick={() => setShowEvalForm((prev) => !prev)}>
                                <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                                <span>{showEvalForm ? 'Tutup Form' : 'Input Evaluasi Baru'}</span>
                            </Button>
                        </div>

                        {showEvalForm && (
                            <form onSubmit={handleEvalSubmit} className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
                                <h3 className="text-sm font-semibold text-slate-900">Catat Evaluasi Periode Baru</h3>

                                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    <FormField id="eval-period" label="Periode Evaluasi" required error={evalForm.errors.period}>
                                        {(fieldProps) => (
                                            <input
                                                {...fieldProps}
                                                type="text"
                                                value={evalForm.data.period}
                                                onChange={(e) => evalForm.setData('period', e.target.value)}
                                                placeholder="Contoh: 2026-S2"
                                            />
                                        )}
                                    </FormField>

                                    <FormField id="eval-status" label="Status Progres" required error={evalForm.errors.progress_status}>
                                        {(fieldProps) => (
                                            <select
                                                {...fieldProps}
                                                value={evalForm.data.progress_status}
                                                onChange={(e) => evalForm.setData('progress_status', e.target.value)}
                                            >
                                                {(options.progressStatuses || []).map((st) => (
                                                    <option key={st} value={st}>
                                                        {st}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                    </FormField>

                                    <FormField id="eval-target" label="Pencapaian Target (0 - 100)" required error={evalForm.errors.target_achievement}>
                                        {(fieldProps) => (
                                            <input
                                                {...fieldProps}
                                                type="number"
                                                min={0}
                                                max={100}
                                                value={evalForm.data.target_achievement}
                                                onChange={(e) => evalForm.setData('target_achievement', Number(e.target.value))}
                                            />
                                        )}
                                    </FormField>

                                    <FormField id="eval-workload" label="Skor Beban Kerja (0 - 100)" required error={evalForm.errors.workload_score}>
                                        {(fieldProps) => (
                                            <input
                                                {...fieldProps}
                                                type="number"
                                                min={0}
                                                max={100}
                                                value={evalForm.data.workload_score}
                                                onChange={(e) => evalForm.setData('workload_score', Number(e.target.value))}
                                            />
                                        )}
                                    </FormField>

                                    <FormField id="eval-performance" label="Skor Kinerja (0 - 100)" required error={evalForm.errors.performance_score}>
                                        {(fieldProps) => (
                                            <input
                                                {...fieldProps}
                                                type="number"
                                                min={0}
                                                max={100}
                                                value={evalForm.data.performance_score}
                                                onChange={(e) => evalForm.setData('performance_score', Number(e.target.value))}
                                            />
                                        )}
                                    </FormField>

                                    <FormField id="eval-competency" label="Skor Kompetensi (0 - 100)" required error={evalForm.errors.competency_score}>
                                        {(fieldProps) => (
                                            <input
                                                {...fieldProps}
                                                type="number"
                                                min={0}
                                                max={100}
                                                value={evalForm.data.competency_score}
                                                onChange={(e) => evalForm.setData('competency_score', Number(e.target.value))}
                                            />
                                        )}
                                    </FormField>

                                    <FormField
                                        id="eval-summary"
                                        label="Ringkasan Kompetensi & Catatan Pimpinan"
                                        required
                                        error={evalForm.errors.competency_summary}
                                        className="sm:col-span-2 lg:col-span-3"
                                    >
                                        {(fieldProps) => (
                                            <textarea
                                                {...fieldProps}
                                                rows={3}
                                                value={evalForm.data.competency_summary}
                                                onChange={(e) => evalForm.setData('competency_summary', e.target.value)}
                                                placeholder="Tuliskan hasil penilaian kinerja, keseimbangan beban kerja, dan rekomendasi pengembangan kompetensi..."
                                            />
                                        )}
                                    </FormField>
                                </div>

                                <div className="mt-4 flex justify-end gap-2.5">
                                    <Button variant="secondary" onClick={() => setShowEvalForm(false)}>Batal</Button>
                                    <Button type="submit" disabled={evalForm.processing}>
                                        {evalForm.processing ? 'Menyimpan...' : 'Simpan Evaluasi'}
                                    </Button>
                                </div>
                            </form>
                        )}

                        <div className="mt-5">
                            {evaluations.length === 0 ? (
                                <EmptyState
                                    icon={ClipboardCheck}
                                    title="Belum ada catatan evaluasi"
                                    description="Tambahkan penilaian pertama agar capaian target, beban kerja, dan kompetensi pegawai ini tampil pada dashboard eksekutif."
                                    action={<Button onClick={() => setShowEvalForm(true)}>Input Evaluasi Pertama</Button>}
                                />
                            ) : (
                                <div className="space-y-4">
                                    {evaluations.map((ev) => (
                                        <article key={ev.id} className="rounded-xl border border-slate-200 bg-white p-5">
                                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <span className="text-base font-bold text-slate-900">Periode {ev.period}</span>
                                                    <Badge tone={getProgressTone(ev.progress_status)}>{ev.progress_status}</Badge>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteEvalTarget(ev)}
                                                    aria-label={`Hapus evaluasi periode ${ev.period}`}
                                                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50"
                                                >
                                                    <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                                                </button>
                                            </div>

                                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                                <ProgressBar
                                                    label="Pencapaian Target"
                                                    value={ev.target_achievement}
                                                    tone={ev.progress_status === 'Perlu Perhatian' ? 'danger' : 'primary'}
                                                />
                                                <ProgressBar
                                                    label="Beban Kerja"
                                                    value={ev.workload_score}
                                                    tone={ev.workload_score >= 90 ? 'danger' : 'warning'}
                                                />
                                                <ProgressBar label="Skor Kinerja" value={ev.performance_score} tone="primary" />
                                                <ProgressBar label="Kompetensi" value={ev.competency_score} tone="primary" />
                                            </div>

                                            <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{ev.competency_summary}</p>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <Modal
                open={Boolean(deleteDocTarget)}
                onClose={() => setDeleteDocTarget(null)}
                title="Hapus Catatan Dokumen"
                description="Catatan arsip ini akan dihapus permanen dari repositori pegawai."
            >
                {deleteDocTarget && (
                    <div className="space-y-4">
                        <p className="text-sm text-slate-900">
                            Hapus dokumen <strong>{deleteDocTarget.title}</strong> ({deleteDocTarget.category})?
                        </p>
                        <div className="flex justify-end gap-2.5">
                            <Button variant="secondary" onClick={() => setDeleteDocTarget(null)} disabled={isDeleting}>Batal</Button>
                            <Button variant="danger" onClick={confirmDeleteDocument} disabled={isDeleting}>
                                {isDeleting ? 'Menghapus...' : 'Hapus Dokumen'}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            <Modal
                open={Boolean(deleteEvalTarget)}
                onClose={() => setDeleteEvalTarget(null)}
                title="Hapus Riwayat Evaluasi"
                description="Menghapus evaluasi ini akan memperbarui kalkulasi skor rata-rata di dashboard."
            >
                {deleteEvalTarget && (
                    <div className="space-y-4">
                        <p className="text-sm text-slate-900">
                            Hapus catatan evaluasi periode <strong>{deleteEvalTarget.period}</strong>?
                        </p>
                        <div className="flex justify-end gap-2.5">
                            <Button variant="secondary" onClick={() => setDeleteEvalTarget(null)} disabled={isDeleting}>Batal</Button>
                            <Button variant="danger" onClick={confirmDeleteEvaluation} disabled={isDeleting}>
                                {isDeleting ? 'Menghapus...' : 'Hapus Evaluasi'}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </AppLayout>
    );
}
