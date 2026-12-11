import { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ClipboardCheck, Clock, Eye, FileArchive, Pencil, Plus, RotateCcw, Search, Trash2, Users } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import { ActionMenu } from '../../Components/ui/ActionMenu';
import { AvatarInitials } from '../../Components/ui/AvatarInitials';
import { Badge, getEmployeeStatusTone } from '../../Components/ui/Badge';
import { Button } from '../../Components/ui/Button';
import { EmptyState } from '../../Components/ui/EmptyState';
import { Modal } from '../../Components/ui/Modal';
import { Pagination } from '../../Components/ui/Pagination';

export default function EmployeesIndex({ employees, filters = {}, units = [], options = {} }) {
    const safeFilters = filters && !Array.isArray(filters) ? filters : {};
    const initialFilter =
        safeFilters.filter && typeof safeFilters.filter === 'object' && !Array.isArray(safeFilters.filter)
            ? safeFilters.filter
            : {};
    const initialSort = typeof safeFilters.sort === 'string' && safeFilters.sort ? safeFilters.sort : 'name';

    const [search, setSearch] = useState(initialFilter.search || '');
    const [unitId, setUnitId] = useState(initialFilter.unit_id || '');
    const [educationGrade, setEducationGrade] = useState(initialFilter.education_grade || '');
    const [functionalPosition, setFunctionalPosition] = useState(initialFilter.functional_position || '');
    const [retirement, setRetirement] = useState(initialFilter.retirement || '');
    const [sort, setSort] = useState(initialSort);
    const [isFiltering, setIsFiltering] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isFirstRender = useRef(true);

    const buildQueryParams = (overrides = {}) => {
        const next = {
            search,
            unit_id: unitId,
            education_grade: educationGrade,
            functional_position: functionalPosition,
            retirement,
            sort,
            ...overrides,
        };

        const params = {};
        if (next.search) params['filter[search]'] = next.search;
        if (next.unit_id) params['filter[unit_id]'] = next.unit_id;
        if (next.education_grade) params['filter[education_grade]'] = next.education_grade;
        if (next.functional_position) params['filter[functional_position]'] = next.functional_position;
        if (next.retirement) params['filter[retirement]'] = next.retirement;
        if (next.sort && next.sort !== 'name') params.sort = next.sort;

        return params;
    };

    const applyFilters = (overrides = {}) => {
        setIsFiltering(true);
        router.get(route('employees.index'), buildQueryParams(overrides), {
            preserveState: true,
            replace: true,
            onFinish: () => setIsFiltering(false),
        });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = window.setTimeout(() => applyFilters({ search }), 300);
        return () => window.clearTimeout(timer);
    }, [search]);

    const hasActiveFilters = Boolean(
        search || unitId || educationGrade || functionalPosition || retirement || (sort && sort !== 'name'),
    );

    const handleReset = () => {
        setSearch('');
        setUnitId('');
        setEducationGrade('');
        setFunctionalPosition('');
        setRetirement('');
        setSort('name');
        setIsFiltering(true);
        router.get(route('employees.index'), {}, {
            preserveState: true,
            replace: true,
            onFinish: () => setIsFiltering(false),
        });
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(route('employees.destroy', deleteTarget.id), {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <AppLayout
            title="Direktori & Data Pegawai"
            subtitle={`Menampilkan ${employees.total} pegawai terdaftar. Gunakan pencarian atau filter unit dan kualifikasi akademik.`}
            actions={
                <Link
                    href={route('employees.create')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-[0_1px_2px_rgba(15,23,42,0.06)] hover:bg-blue-700"
                >
                    <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Tambah Pegawai</span>
                </Link>
            }
        >
            <Head title="Data Pegawai" />

            <div className="space-y-5">
                <section
                    aria-label="Pencarian dan filter pegawai"
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5"
                >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                        <div className="sm:col-span-2">
                            <label htmlFor="employee-search" className="mb-1 block text-xs font-medium text-slate-700">
                                Cari Nama, NIP, atau Email
                            </label>
                            <div className="relative">
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                />
                                <input
                                    id="employee-search"
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Ketik nama atau 18 digit NIP..."
                                    className="block min-h-[44px] w-full rounded-lg border border-slate-500 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="filter-unit" className="mb-1 block text-xs font-medium text-slate-700">
                                Unit Penempatan
                            </label>
                            <select
                                id="filter-unit"
                                value={unitId}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setUnitId(val);
                                    applyFilters({ unit_id: val });
                                }}
                                className="block min-h-[44px] w-full rounded-lg border border-slate-500 bg-white px-3 text-sm text-slate-900"
                            >
                                <option value="">Semua Unit</option>
                                {units.map((unit) => (
                                    <option key={unit.id} value={String(unit.id)}>
                                        {unit.code} ({unit.name})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="filter-education" className="mb-1 block text-xs font-medium text-slate-700">
                                Pendidikan
                            </label>
                            <select
                                id="filter-education"
                                value={educationGrade}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setEducationGrade(val);
                                    applyFilters({ education_grade: val });
                                }}
                                className="block min-h-[44px] w-full rounded-lg border border-slate-500 bg-white px-3 text-sm text-slate-900"
                            >
                                <option value="">Semua Jenjang</option>
                                {(options.educationGrades || []).map((grade) => (
                                    <option key={grade} value={grade}>
                                        {grade}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="filter-position" className="mb-1 block text-xs font-medium text-slate-700">
                                Jabatan Fungsional
                            </label>
                            <select
                                id="filter-position"
                                value={functionalPosition}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setFunctionalPosition(val);
                                    applyFilters({ functional_position: val });
                                }}
                                className="block min-h-[44px] w-full rounded-lg border border-slate-500 bg-white px-3 text-sm text-slate-900"
                            >
                                <option value="">Semua Jabatan</option>
                                {(options.functionalPositions || []).map((pos) => (
                                    <option key={pos} value={pos}>
                                        {pos}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="filter-sort" className="mb-1 block text-xs font-medium text-slate-700">
                                Urutkan
                            </label>
                            <select
                                id="filter-sort"
                                value={sort}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setSort(val);
                                    applyFilters({ sort: val });
                                }}
                                className="block min-h-[44px] w-full rounded-lg border border-slate-500 bg-white px-3 text-sm text-slate-900"
                            >
                                <option value="name">Nama (A - Z)</option>
                                <option value="-name">Nama (Z - A)</option>
                                <option value="birth_date">Usia Tertua</option>
                                <option value="-birth_date">Usia Termuda</option>
                                <option value="education_grade">Pendidikan</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    const nextVal = retirement === 'near' ? '' : 'near';
                                    setRetirement(nextVal);
                                    applyFilters({ retirement: nextVal });
                                }}
                                aria-pressed={retirement === 'near'}
                                className={
                                    retirement === 'near'
                                        ? 'inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 text-xs font-semibold text-amber-800'
                                        : 'inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100'
                                }
                            >
                                <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                <span>Fokus Mendekati Pensiun (&le; 5 Tahun)</span>
                            </button>

                            {isFiltering && (
                                <span className="text-xs font-medium text-blue-700" role="status">
                                    Memuat daftar pegawai...
                                </span>
                            )}
                        </div>

                        {hasActiveFilters && (
                            <Button variant="ghost" size="sm" onClick={handleReset}>
                                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                <span>Reset Filter</span>
                            </Button>
                        )}
                    </div>
                </section>

                <section
                    aria-label="Daftar pegawai"
                    className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                >
                    {employees.data.length === 0 ? (
                        <div className="p-6">
                            <EmptyState
                                icon={Users}
                                title={hasActiveFilters ? 'Tidak ada pegawai yang cocok dengan filter' : 'Belum ada data pegawai tersimpan'}
                                description={
                                    hasActiveFilters
                                        ? 'Coba ubah kata kunci NIP/nama atau reset filter unit dan jabatan untuk melihat seluruh pegawai.'
                                        : 'Mulai dengan menambahkan profil pegawai pertama ke dalam sistem kepegawaian.'
                                }
                                action={
                                    hasActiveFilters ? (
                                        <Button variant="secondary" onClick={handleReset}>
                                            Reset Semua Filter
                                        </Button>
                                    ) : (
                                        <Link
                                            href={route('employees.create')}
                                            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                        >
                                            Tambah Pegawai Pertama
                                        </Link>
                                    )
                                }
                            />
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[900px] border-collapse text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                                            <th className="px-5 py-3">Nama &amp; NIP</th>
                                            <th className="px-4 py-3">Unit &amp; Jabatan</th>
                                            <th className="px-4 py-3">Pendidikan</th>
                                            <th className="px-4 py-3">Estimasi Pensiun</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-5 py-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {employees.data.map((employee) => (
                                            <tr key={employee.id} className="hover:bg-slate-50/80">
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        <AvatarInitials name={employee.name} size="md" />
                                                        <div className="min-w-0">
                                                            <Link
                                                                href={route('employees.show', employee.id)}
                                                                className="font-semibold text-slate-900 hover:text-blue-700 hover:underline"
                                                            >
                                                                {employee.name}
                                                            </Link>
                                                            <p className="text-xs text-slate-500 tabular-nums">
                                                                NIP {employee.nip}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <p className="font-medium text-slate-900">{employee.unit?.code || '-'}</p>
                                                    <p className="text-xs text-slate-600">{employee.functional_position}</p>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <Badge tone="neutral">{employee.education_grade}</Badge>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <p className="text-xs font-medium text-slate-900 tabular-nums">
                                                        {employee.retirement_date_formatted}
                                                    </p>
                                                    {employee.is_near_retirement ? (
                                                        <Badge tone="warning" icon={Clock} className="mt-1">
                                                            {employee.years_to_retirement} tahun lagi
                                                        </Badge>
                                                    ) : (
                                                        <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                                                            Sisa {employee.years_to_retirement} tahun
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <Badge tone={getEmployeeStatusTone(employee.status)}>
                                                        {employee.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <ActionMenu
                                                        label={`Aksi untuk ${employee.name}`}
                                                        items={[
                                                            {
                                                                key: 'show',
                                                                label: 'Detail & Profil',
                                                                icon: Eye,
                                                                href: route('employees.show', employee.id),
                                                            },
                                                            {
                                                                key: 'documents',
                                                                label: 'Repositori Dokumen',
                                                                icon: FileArchive,
                                                                href: route('employees.show', {
                                                                    employee: employee.id,
                                                                    _query: { tab: 'documents' },
                                                                }),
                                                            },
                                                            {
                                                                key: 'evaluations',
                                                                label: 'Evaluasi & Progres',
                                                                icon: ClipboardCheck,
                                                                href: route('employees.show', {
                                                                    employee: employee.id,
                                                                    _query: { tab: 'evaluations' },
                                                                }),
                                                            },
                                                            {
                                                                key: 'edit',
                                                                label: 'Edit Pegawai',
                                                                icon: Pencil,
                                                                href: route('employees.edit', employee.id),
                                                            },
                                                            { type: 'divider', key: 'divider-danger' },
                                                            {
                                                                key: 'delete',
                                                                label: 'Hapus Pegawai',
                                                                icon: Trash2,
                                                                tone: 'danger',
                                                                onSelect: () => setDeleteTarget(employee),
                                                            },
                                                        ]}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <Pagination paginator={employees} itemLabel="pegawai" />
                        </>
                    )}
                </section>
            </div>

            <Modal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Hapus Data Pegawai"
                description="Tindakan ini akan menghapus profil pegawai beserta seluruh riwayat dokumen dan evaluasinya secara permanen."
            >
                {deleteTarget && (
                    <div className="space-y-4">
                        <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                            Anda akan menghapus data <strong>{deleteTarget.name}</strong> (NIP {deleteTarget.nip}).
                        </div>
                        <div className="flex justify-end gap-2.5">
                            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
                                Batal
                            </Button>
                            <Button variant="danger" onClick={confirmDelete} disabled={isDeleting}>
                                {isDeleting ? 'Menghapus...' : 'Ya, Hapus Pegawai'}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </AppLayout>
    );
}
