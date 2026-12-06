import { cn } from '../../lib/cn';

const TONE_CLASSES = {
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    info: 'bg-blue-50 text-blue-800 border-blue-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function Badge({ tone = 'neutral', icon: Icon = null, className, children }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap',
                TONE_CLASSES[tone] || TONE_CLASSES.neutral,
                className,
            )}
        >
            {Icon && <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />}
            <span>{children}</span>
        </span>
    );
}

export function getProgressTone(status) {
    if (status === 'Selesai') return 'success';
    if (status === 'Perlu Perhatian') return 'danger';
    return 'info';
}

export function getCapacityTone(status) {
    if (status === 'Overload') return 'danger';
    if (status === 'Kekurangan') return 'warning';
    return 'success';
}

export function getEmployeeStatusTone(status) {
    if (status === 'Aktif') return 'success';
    if (status === 'Cuti') return 'warning';
    return 'neutral';
}
