import { useEffect, useRef, useState } from 'react';
import { useOpinivra } from '../context/OpinivraContext';
import type { NavRoute } from '../types/opinivra';

interface TopHeaderProps {
  onOpenMobileNav: () => void;
}

const ROUTE_META: Record<NavRoute, { title: string; subtitle: string }> = {
  memory: {
    title: 'Memory',
    subtitle: 'Stored customer feedback, release notes, promises, and PM corrections',
  },
  dashboard: {
    title: 'Dashboard',
    subtitle: 'PayZap UPI feedback velocity, release outcomes, and open commitments',
  },
  themes: {
    title: 'Themes',
    subtitle: 'Clustered customer pain points, bank handle trends, and active routing rules',
  },
  promises: {
    title: 'Promises',
    subtitle: 'Customer and merchant commitments tracked against PayZap releases',
  },
  'ask-opinivra': {
    title: 'Ask Opinivra',
    subtitle: "Ask questions across PayZap's customer feedback memory.",
  },
  'teach-opinivra': {
    title: 'Teach Opinivra',
    subtitle: "Inspect Opinivra's classification pipeline, author PM corrections, and update Learned Rules",
  },
};

export function TopHeader({ onOpenMobileNav }: TopHeaderProps) {
  const {
    activeRoute,
    setActiveRoute,
    searchQuery,
    setSearchQuery,
    memoryTotals,
    openPromisesCount,
    resetDemoData,
  } = useOpinivra();

  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const meta = ROUTE_META[activeRoute];

  useEffect(() => {
    document.title = `Opinivra — ${meta.title}`;
  }, [meta.title]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      activeRoute !== 'memory' &&
      activeRoute !== 'themes' &&
      activeRoute !== 'promises'
    ) {
      setActiveRoute('memory');
    }
  };

  return (
    <header className="px-gutter-lg md:px-section py-gutter-lg border-b border-outline-variant flex items-center justify-between gap-gutter-lg md:gap-gutter-xl">
      <div className="flex items-center gap-gutter-md min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="md:hidden w-10 h-10 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            menu
          </span>
        </button>

        <div className="flex flex-col gap-0.5 min-w-0">
          <h1 className="font-headline text-headline-lg text-on-surface truncate">
            {meta.title}
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant truncate">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Top Right: Search Bar & Profile Avatar */}
      <div className="flex items-center gap-gutter-lg shrink-0">
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="relative hidden sm:flex items-center w-64 lg:w-80"
        >
          <input
            id="memory-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search stored memories"
            placeholder="Search themes, promises, memories..."
            className="w-full pl-9 pr-3 py-gutter-sm rounded bg-surface-container-low border border-outline-variant font-body text-body-sm text-on-surface placeholder-outline focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors duration-state-change ease-state-change"
          />
          <button
            type="submit"
            aria-label="Submit search"
            className="absolute left-2.5 inline-flex items-center justify-center text-outline hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              search
            </span>
          </button>
        </form>

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-label="Ananya Kulkarni profile"
            aria-expanded={profileOpen}
            className="w-9 h-9 rounded-full bg-secondary-container border border-outline-variant flex items-center justify-center text-on-surface hover:border-primary transition-colors duration-state-change ease-state-change shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
          >
            <span className="font-label text-label-md text-on-surface">AK</span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-surface-container border border-outline-variant rounded-md p-gutter-lg z-40 shadow-xl">
              <div className="flex items-center gap-gutter-md pb-gutter-md border-b border-outline-variant">
                <div className="w-10 h-10 rounded-full bg-secondary-container border border-outline-variant flex items-center justify-center shrink-0">
                  <span className="font-label text-label-lg text-on-surface">AK</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-title-md text-on-surface truncate">
                    Ananya Kulkarni
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant truncate">
                    Lead PM · PayZap UPI
                  </span>
                </div>
              </div>

              <div className="py-gutter-md flex flex-col gap-gutter-xs border-b border-outline-variant">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="text-on-surface-variant">Workspace Memories</span>
                  <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                    {memoryTotals.total.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-body-sm">
                  <span className="text-on-surface-variant">Active Promises</span>
                  <span className="font-mono text-mono-sm text-warning tabular-nums">
                    {openPromisesCount}
                  </span>
                </div>
              </div>

              <div className="pt-gutter-md flex items-center justify-between gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute('teach-opinivra');
                    setProfileOpen(false);
                  }}
                  className="px-3 py-1.5 rounded bg-surface-container-high hover:bg-surface-bright text-label-md text-on-surface transition-colors"
                >
                  Teach Opinivra
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setProfileOpen(false);
                  }}
                  className="px-3 py-1.5 rounded border border-outline-variant hover:bg-surface-container-high text-label-md text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  Reset Data
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
