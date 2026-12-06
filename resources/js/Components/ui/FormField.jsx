import { cn } from '../../lib/cn';

export function FormField({
    id,
    label,
    required = false,
    hint = null,
    error = null,
    className,
    children,
}) {
    const errorId = error ? `${id}-error` : undefined;

    return (
        <div className={cn('space-y-1.5', className)}>
            <label htmlFor={id} className="block text-sm font-medium text-slate-900">
                {label}
                {required && (
                    <span className="ml-1 text-red-700" aria-hidden="true">
                        *
                    </span>
                )}
            </label>

            {children({
                id,
                'aria-invalid': error ? 'true' : undefined,
                'aria-describedby': errorId,
                className: cn(
                    'block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 transition-colors',
                    error ? 'border-red-700 focus:border-red-700' : 'border-slate-500 focus:border-blue-600',
                ),
            })}

            {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
            {error && (
                <p id={errorId} className="text-xs font-medium text-red-700" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
