import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Calendar, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { navSectionLabels, primaryNavItems, resolveRouteTitle } from '../routes/navigation';
import type { NavItem } from '../routes/navigation';
import { cn } from '../utils/cn';

const sections: NavItem['section'][] = ['main', 'tools', 'account', 'system'];

function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'A';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function SidebarContent({
  onNavigate,
  onLogout,
  userName,
  userEmail,
  initials,
}: {
  onNavigate?: () => void;
  onLogout: () => void;
  userName: string;
  userEmail: string;
  initials: string;
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <Link
        to="/dashboard"
        onClick={onNavigate}
        className="flex h-16 items-center gap-3 border-b border-aura-border px-5 shrink-0 hover:bg-aura-canvas/60 transition-colors"
      >
        <img
          src="/assets/agriaura_logo.png"
          alt="AgriAura logo"
          className="h-9 w-9 rounded-lg object-contain bg-aura-mint-100 p-0.5 shrink-0"
        />
        <div className="min-w-0">
          <span className="block text-lg font-bold leading-tight text-aura-heading truncate">
            AgriAura
          </span>
          <span className="block text-[11px] font-medium text-aura-muted truncate">
            Garden Workspace
          </span>
        </div>
      </Link>

      {/* Primary navigation */}
      <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {sections.map((section) => {
          const items = primaryNavItems.filter((item) => item.section === section);
          return (
            <div key={section}>
              <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-aura-subtle">
                {navSectionLabels[section]}
              </p>
              <ul className="space-y-0.5">
                {items.map(({ label, to, icon: Icon }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors border-s-[3px]',
                          isActive
                            ? 'bg-aura-mint-100 text-aura-heading font-semibold border-s-aura-deep'
                            : 'border-s-transparent text-aura-muted hover:bg-aura-canvas hover:text-aura-heading'
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Signed-in user summary + Logout */}
      <div className="border-t border-aura-border p-3 shrink-0 space-y-2 bg-aura-canvas/40">
        <div className="flex items-center gap-2.5 px-2.5 py-1.5 min-w-0">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-aura-forest text-xs font-bold text-white"
          >
            {initials}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-aura-heading truncate">{userName}</p>
            <p className="text-xs text-aura-muted truncate">{userEmail}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-aura-danger hover:bg-aura-danger-bg transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );
}

export function AppShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);
  const pageTitle = resolveRouteTitle(pathname);

  const displayName = user?.name || user?.username || 'AgriAura User';
  const displayEmail = user?.email || '';
  const initials = getUserInitials(displayName);

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
    notify({ title: 'Signed out', description: 'You have logged out of AgriAura.', variant: 'info' });
    navigate('/login', { replace: true });
  };

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    if (drawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!drawerOpen && dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    const handleClose = () => setDrawerOpen(false);
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, []);

  // Light-dismiss pointer fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onDown = (e: PointerEvent) => {
      pressedOutsideRef.current = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutsideRef.current && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div className="min-h-screen bg-aura-canvas text-aura-ink flex overflow-x-clip">
      {/* Keyboard skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-aura-forest focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen border-e border-aura-border bg-white">
        <SidebarContent
          onLogout={handleLogout}
          userName={displayName}
          userEmail={displayEmail}
          initials={initials}
        />
      </aside>

      {/* Mobile / tablet slide-over drawer using native modal <dialog> */}
      <dialog
        ref={drawerRef}
        aria-label="Navigation menu"
        {...({ closedby: 'any' } as Record<string, string>)}
        className="m-0 h-dvh max-h-dvh w-72 max-w-[85dvw] border-e border-aura-border bg-white p-0 text-aura-ink shadow-[var(--shadow-overlay)]"
      >
        <div className="relative h-full">
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
            className="absolute end-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg text-aura-muted hover:bg-aura-mint-100 hover:text-aura-heading cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <SidebarContent
            onNavigate={() => setDrawerOpen(false)}
            onLogout={handleLogout}
            userName={displayName}
            userEmail={displayEmail}
            initials={initials}
          />
        </div>
      </dialog>

      {/* Right column: top navbar + main content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-aura-border bg-white/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-aura-heading hover:bg-aura-mint-100 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-aura-heading truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/calendar"
              aria-label="Calendar"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-aura-muted hover:bg-aura-mint-100 hover:text-aura-heading transition-colors"
            >
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              to="/profile"
              aria-label={`Profile: ${displayName}`}
              className="flex h-10 items-center gap-2 rounded-xl border border-aura-border bg-aura-mint-100 ps-1.5 pe-3 text-sm font-medium text-aura-heading hover:bg-aura-mint-200 transition-colors max-w-[190px]"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-aura-forest text-[11px] font-bold text-white"
              >
                {initials}
              </span>
              <span className="hidden sm:inline truncate">{displayName}</span>
            </Link>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8 focus:outline-none"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
