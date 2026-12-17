import { useMemo, useState } from 'react';
import { useOpinivra } from '../context/OpinivraContext';

const SUGGESTED_PROMPTS = [
  'What caused the +140% spike in UPI failure mentions?',
  'Which customer promises are currently Overdue or Pending for PayZap v2.4?',
  'Summarize how PM Rule #13 classifies checkout hangs.',
  'How did PayZap v2.3 impact duplicate-debit complaints?',
];

export function AskOpinivraView() {
  const {
    askMessages,
    memoryOn,
    setMemoryOn,
    submitAskQuestion,
    clearAskMessages,
    setHighlightedMemoryId,
    setActiveRoute,
  } = useOpinivra();

  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    submitAskQuestion(prompt, memoryOn);
    setPrompt('');
  };

  // Memories Recalled panel reflects the current Memory ON/OFF toggle and latest grounded reply
  const recalledMemories = useMemo(() => {
    if (!memoryOn) return [];
    for (let i = askMessages.length - 1; i >= 0; i -= 1) {
      const msg = askMessages[i];
      if (msg.role === 'opinivra' && msg.memoryOn && msg.recalledMemories?.length) {
        return msg.recalledMemories;
      }
    }
    return [];
  }, [askMessages, memoryOn]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
      {/* Left/Main: Conversation Thread with Memory ON/OFF Toggle */}
      <section className="lg:col-span-8 bg-surface-container-low border border-outline-variant rounded-md flex flex-col min-h-[560px]">
        {/* Top Bar with Memory ON/OFF Toggle */}
        <div className="px-gutter-xl py-gutter-md border-b border-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
              auto_awesome
            </span>
            <span className="font-title text-title-md text-on-surface">
              {memoryOn ? 'Opinivra Synthesis' : 'Opinivra Response (Unanchored)'}
            </span>
          </div>

          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              role="switch"
              aria-checked={memoryOn}
              aria-label="Toggle Opinivra Memory"
              onClick={() => setMemoryOn(!memoryOn)}
              className={`inline-flex items-center gap-gutter-sm px-gutter-md py-1.5 rounded-full border transition-colors duration-state-change ease-state-change ${
                memoryOn
                  ? 'bg-primary-container border-primary-container text-on-primary-container'
                  : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  memoryOn ? 'bg-success' : 'bg-outline'
                }`}
              />
              <span className="font-label text-label-md">
                Memory: {memoryOn ? 'ON' : 'OFF'}
              </span>
            </button>

            {askMessages.length > 0 && (
              <button
                type="button"
                onClick={clearAskMessages}
                className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Suggested Prompt Pills */}
        <div className="px-gutter-xl py-gutter-md border-b border-outline-variant bg-surface-container flex flex-wrap items-center gap-gutter-sm">
          {SUGGESTED_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => submitAskQuestion(q, memoryOn)}
              className="text-left px-gutter-md py-gutter-xs rounded-full bg-surface-container-low border border-outline-variant hover:bg-surface-container-high font-label text-label-sm text-on-surface-variant hover:text-on-surface transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 p-gutter-xl flex flex-col gap-gutter-lg overflow-y-auto max-h-[440px]">
          {askMessages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-gutter-sm py-section">
              <span className="material-symbols-outlined text-[32px] text-primary" aria-hidden="true">
                auto_awesome
              </span>
              <p className="font-title text-title-md text-on-surface">
                Ask Opinivra across PayZap&apos;s customer feedback memory
              </p>
              <p className="font-body text-body-sm text-on-surface-variant max-w-md">
                Toggle Memory ON for grounded synthesis with recalled memories, or OFF for an unanchored response.
              </p>
            </div>
          ) : (
            askMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-1.5 ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                {msg.role === 'opinivra' && msg.label && (
                  <span
                    className={`font-label text-label-sm ${
                      msg.memoryOn ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {msg.label}
                  </span>
                )}
                <div
                  className={`max-w-2xl rounded-md p-gutter-lg border ${
                    msg.role === 'user'
                      ? 'bg-primary-container border-primary-container text-on-primary-container'
                      : 'bg-surface-container border-outline-variant text-on-surface'
                  }`}
                >
                  <p className="font-body text-body-md whitespace-pre-line">{msg.content}</p>
                </div>
                <span className="font-label text-label-sm text-outline">{msg.timestamp}</span>
              </div>
            ))
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-gutter-lg border-t border-outline-variant flex items-center gap-gutter-md"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask a question across PayZap's customer feedback memory..."
            className="flex-1 px-gutter-lg py-gutter-sm rounded bg-surface-container border border-outline-variant font-body text-body-sm text-on-surface placeholder-outline focus:outline-none focus:border-primary-container"
          />
          <button
            type="submit"
            disabled={!prompt.trim()}
            className="px-gutter-xl py-gutter-sm rounded bg-primary-container text-on-primary-container text-label-md disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            Ask Opinivra
          </button>
        </form>
      </section>

      {/* Right: Memories Recalled Panel */}
      <aside
        aria-label="Memories Recalled"
        className="lg:col-span-4 bg-surface-container-low border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
          <h2 className="font-title text-title-md text-on-surface">Memories Recalled</h2>
          <span className="font-mono text-mono-sm text-outline tabular-nums">
            {recalledMemories.length}
          </span>
        </div>

        {!memoryOn ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-section gap-gutter-sm">
            <span className="material-symbols-outlined text-[28px] text-outline" aria-hidden="true">
              psychology_alt
            </span>
            <p className="font-title text-title-md text-on-surface-variant">
              No memories recalled
            </p>
            <p className="font-body text-body-sm text-outline">
              Memory is currently OFF. Turn Memory ON to anchor Opinivra Synthesis in PayZap feedback, releases, promises, and PM rules.
            </p>
          </div>
        ) : recalledMemories.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-section gap-gutter-sm">
            <p className="font-body text-body-sm text-on-surface-variant">
              Ask a question with Memory ON to inspect recalled PayZap signals here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            {recalledMemories.map((mem) => (
              <button
                key={mem.id}
                type="button"
                onClick={() => {
                  setHighlightedMemoryId(mem.id);
                  setActiveRoute('memory');
                }}
                className="text-left p-gutter-md rounded bg-surface-container border border-outline-variant hover:bg-surface-container-high transition-colors flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-mono text-label-sm text-primary">
                    {mem.id} · {mem.badgeLabel}
                  </span>
                  <span className="font-label text-label-sm text-outline truncate">
                    {mem.source}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface line-clamp-3">
                  {mem.content}
                </p>
              </button>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
