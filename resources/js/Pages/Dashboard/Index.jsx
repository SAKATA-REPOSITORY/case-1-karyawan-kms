import { useMemo, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowUpRight,
    Calendar,
    Clock,
    TrendingUp,
    Users,
} from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AppLayout from '../../Layouts/AppLayout';
import { AvatarInitials } from '../../Components/ui/AvatarInitials';
import { Badge, getProgressTone } from '../../Components/ui/Badge';
import { EmptyState } from '../../Components/ui/EmptyState';
import { ProgressBar } from '../../Components/ui/ProgressBar';
import { Pagination } from '../../Components/ui/Pagination';
import { cn } from '../../lib/cn';

const CARD_SURFACE = 'rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]';
const MONITORING_PER_PAGE = 8;

function ChartTooltip({ active, payload, label }) {
    if (!active || !payload || payload.length === 0) return null;

    const firstRow = payload[0]?.payload;

    return (
        <div className="max-w-xs rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
            <p className="font-semibold text-slate-900">{firstRow?.name || label}</p>
            <div className="mt-1 space-y-0.5">
                {payload.map((entry) => (
                    <p key={entry.dataKey} className="flex items-center justify-between gap-4 text-slate-600">
                        <span>{entry.name}:</span>
                        <span className="font-semibold text-slate-900 tabular-nums">{entry.value}</span>
                    </p>
                ))}
            </div>
            {Array.isArray(firstRow?.names) && firstRow.names.length > 0 && (
                <ul className="mt-1.5 border-t border-slate-100 pt-1 text-[11px] text-slate-600">
                    {firstRow.names.map((personName) => (
                        <li key={personName} className="truncate">
                            {personName}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default function DashboardIndex({ kpis, charts, monitoringRows = [] }) {
    const [statusFilter, setStatusFilter] = useState('Semua');
    const [currentPage, setCurrentPage] = useState(1);

    const statusCounts = useMemo(() => {
        const counts = {
            Semua: monitoringRows.length,
            'Perlu Perhatian': 0,
            'On Track': 0,
            Selesai: 0,
        };

        for (const row of monitoringRows) {
            const status = row.latest_evaluation?.progress_status || 'On Track';
            if (counts[status] !== undefined) counts[status] += 1;
        }

        return counts;
    }, [monitoringRows]);

    const filteredRows = useMemo(() => {
        if (statusFilter === 'Semua') return monitoringRows;
        return monitoringRows.filter(
            (row) => (row.latest_evaluation?.progress_status || 'On Track') === statusFilter,
        );
    }, [monitoringRows, statusFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredRows.length / MONITORING_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const pagedRows = useMemo(() => {
        const start = (safePage - 1) * MONITORING_PER_PAGE;
        return filteredRows.slice(start, start + MONITORING_PER_PAGE);
    }, [filteredRows, safePage]);

    return (
        <AppLayout
            title="Monitoring Eksekutif Kepegawaian"
            subtitle={`Periode evaluasi aktif ${kpis.latestPeriod}. Ringkasan kapasitas unit, proyeksi pensiun, dan kinerja SDM.`}
            actions={
                <>
                    <div className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                        <Calendar className="h-4 w-4 text-slate-500" strokeWidth={1.75} aria-hidden="true" />
                        <span>{kpis.latestPeriod}</span>
                    </div>
                    <Link
                        href={route('employees.index')}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-[0_1px_2px_rgba(15,23,42,0.06)] hover:bg-blue-700"
                    >
                        <span>Kelola Data Pegawai</span>
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </Link>
                </>
            }
        >
            <Head title="Dashboard Eksekutif" />

            <div className="space-y-5">
                <section aria-label="Ringkasan indikator utama">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className={cn(CARD_SURFACE, 'p-5')}>
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-medium text-slate-600">Total Pegawai Aktif</p>
                                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                                        {kpis.activeEmployeesCount}
                                    </p>
                                </div>
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                    <Users className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                                </span>
                            </div>
                            <p className="mt-3 text-xs text-slate-500">
                                Dari {kpis.totalEmployeesCount} pegawai terdaftar ({kpis.onLeaveCount} cuti, {kpis.retiredCount} pensiun).
                            </p>
                        </div>

                        <div className={cn(CARD_SURFACE, 'p-5')}>
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-medium text-slate-600">Rata-rata Kinerja &amp; Target</p>
                                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                                        {kpis.avgPerformance}%
                                        <span className="ml-1.5 text-sm font-normal text-slate-500">
                                            / {kpis.avgTargetAchievement}% target
                                        </span>
                                    </p>
                                </div>
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                    <TrendingUp className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                                </span>
                            </div>
                            <p className="mt-3 text-xs text-slate-500">
                                Dihitung dari evaluasi terbaru seluruh pegawai aktif.
                            </p>
                        </div>

                        <Link
                            href={route('employees.index', { 'filter[retirement]': 'near' })}
                            className={cn(CARD_SURFACE, 'group p-5 transition-colors hover:border-slate-300')}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-medium text-slate-600">Mendekati Pensiun (&le; 5 Thn)</p>
                                    <p className="mt-2 text-3xl font-bold tracking-tight text-[#A16207] tabular-nums">
                                        {kpis.nearRetirementCount}
                                    </p>
                                </div>
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                                    <Clock className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                                </span>
                            </div>
                            <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 group-hover:underline">
                                <span>Lihat daftar pegawai</span>
                                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            </p>
                        </Link>

                        <Link
                            href={route('units.index')}
                            className={cn(CARD_SURFACE, 'group p-5 transition-colors hover:border-slate-300')}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-medium text-slate-600">Unit Overload</p>
                                    <p className="mt-2 text-3xl font-bold tracking-tight text-[#B91C1C] tabular-nums">
                                        {kpis.overloadUnitsCount}
                                    </p>
                                </div>
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-700">
                                    <AlertTriangle className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                                </span>
                            </div>
                            <p className="mt-3 text-xs text-slate-500">
                                Juga {kpis.understaffedUnitsCount} unit kekurangan SDM.
                            </p>
                        </Link>
                    </div>
                </section>

                <section aria-label="Analisis stabilitas unit dan proyeksi pensiun" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className={cn(CARD_SURFACE, 'min-w-0 p-5 lg:col-span-7')}>
                        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900">
                                    Keseimbangan SDM per Unit: Eksisting vs Kapasitas Ideal
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Mendeteksi fakultas atau biro yang mengalami kelebihan maupun kekurangan tenaga kerja.
                                </p>
                            </div>
                            <Link href={route('units.index')} className="text-xs font-semibold text-blue-700 hover:underline">
                                Atur kapasitas
                            </Link>
                        </div>

                        <div className="h-[270px] w-full min-w-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={charts.unitCapacityComparison} margin={{ top: 10, right: 16, left: -12, bottom: 5 }} barGap={6}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                                    <XAxis dataKey="code" tick={{ fill: '#0F172A', fontSize: 12 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                                    <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<ChartTooltip />} />
                                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                                    <Bar dataKey="existing" name="Pegawai Aktif" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={32} />
                                    <Bar dataKey="ideal" name="Kapasitas Ideal" fill="#7C8B9E" radius={[4, 4, 0, 0]} maxBarSize={32} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className={cn(CARD_SURFACE, 'min-w-0 p-5 lg:col-span-5')}>
                        <div className="mb-4">
                            <h2 className="text-base font-semibold text-slate-900">
                                Proyeksi Pegawai Pensiun 5 Tahun ke Depan
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Jumlah pegawai aktif yang mencapai batas usia pensiun tiap tahun kalender.
                            </p>
                        </div>

                        <div className="h-[270px] w-full min-w-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={charts.retirementProjection} margin={{ top: 10, right: 16, left: -16, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                                    <XAxis dataKey="year" tick={{ fill: '#0F172A', fontSize: 12 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                                    <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<ChartTooltip />} />
                                    <Bar dataKey="count" name="Pegawai Pensiun" fill="#B47B1B" radius={[4, 4, 0, 0]} maxBarSize={42} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </section>

                <section aria-label="Komposisi kualifikasi akademik dan jabatan" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className={cn(CARD_SURFACE, 'min-w-0 p-5 lg:col-span-5')}>
                        <div className="mb-4">
                            <h2 className="text-base font-semibold text-slate-900">Komposisi Jenjang Pendidikan</h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Sebaran kualifikasi pendidikan terakhir pegawai aktif saat ini.
                            </p>
                        </div>

                        <div className="h-[240px] w-full min-w-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={charts.educationDistribution} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                                    <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <YAxis type="category" dataKey="grade" width={40} tick={{ fill: '#0F172A', fontSize: 12, fontWeight: 600 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                                    <Tooltip content={<ChartTooltip />} />
                                    <Bar dataKey="count" name="Jumlah Pegawai" fill="#2563EB" radius={[0, 4, 4, 0]} barSize={24} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className={cn(CARD_SURFACE, 'min-w-0 p-5 lg:col-span-7')}>
                        <div className="mb-4">
                            <h2 className="text-base font-semibold text-slate-900">Sebaran Jabatan Fungsional Pegawai</h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Proporsi tenaga kependidikan hingga guru besar di seluruh unit kerja.
                            </p>
                        </div>

                        <div className="h-[240px] w-full min-w-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={charts.positionDistribution} margin={{ top: 10, right: 16, left: -16, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                                    <XAxis dataKey="position" tick={{ fill: '#0F172A', fontSize: 11 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} interval={0} />
                                    <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<ChartTooltip />} />
                                    <Bar dataKey="count" name="Jumlah Pegawai" fill="#43507A" radius={[4, 4, 0, 0]} maxBarSize={42} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </section>

                <section aria-label="Tabel ringkas monitoring SDM" className={CARD_SURFACE}>
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">
                                Pemantauan Kinerja, Beban Kerja &amp; Kompetensi SDM
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Prioritas diurutkan dari pegawai yang membutuhkan perhatian beban kerja atau capaian target.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter status evaluasi">
                            {['Semua', 'Perlu Perhatian', 'On Track', 'Selesai'].map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => {
                                        setStatusFilter(status);
                                        setCurrentPage(1);
                                    }}
                                    aria-pressed={statusFilter === status}
                                    className={cn(
                                        'min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                                        statusFilter === status
                                            ? 'border-blue-600 bg-blue-600 text-white'
                                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100',
                                    )}
                                >
                                    {status} ({statusCounts[status] ?? 0})
                                </button>
                            ))}
                        </div>
                    </div>

                    {filteredRows.length === 0 ? (
                        <div className="p-6">
                            <EmptyState
                                icon={Users}
                                title={`Tidak ada pegawai berstatus ${statusFilter}`}
                                description="Ubah pilihan filter status evaluasi di atas untuk menampilkan daftar pegawai lainnya."
                                action={
                                    <button
                                        type="button"
                                        onClick={() => setStatusFilter('Semua')}
                                        className="min-h-[40px] rounded-lg border border-slate-500 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
                                    >
                                        Tampilkan Semua Pegawai
                                    </button>
                                }
                            />
                        </div>
                    ) : (
                        <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[920px] border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                                        <th className="px-5 py-3">Pegawai &amp; Unit</th>
                                        <th className="px-4 py-3">Tupoksi Singkat</th>
                                        <th className="w-40 px-4 py-3">Target</th>
                                        <th className="px-4 py-3 text-center">Workload</th>
                                        <th className="px-4 py-3 text-center">Performance</th>
                                        <th className="px-4 py-3 text-center">Competency</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-5 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {pagedRows.map((employee) => {
                                        const evaluation = employee.latest_evaluation;
                                        const progressStatus = evaluation?.progress_status || 'On Track';
                                        const workload = evaluation?.workload_score ?? 0;

                                        return (
                                            <tr key={employee.id} className="hover:bg-slate-50/80">
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        <AvatarInitials name={employee.name} size="sm" />
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-slate-900">{employee.name}</p>
                                                            <p className="text-xs text-slate-500">
                                                                {employee.unit?.code} · {employee.functional_position}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="max-w-xs px-4 py-3.5 text-xs text-slate-600">
                                                    <p className="line-clamp-2">{employee.tupoksi}</p>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <ProgressBar
                                                        value={evaluation?.target_achievement ?? 0}
                                                        tone={progressStatus === 'Perlu Perhatian' ? 'danger' : 'primary'}
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5 text-center tabular-nums">
                                                    <span
                                                        className={cn(
                                                            'inline-block rounded px-2 py-0.5 text-xs font-semibold',
                                                            workload >= 90
                                                                ? 'bg-red-50 text-red-700'
                                                                : 'bg-slate-100 text-slate-800',
                                                        )}
                                                    >
                                                        {workload}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-center font-semibold text-slate-900 tabular-nums">
                                                    {evaluation?.performance_score ?? 0}
                                                </td>
                                                <td className="px-4 py-3.5 text-center font-semibold text-slate-900 tabular-nums">
                                                    {evaluation?.competency_score ?? 0}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <Badge tone={getProgressTone(progressStatus)}>
                                                        {progressStatus}
                                                    </Badge>
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <Link
                                                        href={route('employees.show', employee.id)}
                                                        className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-blue-700 hover:border-blue-600 hover:bg-blue-50"
                                                    >
                                                        Detail
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <Pagination
                            currentPage={safePage}
                            lastPage={totalPages}
                            from={(safePage - 1) * MONITORING_PER_PAGE + 1}
                            to={Math.min(safePage * MONITORING_PER_PAGE, filteredRows.length)}
                            total={filteredRows.length}
                            itemLabel="pegawai aktif"
                            onPageChange={setCurrentPage}
                        />
                    </>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
