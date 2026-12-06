import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';

export function Modal({
    open,
    onClose,
    title,
    description = null,
    maxWidthClass = 'max-w-lg',
    children,
}) {
    const dialogRef = useRef(null);
    const previousFocusRef = useRef(null);

    useEffect(() => {
        if (!open) return;

        previousFocusRef.current = document.activeElement;
        const timer = window.setTimeout(() => dialogRef.current?.focus(), 10);
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };

        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            window.clearTimeout(timer);
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
            if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
                previousFocusRef.current.focus();
            }
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/55 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-heading"
                tabIndex={-1}
                className={cn(
                    'w-full rounded-xl border border-slate-200 bg-white p-6 shadow-xl focus:outline-none',
                    maxWidthClass,
                )}
            >
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                        <h2 id="modal-heading" className="text-lg font-bold text-slate-900">
                            {title}
                        </h2>
                        {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup dialog"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                        <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-5">{children}</div>
            </div>
        </div>
    );
}
