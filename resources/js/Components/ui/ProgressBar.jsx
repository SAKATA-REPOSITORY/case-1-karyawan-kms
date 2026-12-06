import { cn } from '../../lib/cn';

export function ProgressBar({ value = 0, label, tone = 'primary', className }) {
    const clamped = Math.max(0, Math.min(100, Number(value) || 0));

    const fillClass =
        tone === 'danger' ? 'bg-red-600' : tone === 'warning' ? 'bg-amber-600' : 'bg-blue-600';

    return (
        <div className={cn('space-y-1', className)}>
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-900 tabular-nums">
                {label && <span>{label}</span>}
                <span>{clamped}%</span>
            </div>
            <div
                role="progressbar"
                aria-valuenow={clamped}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={label || 'Progres'}
                className="h-2 w-full overflow-hidden rounded-sm bg-slate-100"
            >
                <div
                    className={cn('h-full rounded-sm transition-all duration-200', fillClass)}
                    style={{ width: `${clamped}%` }}
                />
            </div>
        </div>
    );
}
