import { Link } from '@inertiajs/react';
import { cn } from '../../lib/cn';

const BTN_BASE = 'inline-flex min-h-[38px] items-center rounded-lg border px-3 text-xs font-medium transition-colors';
const BTN_ACTIVE = 'border-blue-600 bg-blue-600 font-semibold text-white';
const BTN_IDLE = 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50';
const BTN_DISABLED = 'border-slate-200 bg-white text-slate-400 opacity-60';

function cleanLabel(label) {
    return String(label)
        .replace('&laquo; Previous', 'Sebelumnya')
        .replace('Next &raquo;', 'Berikutnya');
}

export function Pagination({
    paginator = null,
    currentPage = 1,
    lastPage = 1,
    from = 0,
    to = 0,
    total = 0,
    itemLabel = 'data',
    onPageChange = null,
}) {
    const resolvedTotal = paginator ? paginator.total : total;
    if (!resolvedTotal || resolvedTotal === 0) return null;

    const resolvedFrom = paginator ? paginator.from : from;
    const resolvedTo = paginator ? paginator.to : to;
    const resolvedCurrent = paginator ? paginator.current_page : currentPage;
    const resolvedLast = paginator ? paginator.last_page : lastPage;

    const pages = paginator
        ? paginator.links
        : [
              { label: 'Sebelumnya', page: resolvedCurrent - 1, disabled: resolvedCurrent <= 1 },
              ...Array.from({ length: resolvedLast }, (_, i) => ({
                  label: String(i + 1),
                  page: i + 1,
                  active: i + 1 === resolvedCurrent,
              })),
              { label: 'Berikutnya', page: resolvedCurrent + 1, disabled: resolvedCurrent >= resolvedLast },
          ];

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5">
            <p className="text-xs text-slate-600 tabular-nums">
                Menampilkan {resolvedFrom} sampai {resolvedTo} dari {resolvedTotal} {itemLabel}
            </p>

            <nav aria-label={`Navigasi halaman ${itemLabel}`} className="flex flex-wrap gap-1.5">
                {paginator
                    ? pages.map((link, idx) => {
                          const text = cleanLabel(link.label);
                          if (!link.url) {
                              return (
                                  <span key={idx} className={cn(BTN_BASE, BTN_DISABLED, 'cursor-not-allowed')}>
                                      {text}
                                  </span>
                              );
                          }
                          return (
                              <Link
                                  key={idx}
                                  href={link.url}
                                  preserveState
                                  preserveScroll
                                  aria-current={link.active ? 'page' : undefined}
                                  className={cn(BTN_BASE, link.active ? BTN_ACTIVE : BTN_IDLE)}
                              >
                                  {text}
                              </Link>
                          );
                      })
                    : pages.map((item, idx) => (
                          <button
                              key={idx}
                              type="button"
                              disabled={item.disabled}
                              onClick={() => !item.disabled && onPageChange?.(item.page)}
                              aria-current={item.active ? 'page' : undefined}
                              className={cn(
                                  BTN_BASE,
                                  item.active ? BTN_ACTIVE : item.disabled ? BTN_DISABLED : BTN_IDLE,
                              )}
                          >
                              {item.label}
                          </button>
                      ))}
            </nav>
        </div>
    );
}
