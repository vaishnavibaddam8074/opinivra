import { useOpinivra } from '../context/OpinivraContext';

export function DashboardView() {
  const {
    themes,
    promises,
    rules,
    memories,
    memoryTotals,
    openPromisesCount,
    setActiveRoute,
    setSelectedThemeId,
  } = useOpinivra();

  const activePromises = promises.filter((p) => p.status !== 'Fixed');
  const activeRulesCount = rules.filter((r) => r.active).length;

  const releaseTimeline = [
    { version: 'v2.1', label: 'Nov 22', volume: 418, note: '+140% HDFC/ICICI 15s checkout hang' },
    { version: 'v2.2', label: 'Dec 02', volume: 326, note: '-19% premature retry clicks' },
    { version: 'v2.3', label: 'Dec 12', volume: 196, note: '-28% duplicate-debit tickets' },
    { version: 'v2.4', label: 'Dec 16', volume: 147, note: 'Beta: SBI PIN-timeout recovery' },
  ];
  const maxVolume = Math.max(...releaseTimeline.map((r) => r.volume));

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* KPI Strip */}
      <section aria-label="Workspace overview metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
        <button
          type="button"
          onClick={() => setActiveRoute('memory')}
          className="text-left bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1 hover:bg-surface-container-high transition-colors"
        >
          <span className="font-label text-label-sm text-on-surface-variant">Stored Memories</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {memoryTotals.total.toLocaleString()}
          </span>
          <span className="font-body text-body-sm text-primary">Browse all signals</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveRoute('promises')}
          className="text-left bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1 hover:bg-surface-container-high transition-colors"
        >
          <span className="font-label text-label-sm text-warning">Open Promises</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {openPromisesCount}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Targeted for v2.4 &amp; v2.5
          </span>
        </button>

        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-sm text-success">v2.3 Ticket Impact</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            -28%
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Duplicate-debit tickets
          </span>
        </div>

        <button
          type="button"
          onClick={() => setActiveRoute('teach-opinivra')}
          className="text-left bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1 hover:bg-surface-container-high transition-colors"
        >
          <span className="font-label text-label-sm text-on-surface-variant">Learned Rules</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {activeRulesCount}
          </span>
          <span className="font-body text-body-sm text-primary">Manage corrections</span>
        </button>
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        {/* Left: Release Signal Impact & Top Themes */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-xl">
          {/* Release Velocity Panel */}
          <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-title text-title-lg text-on-surface">
                  Release Signal Velocity
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Weekly UPI issue mentions across PayZap v2.1 – v2.4 (v2.5 planned)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoute('ask-opinivra')}
                className="px-gutter-md py-gutter-xs rounded bg-primary-container text-on-primary-container text-label-md whitespace-nowrap shrink-0"
              >
                Ask Opinivra
              </button>
            </div>

            <div className="grid grid-cols-4 gap-gutter-md items-end h-44 pt-gutter-md border-b border-outline-variant pb-gutter-md">
              {releaseTimeline.map((point) => {
                const heightPct = Math.round((point.volume / maxVolume) * 100);
                const isSpike = point.version === 'v2.1';
                const isImproved = point.version === 'v2.3';
                return (
                  <div
                    key={point.version}
                    className="flex flex-col items-center gap-2 h-full justify-end"
                  >
                    <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                      {point.volume}
                    </span>
                    <div className="w-full max-w-[56px] bg-surface-container-high rounded-t flex items-end h-24 overflow-hidden">
                      <div
                        className={`w-full rounded-t transition-all duration-surface-enter ${
                          isSpike
                            ? 'bg-error'
                            : isImproved
                            ? 'bg-success'
                            : 'bg-primary-container'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <div className="text-center">
                      <div className="font-title text-title-md text-on-surface">
                        {point.version}
                      </div>
                      <div className="font-label text-label-sm text-outline">{point.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              {releaseTimeline.map((item) => (
                <div key={item.version} className="flex items-start gap-gutter-sm text-body-sm">
                  <span className="font-mono text-mono-sm text-primary shrink-0">
                    {item.version}
                  </span>
                  <span className="text-on-surface-variant">{item.note}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Clustered Themes Table */}
          <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">Top Clustered Themes</h2>
              <button
                type="button"
                onClick={() => setActiveRoute('themes')}
                className="font-label text-label-md text-primary hover:underline"
              >
                View all themes
              </button>
            </div>

            <div className="divide-y divide-outline-variant">
              {themes.map((theme) => {
                const isPositiveDelta = theme.deltaPercent > 0;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setSelectedThemeId(theme.id);
                      setActiveRoute('themes');
                    }}
                    className="w-full py-gutter-md flex items-center justify-between gap-gutter-md text-left hover:bg-surface-container-high px-gutter-sm -mx-gutter-sm rounded transition-colors"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-title text-title-md text-on-surface truncate">
                        {theme.name}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-variant truncate">
                        {theme.affectedHandles.join(', ')} · {theme.severity}
                      </span>
                    </div>
                    <div className="flex items-center gap-gutter-lg shrink-0">
                      <span
                        className={`font-mono text-mono-sm tabular-nums ${
                          isPositiveDelta ? 'text-error' : 'text-success'
                        }`}
                      >
                        {isPositiveDelta ? `+${theme.deltaPercent}%` : `${theme.deltaPercent}%`}
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface tabular-nums w-12 text-right">
                        {theme.mentions}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Upcoming Promises & Recent Memories */}
        <section className="lg:col-span-5 flex flex-col gap-gutter-xl">
          <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">
                Upcoming Commitments
              </h2>
              <button
                type="button"
                onClick={() => setActiveRoute('promises')}
                className="font-label text-label-md text-primary hover:underline"
              >
                All promises ({openPromisesCount})
              </button>
            </div>

            <div className="flex flex-col divide-y divide-outline-variant">
              {activePromises.slice(0, 4).map((promise) => (
                <div key={promise.id} className="py-gutter-md flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      {promise.ticketId} · {promise.customerName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                        promise.status === 'Overdue'
                          ? 'bg-error-container text-on-error-container'
                          : promise.status === 'Pending'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {promise.status}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface">{promise.commitment}</p>
                  <span className="font-label text-label-sm text-outline">
                    Target: {promise.targetRelease} · Due {promise.dueDate}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">Latest Memory Entries</h2>
              <button
                type="button"
                onClick={() => setActiveRoute('memory')}
                className="font-label text-label-md text-primary hover:underline"
              >
                Open Memory
              </button>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {memories.slice(0, 3).map((mem) => (
                <div
                  key={mem.id}
                  className="p-gutter-md rounded bg-surface-container border border-outline-variant flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
                    <span>
                      {mem.badgeLabel} · {mem.source}
                    </span>
                    <span className="tabular-nums text-outline">{mem.date}</span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface line-clamp-2">
                    {mem.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
