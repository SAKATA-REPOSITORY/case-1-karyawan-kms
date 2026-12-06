import { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    Building2,
    ChevronsLeft,
    ChevronsRight,
    LayoutGrid,
    Menu,
    Users,
    X,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { cn } from '../lib/cn';

const NAV_GROUPS = [
    {
        label: 'Ringkasan',
        items: [
            {
                key: 'dashboard',
                label: 'Dashboard Eksekutif',
                routeName: 'dashboard',
                matchPrefix: '/dashboard',
                icon: LayoutGrid,
            },
        ],
    },
    {
        label: 'Pengelolaan',
        items: [
            {
                key: 'employees',
                label: 'Data Pegawai',
                routeName: 'employees.index',
                matchPrefix: '/employees',
                icon: Users,
            },
            {
                key: 'units',
                label: 'Unit & Kapasitas',
                routeName: 'units.index',
                matchPrefix: '/units',
                icon: Building2,
            },
        ],
    },
];

export default function AppLayout({ title, subtitle = null, actions = null, children }) {
    const { url, props } = usePage();
    const { flash } = props;

    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const mobileTriggerRef = useRef(null);
    const mobileCloseRef = useRef(null);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash?.success, flash?.error]);

    useEffect(() => {
        setMobileOpen(false);
    }, [url]);

    useEffect(() => {
        if (!mobileOpen) return;

        const focusTimer = window.setTimeout(() => mobileCloseRef.current?.focus(), 10);
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMobileOpen(false);
                mobileTriggerRef.current?.focus();
            }
        };

        document.addEventListener('keydown', onKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            window.clearTimeout(focusTimer);
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    const isItemActive = (matchPrefix) =>
        matchPrefix === '/dashboard' ? url === '/' || url.startsWith('/dashboard') : url.startsWith(matchPrefix);

    const renderNavContent = (isCompact) => (
        <nav aria-label="Navigasi utama" className="flex-1 space-y-6 px-3 py-5">
            {NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1.5">
                    {!isCompact && (
                        <p className="px-3 text-xs font-semibold tracking-wide text-slate-400">
                            {group.label}
                        </p>
                    )}
                    <ul className="space-y-1">
                        {group.items.map((item) => {
                            const Icon = item.icon;
                            const active = isItemActive(item.matchPrefix);

                            return (
                                <li key={item.key}>
                                    <Link
                                        href={route(item.routeName)}
                                        title={isCompact ? item.label : undefined}
                                        aria-label={item.label}
                                        aria-current={active ? 'page' : undefined}
                                        className={cn(
                                            'relative flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150',
                                            isCompact && 'justify-center px-2',
                                            active
                                                ? 'bg-[#1E3A8A] font-semibold text-white'
                                                : 'font-medium text-slate-300 hover:bg-slate-800/80 hover:text-white',
                                        )}
                                    >
                                        {active && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-blue-400"
                                            />
                                        )}
                                        <Icon
                                            className={cn(
                                                'h-[18px] w-[18px] shrink-0',
                                                active ? 'text-blue-300' : 'text-slate-400',
                                            )}
                                            strokeWidth={1.75}
                                            aria-hidden="true"
                                        />
                                        {!isCompact && <span className="truncate">{item.label}</span>}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    );

    return (
        <div className="min-h-screen bg-[#F4F6FA] text-slate-900">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
            >
                Langsung ke konten utama
            </a>

            <Toaster position="top-right" richColors closeButton />

            <div className="flex min-h-screen">
                <aside
                    className={cn(
                        'sticky top-0 hidden h-screen shrink-0 flex-col overflow-y-auto border-r border-slate-800 bg-[#0F172A] text-white lg:flex transition-[width] duration-200',
                        collapsed ? 'w-[76px]' : 'w-64',
                    )}
                >
                    <div
                        className={cn(
                            'flex h-16 shrink-0 items-center border-b border-slate-800 px-4',
                            collapsed ? 'justify-center' : 'justify-between',
                        )}
                    >
                        {!collapsed ? (
                            <Link href={route('dashboard')} className="block min-w-0">
                                <span className="block text-base font-bold tracking-tight text-white">
                                    SIMPEG KMS
                                </span>
                                <span className="block truncate text-xs text-slate-400">
                                    Repositori SDM Institusi
                                </span>
                            </Link>
                        ) : (
                            <Link
                                href={route('dashboard')}
                                aria-label="SIMPEG KMS Beranda"
                                title="SIMPEG KMS"
                                className="text-sm font-bold text-white"
                            >
                                SK
                            </Link>
                        )}

                        {!collapsed && (
                            <button
                                type="button"
                                onClick={() => setCollapsed(true)}
                                aria-expanded={true}
                                aria-label="Ciutkan bilah samping"
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white"
                            >
                                <ChevronsLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    {renderNavContent(collapsed)}

                    {collapsed && (
                        <div className="border-t border-slate-800 p-3">
                            <button
                                type="button"
                                onClick={() => setCollapsed(false)}
                                aria-expanded={false}
                                aria-label="Perluas bilah samping"
                                className="flex min-h-[44px] w-full items-center justify-center rounded-md text-slate-300 hover:bg-slate-800 hover:text-white"
                            >
                                <ChevronsRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                        </div>
                    )}
                </aside>

                {mobileOpen && (
                    <div
                        className="fixed inset-0 z-50 flex lg:hidden"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu navigasi"
                    >
                        <div
                            className="fixed inset-0 bg-slate-950/60"
                            onClick={() => {
                                setMobileOpen(false);
                                mobileTriggerRef.current?.focus();
                            }}
                        />
                        <div className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-slate-800 bg-[#0F172A] text-white">
                            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
                                <div>
                                    <span className="block text-base font-bold tracking-tight text-white">
                                        SIMPEG KMS
                                    </span>
                                    <span className="block text-xs text-slate-400">
                                        Repositori SDM Institusi
                                    </span>
                                </div>
                                <button
                                    ref={mobileCloseRef}
                                    type="button"
                                    onClick={() => {
                                        setMobileOpen(false);
                                        mobileTriggerRef.current?.focus();
                                    }}
                                    aria-label="Tutup menu navigasi"
                                    className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-300 hover:bg-slate-800 hover:text-white"
                                >
                                    <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                                </button>
                            </div>
                            {renderNavContent(false)}
                        </div>
                    </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="mx-auto w-full max-w-7xl px-4 pt-6 pb-1 sm:px-6 lg:px-8">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex min-w-0 items-start gap-3">
                                <button
                                    ref={mobileTriggerRef}
                                    type="button"
                                    onClick={() => setMobileOpen(true)}
                                    aria-expanded={mobileOpen}
                                    aria-label="Buka menu navigasi"
                                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 lg:hidden"
                                >
                                    <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                                </button>
                                <div className="min-w-0">
                                    <h1 className="truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                                        {title}
                                    </h1>
                                    {subtitle && (
                                        <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
                                    )}
                                </div>
                            </div>

                            {actions && (
                                <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
                            )}
                        </div>
                    </header>

                    <main id="main-content" className="flex-1">
                        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
                            {children}
                        </div>
                    </main>

                    <footer className="border-t border-slate-200 bg-white">
                        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs text-slate-600 sm:px-6 lg:px-8">
                            <p>&copy; 2026 SIMPEG KMS. Sistem Informasi Kepegawaian.</p>
                            <nav aria-label="Navigasi footer" className="flex flex-wrap items-center gap-4">
                                <Link href={route('dashboard')} className="hover:text-slate-900 hover:underline">
                                    Dashboard
                                </Link>
                                <Link href={route('employees.index')} className="hover:text-slate-900 hover:underline">
                                    Data Pegawai
                                </Link>
                                <Link href={route('units.index')} className="hover:text-slate-900 hover:underline">
                                    Unit &amp; Kapasitas
                                </Link>
                                <span className="text-slate-500">MVP v1</span>
                            </nav>
                        </div>
                    </footer>
                </div>
            </div>
        </div>
    );
}
