import { cn } from '../../lib/cn';

export function EmptyState({ icon: Icon, title, description, action = null, className }) {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center',
                className,
            )}
        >
            {Icon && (
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </div>
            )}
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            <p className="mt-1 max-w-md text-sm text-slate-600">{description}</p>
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
