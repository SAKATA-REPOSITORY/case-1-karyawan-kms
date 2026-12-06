import { cn } from '../../lib/cn';

const VARIANT_CLASSES = {
    primary: 'bg-blue-600 text-white border border-blue-600 hover:bg-blue-700 active:bg-blue-800',
    secondary: 'bg-white text-slate-900 border border-slate-500 hover:bg-slate-50 active:bg-slate-100',
    ghost: 'bg-transparent text-slate-800 border border-transparent hover:bg-slate-100 active:bg-slate-200',
    danger: 'bg-red-700 text-white border border-red-700 hover:bg-red-800 active:bg-red-900',
};

const SIZE_CLASSES = {
    sm: 'min-h-[38px] px-3 py-1.5 text-sm',
    md: 'min-h-[44px] px-4 py-2 text-sm',
    lg: 'min-h-[46px] px-5 py-2.5 text-base',
};

export function Button({
    variant = 'primary',
    size = 'md',
    type = 'button',
    className,
    disabled = false,
    children,
    ...props
}) {
    return (
        <button
            type={type}
            disabled={disabled}
            className={cn(
                'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 disabled:opacity-50',
                VARIANT_CLASSES[variant],
                SIZE_CLASSES[size],
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}
