import { useMemo, useState } from 'react';
import { useOpinivra } from '../context/OpinivraContext';
import type { MemoryItem } from '../types/opinivra';

export function TeachOpinivraView() {
  const {
    memories,
    rules,
    themes,
    saveCorrectionRule,
    toggleRuleActive,
    setActiveRoute,
  } = useOpinivra();

  const feedbackItems = useMemo(
    () => memories.filter((m) => m.type === 'Feedback').slice(0, 12),
    [memories]
  );

  const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | undefined>(undefined);
  const [condition, setCondition] = useState('');
  const [targetTheme, setTargetTheme] = useState(themes[0]?.name ?? 'UPI payment failures');
  const [excludeTheme, setExcludeTheme] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSelectFeedback = (item: MemoryItem) => {
    setSelectedFeedbackId(item.id);
    const cleanedQuote = item.content.replace(/^"|"$/g, '');
    const snippet =
      cleanedQuote.length > 72 ? `${cleanedQuote.slice(0, 72)}...` : cleanedQuote;
    setCondition(`"${snippet}"`);
    setExcludeTheme(item.currentClassification ?? 'Slow app loading');
    const matchedTheme =
      themes.find((t) => t.id === item.themeId)?.name ??
      themes[0]?.name ??
      'UPI payment failures';
    setTargetTheme(matchedTheme);
    setSavedNotice(null);
  };

  const handleSaveCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!condition.trim()) return;
    const rule = saveCorrectionRule({
      condition,
      targetTheme,
      excludeTheme,
      sourceMemoryId: selectedFeedbackId,
    });
    setCondition('');
    setExcludeTheme('');
    setSelectedFeedbackId(undefined);
    setSavedNotice(`Opinivra will remember this — Rule #${rule.ruleNumber} added to Learned Rules.`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
      {/* Left: Recent Feedback Decisions + Correction Form */}
      <section className="lg:col-span-7 flex flex-col gap-gutter-xl">
        {/* Feedback Items with "Opinivra decision:" */}
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">
                Recent Feedback Classifications
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Click any feedback item below to prefill the correction form for Opinivra&apos;s classification pipeline.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm max-h-72 overflow-y-auto pr-1">
            {feedbackItems.map((item) => {
              const isSelected = selectedFeedbackId === item.id;
              const decision =
                item.currentClassification ??
                themes.find((t) => t.id === item.themeId)?.name ??
                'UPI payment failures';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectFeedback(item)}
                  className={`text-left p-gutter-md rounded border transition-colors ${
                    isSelected
                      ? 'bg-surface-container-high border-primary-container'
                      : 'bg-surface-container border-outline-variant hover:bg-surface-container-high'
                  }`}
                >
                  <div className="flex items-center justify-between gap-gutter-sm text-label-sm text-on-surface-variant mb-1">
                    <span>
                      {item.source} · {item.date}
                    </span>
                    <span className="font-mono text-primary">
                      Opinivra decision: {decision}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface line-clamp-2">
                    {item.content}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Correction Form */}
        <form
          onSubmit={handleSaveCorrection}
          className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <div>
            <h2 className="font-title text-title-lg text-on-surface">
              Teach Opinivra
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-1">
              Update Opinivra&apos;s classification pipeline with a PM routing correction. Opinivra will remember this across future feedback and queries.
            </p>
          </div>

          {savedNotice && (
            <div className="px-gutter-lg py-gutter-md rounded-md bg-success-container text-on-success-container flex items-center justify-between gap-gutter-md">
              <span className="font-body text-body-sm">{savedNotice}</span>
              <button
                type="button"
                onClick={() => setActiveRoute('memory')}
                className="font-label text-label-md underline whitespace-nowrap shrink-0"
              >
                View in Memory
              </button>
            </div>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface-variant">
              When feedback describes or mentions
            </span>
            <input
              type="text"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="e.g. 'Processing...' hangs during checkout"
              className="px-3 py-2 rounded bg-surface-container border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary-container"
              required
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">
                Route to Theme
              </span>
              <select
                value={targetTheme}
                onChange={(e) => setTargetTheme(e.target.value)}
                className="px-3 py-2 rounded bg-surface-container border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary-container"
              >
                {themes.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">
                Rather than (previous decision)
              </span>
              <input
                type="text"
                value={excludeTheme}
                onChange={(e) => setExcludeTheme(e.target.value)}
                placeholder="e.g. Slow app loading"
                className="px-3 py-2 rounded bg-surface-container border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary-container"
              />
            </label>
          </div>

          <div className="flex items-center justify-between gap-gutter-md">
            <span className="font-label text-label-sm text-outline">
              Opinivra will remember this rule for incoming signals.
            </span>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded bg-primary-container text-on-primary-container text-label-md whitespace-nowrap shrink-0"
            >
              Save Correction
            </button>
          </div>
        </form>
      </section>

      {/* Right: Learned Rules */}
      <section className="lg:col-span-5 flex flex-col gap-gutter-md">
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-on-surface">
              Learned Rules ({rules.length})
            </h2>
            <span className="font-label text-label-sm text-outline">
              {rules.filter((r) => r.active).length} active
            </span>
          </div>

          <div className="flex flex-col divide-y divide-outline-variant">
            {rules.map((rule) => (
              <div key={rule.id} className="py-gutter-md flex flex-col gap-2">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-primary">
                    Rule #{rule.ruleNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleRuleActive(rule.id)}
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm transition-colors ${
                      rule.active
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-surface-container-highest text-on-surface-variant'
                    }`}
                  >
                    {rule.active ? 'Active' : 'Paused'}
                  </button>
                </div>

                <p className="font-body text-body-sm text-on-surface">
                  Route <span className="text-primary">{rule.condition}</span> to{' '}
                  <strong>{rule.targetTheme}</strong>
                  {rule.excludeTheme ? ` rather than ${rule.excludeTheme}` : ''}.
                </p>

                <div className="flex items-center justify-between text-label-sm text-outline">
                  <span>
                    {rule.author} · {rule.createdAt}
                  </span>
                  <span className="tabular-nums">Applied {rule.appliedCount} times</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
