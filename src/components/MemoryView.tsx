import { useMemo, useState } from 'react';
import { useOpinivra } from '../context/OpinivraContext';
import type { MemoryCategory, MemoryItem } from '../types/opinivra';

type FilterOption = 'All' | MemoryCategory;

const FILTER_OPTIONS: FilterOption[] = [
  'All',
  'Feedback',
  'Releases',
  'Promises',
  'Corrections',
];

function getBadgeClasses(type: MemoryCategory): string {
  switch (type) {
    case 'Feedback':
      return 'bg-primary-container text-on-primary-container';
    case 'Releases':
      return 'bg-success-container text-on-success-container';
    case 'Promises':
      return 'bg-warning-container text-on-warning-container';
    case 'Corrections':
      return 'bg-surface-container-highest text-on-surface';
  }
}

export function MemoryView() {
  const {
    memories,
    themes,
    memoryTotals,
    searchQuery,
    setSearchQuery,
    addMemory,
    incrementMemoryUsage,
    setActiveRoute,
    setSelectedThemeId,
    highlightedMemoryId,
    setHighlightedMemoryId,
    submitAskQuestion,
  } = useOpinivra();

  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newType, setNewType] = useState<MemoryCategory>('Feedback');
  const [newSource, setNewSource] = useState('Play Store');
  const [newContent, setNewContent] = useState('');
  const [newThemeId, setNewThemeId] = useState(themes[0]?.id ?? '');

  const filteredMemories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return memories.filter((item) => {
      const matchesType = activeFilter === 'All' || item.type === activeFilter;
      if (!matchesType) return false;
      if (!query) return true;
      return (
        item.content.toLowerCase().includes(query) ||
        item.source.toLowerCase().includes(query) ||
        item.badgeLabel.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query)
      );
    });
  }, [memories, activeFilter, searchQuery]);

  const activeModalMemory = useMemo(() => {
    if (selectedMemory) {
      return memories.find((m) => m.id === selectedMemory.id) ?? selectedMemory;
    }
    if (highlightedMemoryId) {
      return memories.find((m) => m.id === highlightedMemoryId) ?? null;
    }
    return null;
  }, [selectedMemory, highlightedMemoryId, memories]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    addMemory({
      type: newType,
      source: newSource,
      content: newContent,
      themeId: newThemeId || undefined,
    });
    setNewContent('');
    setShowAddModal(false);
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Stats Strip: Total Memories & Memories by Type */}
      <section aria-label="Memory statistics" className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-lg">
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-sm text-on-surface-variant">Total Memories</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {memoryTotals.total.toLocaleString()}
          </span>
        </div>
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-sm text-primary">Feedback</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {memoryTotals.Feedback.toLocaleString()}
          </span>
        </div>
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-sm text-success">Releases</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {memoryTotals.Releases.toLocaleString()}
          </span>
        </div>
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-sm text-warning">Promises</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {memoryTotals.Promises.toLocaleString()}
          </span>
        </div>
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1 col-span-2 sm:col-span-1">
          <span className="font-label text-label-sm text-on-surface-variant">Corrections</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {memoryTotals.Corrections.toLocaleString()}
          </span>
        </div>
      </section>

      {/* Filter Chips */}
      <section
        className="flex flex-wrap items-center justify-between gap-gutter-md"
        aria-label="Filter controls"
      >
        <div
          className="flex flex-wrap items-center gap-gutter-sm"
          role="group"
          aria-label="Filter memories by type"
        >
          {FILTER_OPTIONS.map((option) => {
            const isActive = activeFilter === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(option)}
                className={
                  isActive
                    ? 'px-gutter-lg py-gutter-xs rounded-full bg-primary-container text-on-primary-container transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0'
                    : 'px-gutter-lg py-gutter-xs rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0'
                }
              >
                <span className="font-label text-label-md">{option}</span>
              </button>
            );
          })}

          {searchQuery.trim() !== '' && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface text-label-md transition-colors"
            >
              <span>Filter: &ldquo;{searchQuery.trim()}&rdquo;</span>
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-surface-container-low border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-high transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            add
          </span>
          <span>Log Memory</span>
        </button>
      </section>

      {/* Browsable List of Stored Memories */}
      {filteredMemories.length === 0 ? (
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-section flex flex-col items-center justify-center text-center gap-gutter-md">
          <span className="material-symbols-outlined text-[32px] text-outline" aria-hidden="true">
            psychology
          </span>
          <div className="flex flex-col gap-1">
            <p className="font-title text-title-md text-on-surface">No matching memories found</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Try clearing your search query or switching to All memory types.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveFilter('All');
              setSearchQuery('');
            }}
            className="px-gutter-lg py-gutter-sm rounded bg-primary-container text-on-primary-container text-label-md"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <section aria-label="Stored memories" className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {filteredMemories.map((item) => (
            <article
              key={item.id}
              onClick={() => setSelectedMemory(item)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedMemory(item);
                }
              }}
              className="cursor-pointer bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md hover:bg-surface-container-high transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
            >
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span
                    className={`inline-flex items-center px-gutter-sm py-0.5 rounded-full shrink-0 ${getBadgeClasses(
                      item.type
                    )}`}
                  >
                    <span className="font-label text-label-sm">{item.badgeLabel}</span>
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant truncate">
                    {item.source} · {item.date}
                  </span>
                </div>
                <span className="font-label text-label-sm text-outline tabular-nums whitespace-nowrap shrink-0">
                  Used {item.usedCount} times
                </span>
              </header>
              <p className="font-body text-body-md text-on-surface text-pretty">
                {item.content}
              </p>
            </article>
          ))}
        </section>
      )}

      {/* Memory Detail Modal */}
      {activeModalMemory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-black/65"
          onClick={() => {
            setSelectedMemory(null);
            setHighlightedMemoryId(null);
          }}
        >
          <div
            className="w-full max-w-lg bg-surface-container border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="memory-detail-title"
          >
            <div className="flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className={`inline-flex items-center px-gutter-sm py-0.5 rounded-full ${getBadgeClasses(
                    activeModalMemory.type
                  )}`}
                >
                  <span className="font-label text-label-sm">
                    {activeModalMemory.badgeLabel}
                  </span>
                </span>
                <span
                  id="memory-detail-title"
                  className="font-mono text-mono-sm text-on-surface-variant"
                >
                  {activeModalMemory.id}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close memory details"
                onClick={() => {
                  setSelectedMemory(null);
                  setHighlightedMemoryId(null);
                }}
                className="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface-variant">
                {activeModalMemory.source} · {activeModalMemory.date} · Used{' '}
                <span className="tabular-nums text-on-surface">
                  {activeModalMemory.usedCount}
                </span>{' '}
                times
              </span>
              <p className="font-body text-body-md text-on-surface leading-relaxed bg-surface-container-low border border-outline-variant rounded p-gutter-lg">
                {activeModalMemory.content}
              </p>
            </div>

            {activeModalMemory.themeId && (
              <div className="flex items-center justify-between px-gutter-md py-gutter-sm rounded bg-surface-container-low border border-outline-variant">
                <span className="font-label text-label-md text-on-surface-variant">
                  Linked Theme:{' '}
                  <strong className="text-on-surface font-medium">
                    {themes.find((t) => t.id === activeModalMemory.themeId)?.name ??
                      activeModalMemory.themeId}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (activeModalMemory.themeId) {
                      setSelectedThemeId(activeModalMemory.themeId);
                      setActiveRoute('themes');
                      setSelectedMemory(null);
                      setHighlightedMemoryId(null);
                    }
                  }}
                  className="font-label text-label-md text-primary hover:underline"
                >
                  Inspect Theme
                </button>
              </div>
            )}

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
              <button
                type="button"
                onClick={() => incrementMemoryUsage(activeModalMemory.id)}
                className="px-gutter-lg py-gutter-sm rounded border border-outline-variant bg-surface-container-low hover:bg-surface-container-high text-label-md text-on-surface transition-colors"
              >
                Cite Memory (+1 Usage)
              </button>
              <button
                type="button"
                onClick={() => {
                  submitAskQuestion(`Analyze memory ${activeModalMemory.id}: ${activeModalMemory.content}`, true);
                  setSelectedMemory(null);
                  setHighlightedMemoryId(null);
                  setActiveRoute('ask-opinivra');
                }}
                className="px-gutter-lg py-gutter-sm rounded bg-primary-container text-on-primary-container text-label-md hover:opacity-95 transition-opacity"
              >
                Ask Opinivra
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Log New Memory Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-black/65"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-surface-container border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-memory-title"
          >
            <div className="flex items-center justify-between">
              <h2 id="add-memory-title" className="font-title text-title-lg text-on-surface">
                Log New Memory
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">Type</span>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as MemoryCategory)}
                  className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary-container"
                >
                  <option value="Feedback">Feedback</option>
                  <option value="Releases">Releases</option>
                  <option value="Promises">Promises</option>
                  <option value="Corrections">Corrections</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">Source</span>
                <input
                  type="text"
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value)}
                  placeholder="Play Store, Slack #upi-oncall..."
                  className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary-container"
                  required
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">
                Related Theme
              </span>
              <select
                value={newThemeId}
                onChange={(e) => setNewThemeId(e.target.value)}
                className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary-container"
              >
                {themes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">
                Memory Content
              </span>
              <textarea
                rows={4}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Paste customer review, release note impact, commitment, or PM routing correction..."
                className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary-container"
                required
              />
            </label>

            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-gutter-lg py-gutter-sm rounded border border-outline-variant text-label-md text-on-surface-variant hover:text-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-lg py-gutter-sm rounded bg-primary-container text-on-primary-container text-label-md"
              >
                Save to Memory
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
