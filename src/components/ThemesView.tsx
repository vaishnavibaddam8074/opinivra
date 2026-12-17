import { useMemo } from 'react';
import { useOpinivra } from '../context/OpinivraContext';
import type { ThemeItem } from '../types/opinivra';

function getSeverityBadge(severity: ThemeItem['severity']): string {
  switch (severity) {
    case 'Critical':
      return 'bg-error-container text-on-error-container';
    case 'Elevated':
      return 'bg-warning-container text-on-warning-container';
    case 'Improving':
      return 'bg-success-container text-on-success-container';
    case 'Stable':
      return 'bg-surface-container-highest text-on-surface';
  }
}

export function ThemesView() {
  const {
    themes,
    memories,
    rules,
    promises,
    searchQuery,
    selectedThemeId,
    setSelectedThemeId,
    setActiveRoute,
    setHighlightedMemoryId,
    submitAskQuestion,
  } = useOpinivra();

  const filteredThemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return themes;
    return themes.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.affectedHandles.some((h) => h.toLowerCase().includes(q))
    );
  }, [themes, searchQuery]);

  const activeTheme =
    filteredThemes.find((t) => t.id === selectedThemeId) ??
    filteredThemes[0] ??
    themes[0];

  const linkedMemories = useMemo(
    () => memories.filter((m) => m.themeId === activeTheme.id),
    [memories, activeTheme.id]
  );

  const linkedRules = useMemo(
    () =>
      rules.filter((r) =>
        r.targetTheme.toLowerCase().includes(activeTheme.name.split(' ')[0].toLowerCase())
      ),
    [rules, activeTheme.name]
  );

  const linkedPromises = useMemo(
    () => promises.filter((p) => p.themeId === activeTheme.id),
    [promises, activeTheme.id]
  );

  const maxBar = Math.max(...activeTheme.weeklySeries, 1);

  const handleAskAboutTheme = () => {
    submitAskQuestion(
      `What is driving ${activeTheme.name} across PayZap releases, and which promises or rules apply?`,
      true
    );
    setActiveRoute('ask-opinivra');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
      {/* Left Master List */}
      <section aria-label="Theme list" className="lg:col-span-5 flex flex-col gap-gutter-md">
        {filteredThemes.length === 0 ? (
          <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl text-center">
            <p className="font-body text-body-md text-on-surface-variant">
              No themes match &ldquo;{searchQuery}&rdquo;.
            </p>
          </div>
        ) : (
          filteredThemes.map((theme) => {
            const isSelected = theme.id === activeTheme.id;
            const isUp = theme.deltaPercent > 0;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedThemeId(theme.id)}
                className={`text-left rounded-md p-gutter-xl border transition-colors duration-state-change ease-state-change flex flex-col gap-gutter-sm ${
                  isSelected
                    ? 'bg-surface-container-high border-primary-container'
                    : 'bg-surface-container-low border-outline-variant hover:bg-surface-container-high'
                }`}
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span
                    className={`px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${getSeverityBadge(
                      theme.severity
                    )}`}
                  >
                    {theme.severity}
                  </span>
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      isUp ? 'text-error' : 'text-success'
                    }`}
                  >
                    {isUp ? `+${theme.deltaPercent}%` : `${theme.deltaPercent}%`} {theme.deltaPeriod}
                  </span>
                </div>

                <h2 className="font-title text-title-lg text-on-surface">{theme.name}</h2>

                <div className="flex items-center justify-between text-label-md text-on-surface-variant pt-1">
                  <span>Handles: {theme.affectedHandles.join(', ')}</span>
                  <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                    {theme.mentions} mentions
                  </span>
                </div>
              </button>
            );
          })
        )}
      </section>

      {/* Right Theme Detail */}
      <section aria-label="Selected theme details" className="lg:col-span-7 flex flex-col gap-gutter-xl">
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className={`px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${getSeverityBadge(
                    activeTheme.severity
                  )}`}
                >
                  {activeTheme.severity}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {activeTheme.affectedHandles.join(' · ')}
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-on-surface mt-1">
                {activeTheme.name}
              </h2>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setActiveRoute('teach-opinivra')}
                className="px-gutter-md py-gutter-xs rounded border border-outline-variant bg-surface-container text-label-md text-on-surface hover:bg-surface-container-high transition-colors whitespace-nowrap"
              >
                Add Rule
              </button>
              <button
                type="button"
                onClick={handleAskAboutTheme}
                className="px-gutter-md py-gutter-xs rounded bg-primary-container text-on-primary-container text-label-md transition-opacity hover:opacity-95 whitespace-nowrap"
              >
                Ask Opinivra about this theme
              </button>
            </div>
          </div>

          <p className="font-body text-body-md text-on-surface-variant">{activeTheme.summary}</p>

          {/* 7-Week Mention Trend */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-outline-variant">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface">
                7-Week Mention Volume
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                Total: {activeTheme.mentions}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-gutter-sm items-end h-28 pt-2">
              {activeTheme.weeklySeries.map((val, idx) => {
                const pct = Math.round((val / maxBar) * 100);
                return (
                  <div key={idx} className="flex flex-col items-center gap-1 h-full justify-end">
                    <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                      {val}
                    </span>
                    <div className="w-full bg-surface-container-high rounded-t h-16 flex items-end overflow-hidden">
                      <div
                        className="w-full bg-primary-container rounded-t"
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className="font-label text-label-sm text-outline">W{idx + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Linked Memories */}
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-md text-on-surface">
              Supporting Memories ({linkedMemories.length})
            </h3>
            <button
              type="button"
              onClick={() => setActiveRoute('memory')}
              className="font-label text-label-md text-primary hover:underline"
            >
              View in Memory
            </button>
          </div>

          {linkedMemories.length === 0 ? (
            <p className="font-body text-body-sm text-on-surface-variant">
              No individual memories tagged to this theme yet.
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {linkedMemories.slice(0, 6).map((mem) => (
                <button
                  key={mem.id}
                  type="button"
                  onClick={() => {
                    setHighlightedMemoryId(mem.id);
                    setActiveRoute('memory');
                  }}
                  className="text-left p-gutter-lg rounded bg-surface-container border border-outline-variant hover:bg-surface-container-high transition-colors flex flex-col gap-gutter-xs"
                >
                  <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
                    <span>
                      {mem.badgeLabel} · {mem.source} · {mem.date}
                    </span>
                    <span className="tabular-nums text-outline">Used {mem.usedCount} times</span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface">{mem.content}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Linked Rules & Promises */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-on-surface">
              Routing Rules ({linkedRules.length})
            </h3>
            {linkedRules.length === 0 ? (
              <p className="font-body text-body-sm text-on-surface-variant">
                Default classifier active.
              </p>
            ) : (
              linkedRules.map((rule) => (
                <div key={rule.id} className="text-body-sm text-on-surface-variant">
                  <span className="font-mono text-primary">Rule #{rule.ruleNumber}:</span>{' '}
                  {rule.condition} &rarr; {rule.targetTheme}
                </div>
              ))
            )}
          </div>

          <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-on-surface">
              Tracked Promises ({linkedPromises.length})
            </h3>
            {linkedPromises.length === 0 ? (
              <p className="font-body text-body-sm text-on-surface-variant">
                No active customer promises linked.
              </p>
            ) : (
              linkedPromises.map((p) => (
                <div key={p.id} className="text-body-sm text-on-surface-variant">
                  <span className="font-mono text-warning">{p.ticketId}</span> · {p.customerName} (
                  {p.targetRelease})
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
