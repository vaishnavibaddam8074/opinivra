import { useOpinivra } from '../context/OpinivraContext';
import type { NavRoute } from '../types/opinivra';
import { OpinivraLogo } from './OpinivraLogo';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: NavRoute;
  label: string;
  icon: string;
  badge?: number;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { activeRoute, setActiveRoute, openPromisesCount, lastSyncedLabel } = useOpinivra();

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'themes', label: 'Themes', icon: 'category' },
    { id: 'promises', label: 'Promises', icon: 'handshake', badge: openPromisesCount },
    { id: 'ask-opinivra', label: 'Ask Opinivra', icon: 'auto_awesome' },
    { id: 'teach-opinivra', label: 'Teach Opinivra', icon: 'school' },
    { id: 'memory', label: 'Memory', icon: 'psychology' },
  ];

  const handleSelect = (route: NavRoute) => {
    setActiveRoute(route);
    onCloseMobile();
  };

  const sidebarContent = (
    <aside className="w-56 shrink-0 min-h-screen bg-surface-container-lowest border-r border-outline-variant flex flex-col justify-between p-gutter-lg">
      <div className="flex flex-col gap-gutter-xl">
        <OpinivraLogo onClick={() => handleSelect('memory')} />

        {/* Primary Navigation */}
        <nav aria-label="Main menu">
          <ul className="flex flex-col gap-gutter-xs">
            {navItems.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container ${
                      isActive
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <span className="flex items-center gap-gutter-md whitespace-nowrap shrink-0">
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          isActive ? 'filled' : ''
                        }`}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span className="font-label text-label-lg">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && (
                      <span
                        className={`inline-flex items-center justify-center px-gutter-sm py-0.5 rounded-full ${
                          isActive
                            ? 'bg-on-primary/40 text-on-primary-container'
                            : 'bg-surface-container-high text-on-surface'
                        }`}
                      >
                        <span className="font-label text-label-sm tabular-nums">
                          {item.badge}
                        </span>
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Subtle Workspace Status Footer */}
      <div className="px-gutter-sm pt-gutter-lg border-t border-outline-variant flex items-center gap-gutter-sm">
        <span
          role="status"
          aria-label="Opinivra memory active"
          className="inline-block w-2 h-2 rounded-full bg-success shrink-0"
        />
        <span className="font-label text-label-md text-on-surface-variant truncate">
          Memory synced · {lastSyncedLabel}
        </span>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden md:flex shrink-0">{sidebarContent}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
