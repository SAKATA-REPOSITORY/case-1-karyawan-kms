import { useEffect, useRef, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Building2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import { Badge, getCapacityTone } from '../../Components/ui/Badge';
import { Button } from '../../Components/ui/Button';
import { EmptyState } from '../../Components/ui/EmptyState';
import { FormField } from '../../Components/ui/FormField';
import { Modal } from '../../Components/ui/Modal';
import { Pagination } from '../../Components/ui/Pagination';
import { ProgressBar } from '../../Components/ui/ProgressBar';

export default function UnitsIndex({ units, filters = {}, summary = {} }) {
    const unitRows = units?.data || [];
    const safeFilters = filters && !Array.isArray(filters) ? filters : {};
    const initialSearch =
        safeFilters.filter && typeof safeFilters.filter === 'object' ? safeFilters.filter.search || '' : '';
    const [search, setSearch] = useState(initialSearch);
    const [formModalOpen, setFormModalOpen] = useState(false);
    const [editingUnit, setEditingUnit] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isFirstRender = useRef(true);

    const form = useForm({ code: '', name: '', ideal_capacity: 5, description: '' });

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = window.setTimeout(() => {
            router.get(route('units.index'), search ? { 'filter[search]': search } : {}, {
                preserveState: true,
                replace: true,
            });
        }, 300);
        return () => window.clearTimeout(timer);
    }, [search]);

    const openCreateModal = () => {
        setEditingUnit(null);
        form.reset();
        form.clearErrors();
        form.setData({ code: '', name: '', ideal_capacity: 5, description: '' });
        setFormModalOpen(true);
    };

    const openEditModal = (unit) => {
        setEditingUnit(unit);
        form.clearErrors();
        form.setData({
            code: unit.code,
            name: unit.name,
            ideal_capacity: unit.ideal_capacity,
            description: unit.description || '',
        });
        setFormModalOpen(true);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (editingUnit) {
            form.put(route('units.update', editingUnit.id), {
                preserveScroll: true,
                onSuccess: () => setFormModalOpen(false),
            });
        } else {
            form.post(route('units.store'), {
                preserveScroll: true,
                onSuccess: () => setFormModalOpen(false),
            });
        }
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(route('units.destroy', deleteTarget.id), {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <AppLayout
            title="Unit Kerja & Kapasitas SDM"
            subtitle="Kelola kapasitas ideal setiap fakultas atau biro untuk memantau status beban SDM (Normal, Kekurangan, Overload)."
            actions={
                <Button onClick={openCreateModal}>
                    <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Tambah Unit</span>
                </Button>
            }
        >
            <Head title="Unit & Kapasitas" />

            <div className="space-y-5">
                <section aria-label="Ringkasan status kapasitas unit" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                        <p className="text-xs font-medium text-slate-600">Total Unit Terdaftar</p>
                        <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{summary.total ?? unitRows.length}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                        <p className="text-xs font-medium text-slate-600">Status Normal</p>
                        <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">{summary.normal ?? 0}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                        <p className="text-xs font-medium text-slate-600">Status Kekurangan</p>
                        <p className="mt-1 text-2xl font-bold text-[#A16207] tabular-nums">{summary.understaffed ?? 0}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                        <p className="text-xs font-medium text-slate-600">Status Overload</p>
                        <p className="mt-1 text-2xl font-bold text-[#B91C1C] tabular-nums">{summary.overload ?? 0}</p>
                    </div>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-4 sm:p-5">
                        <div className="w-full max-w-sm">
                            <label htmlFor="unit-search" className="sr-only">Cari kode atau nama unit</label>
                            <div className="relative">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" strokeWidth={1.75} aria-hidden="true" />
                                <input
                                    id="unit-search"
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari kode atau nama unit..."
                                    className="block min-h-[44px] w-full rounded-lg border border-slate-500 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-500"
                                />
                            </div>
                        </div>

                        <p className="text-xs text-slate-600">
                            Indikator otomatis: Overload (&gt;100%), Normal (80%-100%), Kekurangan (&lt;80% kapasitas ideal).
                        </p>
                    </div>

                    {unitRows.length === 0 ? (
                        <div className="p-6">
                            <EmptyState
                                icon={Building2}
                                title={search ? 'Unit tidak ditemukan' : 'Belum ada unit kerja terdaftar'}
                                description={
                                    search
                                        ? 'Coba kata kunci kode atau nama unit lain, atau hapus kata kunci pencarian.'
                                        : 'Tambahkan fakultas, biro, atau departemen pertama untuk mulai memetakan kapasitas SDM.'
                                }
                                action={
                                    search ? (
                                        <Button variant="secondary" onClick={() => setSearch('')}>Reset Pencarian</Button>
                                    ) : (
                                        <Button onClick={openCreateModal}>Tambah Unit Pertama</Button>
                                    )
                                }
                            />
                        </div>
                    ) : (
                        <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                                        <th className="px-5 py-3">Unit / Fakultas</th>
                                        <th className="px-4 py-3 text-center">Pegawai Aktif</th>
                                        <th className="px-4 py-3 text-center">Kapasitas Ideal</th>
                                        <th className="w-48 px-4 py-3">Rasio Terisi</th>
                                        <th className="px-4 py-3">Status SDM</th>
                                        <th className="px-5 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {unitRows.map((unit) => (
                                        <tr key={unit.id} className="hover:bg-slate-50/80">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">
                                                        {unit.code}
                                                    </span>
                                                    <span className="font-semibold text-slate-900">{unit.name}</span>
                                                </div>
                                                {unit.description && (
                                                    <p className="mt-1 line-clamp-2 max-w-md text-xs text-slate-600">{unit.description}</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-4 text-center font-semibold text-slate-900 tabular-nums">
                                                {unit.active_employees_count}
                                                {unit.total_employees_count > unit.active_employees_count && (
                                                    <span className="block text-[11px] font-normal text-slate-500">
                                                        ({unit.total_employees_count} total)
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-4 text-center font-semibold text-slate-900 tabular-nums">{unit.ideal_capacity}</td>
                                            <td className="px-4 py-4">
                                                <ProgressBar
                                                    value={unit.capacity_ratio}
                                                    tone={
                                                        unit.capacity_status === 'Overload'
                                                            ? 'danger'
                                                            : unit.capacity_status === 'Kekurangan'
                                                              ? 'warning'
                                                              : 'primary'
                                                    }
                                                />
                                            </td>
                                            <td className="px-4 py-4">
                                                <Badge tone={getCapacityTone(unit.capacity_status)}>{unit.capacity_status}</Badge>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(unit)}
                                                        aria-label={`Ubah unit ${unit.name}`}
                                                        title="Edit Unit"
                                                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-100"
                                                    >
                                                        <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteTarget(unit)}
                                                        aria-label={`Hapus unit ${unit.name}`}
                                                        title="Hapus Unit"
                                                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <Pagination paginator={units} itemLabel="unit" />
                    </>
                    )}
                </section>
            </div>

            <Modal
                open={formModalOpen}
                onClose={() => setFormModalOpen(false)}
                title={editingUnit ? `Edit Unit ${editingUnit.code}` : 'Tambah Unit Kerja Baru'}
                description="Tetapkan kapasitas ideal SDM agar sistem otomatis menghitung rasio keseimbangan unit."
            >
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField id="unit-code" label="Kode Unit" required error={form.errors.code}>
                            {(fieldProps) => (
                                <input
                                    {...fieldProps}
                                    type="text"
                                    value={form.data.code}
                                    onChange={(e) => form.setData('code', e.target.value.toUpperCase())}
                                    placeholder="Misal: FTI"
                                />
                            )}
                        </FormField>

                        <FormField id="unit-ideal-capacity" label="Kapasitas Ideal (Orang)" required error={form.errors.ideal_capacity}>
                            {(fieldProps) => (
                                <input
                                    {...fieldProps}
                                    type="number"
                                    min={1}
                                    max={500}
                                    value={form.data.ideal_capacity}
                                    onChange={(e) => form.setData('ideal_capacity', Number(e.target.value))}
                                />
                            )}
                        </FormField>
                    </div>

                    <FormField id="unit-name" label="Nama Unit / Fakultas" required error={form.errors.name}>
                        {(fieldProps) => (
                            <input
                                {...fieldProps}
                                type="text"
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                placeholder="Contoh: Fakultas Teknologi Informasi"
                            />
                        )}
                    </FormField>

                    <FormField id="unit-description" label="Deskripsi Singkat" error={form.errors.description}>
                        {(fieldProps) => (
                            <textarea
                                {...fieldProps}
                                rows={3}
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                                placeholder="Ruang lingkup tugas dan fungsi unit kerja..."
                            />
                        )}
                    </FormField>

                    <div className="flex justify-end gap-2.5 pt-2">
                        <Button variant="secondary" onClick={() => setFormModalOpen(false)} disabled={form.processing}>Batal</Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan...' : editingUnit ? 'Simpan Perubahan' : 'Tambah Unit'}
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Hapus Unit Kerja"
                description="Unit yang masih memiliki pegawai terdaftar tidak dapat dihapus sebelum pegawainya dipindahkan."
            >
                {deleteTarget && (
                    <div className="space-y-4">
                        <p className="text-sm text-slate-900">
                            Yakin ingin menghapus unit <strong>{deleteTarget.code} - {deleteTarget.name}</strong>?
                        </p>
                        <div className="flex justify-end gap-2.5">
                            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>Batal</Button>
                            <Button variant="danger" onClick={confirmDelete} disabled={isDeleting}>
                                {isDeleting ? 'Menghapus...' : 'Ya, Hapus Unit'}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </AppLayout>
    );
}
