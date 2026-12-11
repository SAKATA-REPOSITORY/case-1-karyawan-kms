import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@inertiajs/react';
import { MoreVertical } from 'lucide-react';
import { cn } from '../../lib/cn';

const VIEWPORT_PADDING = 8;
const MENU_OFFSET = 6;

export function ActionMenu({ label, items = [], align = 'right', className }) {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState({ top: -9999, left: -9999, ready: false });

    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const openFocusModeRef = useRef('container');

    const triggerId = useId();
    const menuId = useId();

    const closeMenu = useCallback((restoreFocus = false) => {
        setOpen(false);
        setPosition((prev) => ({ ...prev, ready: false }));
        if (restoreFocus) {
            window.requestAnimationFrame(() => triggerRef.current?.focus());
        }
    }, []);

    const getMenuItems = () => {
        if (!menuRef.current) return [];
        return Array.from(menuRef.current.querySelectorAll('[role="menuitem"]:not([disabled])'));
    };

    const focusMenuItem = (mode) => {
        const menuItems = getMenuItems();
        if (menuItems.length === 0) {
            menuRef.current?.focus();
            return;
        }
        if (mode === 'first') {
            menuItems[0].focus();
        } else if (mode === 'last') {
            menuItems[menuItems.length - 1].focus();
        } else {
            menuRef.current?.focus();
        }
    };

    useLayoutEffect(() => {
        if (!open || !triggerRef.current || !menuRef.current) return;

        const triggerRect = triggerRef.current.getBoundingClientRect();
        const menuRect = menuRef.current.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        const spaceBelow = viewportHeight - triggerRect.bottom - VIEWPORT_PADDING;
        const spaceAbove = triggerRect.top - VIEWPORT_PADDING;
        const placeAbove = spaceBelow < menuRect.height + MENU_OFFSET && spaceAbove > spaceBelow;

        const rawTop = placeAbove
            ? triggerRect.top - menuRect.height - MENU_OFFSET
            : triggerRect.bottom + MENU_OFFSET;

        const maxTop = Math.max(VIEWPORT_PADDING, viewportHeight - menuRect.height - VIEWPORT_PADDING);
        const top = Math.min(Math.max(VIEWPORT_PADDING, rawTop), maxTop);

        const rawLeft = align === 'left' ? triggerRect.left : triggerRect.right - menuRect.width;
        const maxLeft = Math.max(VIEWPORT_PADDING, viewportWidth - menuRect.width - VIEWPORT_PADDING);
        const left = Math.min(Math.max(VIEWPORT_PADDING, rawLeft), maxLeft);

        setPosition({ top, left, ready: true });
        focusMenuItem(openFocusModeRef.current);
    }, [open, align]);

    useEffect(() => {
        if (!open) return;

        const handlePointerDown = (event) => {
            if (
                triggerRef.current?.contains(event.target) ||
                menuRef.current?.contains(event.target)
            ) {
                return;
            }
            closeMenu(false);
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                closeMenu(true);
            }
        };

        const handleScroll = (event) => {
            if (menuRef.current?.contains(event.target)) return;
            closeMenu(false);
        };

        const handleResize = () => closeMenu(false);

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        window.addEventListener('scroll', handleScroll, true);
        window.addEventListener('resize', handleResize);

        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', handleResize);
        };
    }, [open, closeMenu]);

    const handleTriggerClick = (event) => {
        if (open) {
            closeMenu(false);
            return;
        }
        // Keyboard Enter/Space fires click with detail === 0; focus the first item for keyboard flow.
        openFocusModeRef.current = event.detail === 0 ? 'first' : 'container';
        setOpen(true);
    };

    const handleTriggerKeyDown = (event) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            openFocusModeRef.current = 'first';
            setOpen(true);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            openFocusModeRef.current = 'last';
            setOpen(true);
        }
    };

    const handleMenuKeyDown = (event) => {
        const menuItems = getMenuItems();
        const currentIndex = menuItems.indexOf(document.activeElement);

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (menuItems.length === 0) return;
            const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % menuItems.length : 0;
            menuItems[nextIndex].focus();
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (menuItems.length === 0) return;
            const prevIndex =
                currentIndex >= 0
                    ? (currentIndex - 1 + menuItems.length) % menuItems.length
                    : menuItems.length - 1;
            menuItems[prevIndex].focus();
        } else if (event.key === 'Home') {
            event.preventDefault();
            menuItems[0]?.focus();
        } else if (event.key === 'End') {
            event.preventDefault();
            menuItems[menuItems.length - 1]?.focus();
        } else if (event.key === 'Tab') {
            event.preventDefault();
            closeMenu(true);
        }
    };

    const menuNode =
        open && typeof document !== 'undefined'
            ? createPortal(
                  <div
                      ref={menuRef}
                      id={menuId}
                      role="menu"
                      aria-labelledby={triggerId}
                      tabIndex={-1}
                      onKeyDown={handleMenuKeyDown}
                      style={{
                          top: `${position.top}px`,
                          left: `${position.left}px`,
                      }}
                      className={cn(
                          'fixed z-50 w-56 max-h-[calc(100vh-16px)] overflow-y-auto rounded-xl border border-slate-300 bg-white p-1.5 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.12),0_4px_10px_-6px_rgba(15,23,42,0.08)] focus:outline-none',
                          !position.ready && 'invisible',
                      )}
                  >
                      {items.map((item, index) => {
                          if (item.type === 'divider') {
                              return (
                                  <div
                                      key={item.key || `divider-${index}`}
                                      role="separator"
                                      className="my-1 border-t border-slate-200"
                                  />
                              );
                          }

                          const Icon = item.icon;
                          const isDanger = item.tone === 'danger';
                          const itemClasses = cn(
                              'flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors duration-150',
                              isDanger
                                  ? 'text-red-700 hover:bg-red-50 hover:text-red-800 active:bg-red-100'
                                  : 'text-slate-800 hover:bg-slate-100 hover:text-slate-950 active:bg-slate-200',
                          );
                          const iconClasses = cn(
                              'h-4 w-4 shrink-0',
                              isDanger ? 'text-red-700' : 'text-slate-600',
                          );

                          if (item.href) {
                              return (
                                  <Link
                                      key={item.key}
                                      href={item.href}
                                      role="menuitem"
                                      onClick={() => closeMenu(false)}
                                      onKeyDown={(event) => {
                                          if (event.key === ' ') {
                                              event.preventDefault();
                                              event.currentTarget.click();
                                          }
                                      }}
                                      className={itemClasses}
                                  >
                                      {Icon && <Icon className={iconClasses} strokeWidth={1.75} aria-hidden="true" />}
                                      <span className="truncate">{item.label}</span>
                                  </Link>
                              );
                          }

                          return (
                              <button
                                  key={item.key}
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                      closeMenu(false);
                                      item.onSelect?.();
                                  }}
                                  className={itemClasses}
                              >
                                  {Icon && <Icon className={iconClasses} strokeWidth={1.75} aria-hidden="true" />}
                                  <span className="truncate">{item.label}</span>
                              </button>
                          );
                      })}
                  </div>,
                  document.body,
              )
            : null;

    return (
        <div className={cn('inline-flex items-center justify-end', className)}>
            <button
                ref={triggerRef}
                id={triggerId}
                type="button"
                onClick={handleTriggerClick}
                onKeyDown={handleTriggerKeyDown}
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={open ? menuId : undefined}
                title="Menu Aksi"
                className={cn(
                    'inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors duration-150',
                    open
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-500 bg-white text-slate-800 hover:bg-slate-100 active:bg-slate-200',
                )}
            >
                <MoreVertical className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
            {menuNode}
        </div>
    );
}
