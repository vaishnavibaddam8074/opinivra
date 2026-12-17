import { useMemo, useState } from 'react';
import { useOpinivra } from '../context/OpinivraContext';
import type { PromiseItem, PromiseStatus } from '../types/opinivra';

type PromiseFilter = 'All' | PromiseStatus;
const PROMISE_FILTERS: PromiseFilter[] = ['All', 'Pending', 'Fixed', 'Overdue'];

function getStatusBadge(status: PromiseStatus): string {
  switch (status) {
    case 'Pending':
      return 'bg-warning-container text-on-warning-container';
    case 'Fixed':
      return 'bg-success-container text-on-success-container';
    case 'Overdue':
      return 'bg-error-container text-on-error-container';
  }
}

function buildFollowUpDraft(promise: PromiseItem): string {
  const firstName = promise.customerName.split(' ')[0];
  if (promise.status === 'Fixed') {
    return `Hi ${firstName},\n\nFollowing up on ticket ${promise.ticketId} regarding PayZap UPI. We have shipped the fix we committed to (${promise.commitment}) in ${promise.targetRelease}.\n\nPlease update to the latest build on Play Store / App Store and let us know if everything runs smoothly on your end.\n\nBest,\nAnanya Kulkarni\nProduct Team · PayZap UPI`;
  }
  if (promise.status === 'Overdue') {
    return `Hi ${firstName},\n\nThank you for your patience on ticket ${promise.ticketId}. Our original target date (${promise.dueDate}) for "${promise.commitment}" slipped while completing bank-handle verification.\n\nThis fix is prioritized at the top of ${promise.targetRelease} and our engineering team is validating it now. I will send you an update as soon as the rollout reaches 100%.\n\nBest,\nAnanya Kulkarni\nProduct Team · PayZap UPI`;
  }
  return `Hi ${firstName},\n\nQuick update on ticket ${promise.ticketId}: our team is actively building the update we promised ("${promise.commitment}") for ${promise.targetRelease}, currently on track for ${promise.dueDate}.\n\nWe will notify you right away once it goes live.\n\nBest,\nAnanya Kulkarni\nProduct Team · PayZap UPI`;
}

export function PromisesView() {
  const { promises, themes, searchQuery, addPromise, updatePromiseStatus } = useOpinivra();

  const [statusFilter, setStatusFilter] = useState<PromiseFilter>('All');
  const [showNewModal, setShowNewModal] = useState(false);

  const [draftPromise, setDraftPromise] = useState<PromiseItem | null>(null);
  const [draftMessage, setDraftMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const [ticketId, setTicketId] = useState('#PZ-8904');
  const [customerName, setCustomerName] = useState('');
  const [accountType, setAccountType] = useState('UPI Power User');
  const [commitment, setCommitment] = useState('');
  const [targetRelease, setTargetRelease] = useState('PayZap v2.4');
  const [dueDate, setDueDate] = useState('Dec 28, 2026');
  const [themeId, setThemeId] = useState(themes[0]?.id ?? '');

  const filteredPromises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return promises.filter((p) => {
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        p.customerName.toLowerCase().includes(q) ||
        p.ticketId.toLowerCase().includes(q) ||
        p.commitment.toLowerCase().includes(q) ||
        p.targetRelease.toLowerCase().includes(q)
      );
    });
  }, [promises, statusFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      total: promises.length,
      pending: promises.filter((p) => p.status === 'Pending').length,
      fixed: promises.filter((p) => p.status === 'Fixed').length,
      overdue: promises.filter((p) => p.status === 'Overdue').length,
    }),
    [promises]
  );

  const handleOpenDraft = (item: PromiseItem) => {
    setDraftPromise(item);
    setDraftMessage(buildFollowUpDraft(item));
    setCopied(false);
  };

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(draftMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCreatePromise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !commitment.trim()) return;
    addPromise({
      ticketId: ticketId.trim() || '#PZ-8904',
      customerName: customerName.trim(),
      accountType: accountType.trim() || 'PayZap User',
      commitment: commitment.trim(),
      targetRelease: targetRelease.trim() || 'PayZap v2.4',
      status: 'Pending',
      dueDate: dueDate.trim() || 'Dec 28, 2026',
      owner: 'Ananya Kulkarni',
      themeId,
    });
    setCustomerName('');
    setCommitment('');
    setShowNewModal(false);
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Status Summary Row */}
      <section aria-label="Promise metrics" className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-lg">
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-sm text-on-surface-variant">Total Promises</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {counts.total}
          </span>
        </div>
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-sm text-warning">Pending</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {counts.pending}
          </span>
        </div>
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-sm text-success">Fixed</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {counts.fixed}
          </span>
        </div>
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-sm text-error">Overdue</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {counts.overdue}
          </span>
        </div>
      </section>

      {/* Filter Chips + Action */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div
          className="flex flex-wrap items-center gap-gutter-sm"
          role="group"
          aria-label="Filter promises by status"
        >
          {PROMISE_FILTERS.map((f) => {
            const active = statusFilter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(f)}
                className={
                  active
                    ? 'px-gutter-lg py-gutter-xs rounded-full bg-primary-container text-on-primary-container text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change'
                    : 'px-gutter-lg py-gutter-xs rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change'
                }
              >
                {f}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-xs rounded bg-primary-container text-on-primary-container text-label-md whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            add
          </span>
          <span>Log Promise</span>
        </button>
      </section>

      {/* Promises List */}
      <section className="bg-surface-container-low border border-outline-variant rounded-md overflow-hidden">
        {filteredPromises.length === 0 ? (
          <div className="p-section text-center text-on-surface-variant font-body text-body-md">
            No commitments match the current filter.
          </div>
        ) : (
          <div className="divide-y divide-outline-variant">
            {filteredPromises.map((item) => (
              <div
                key={item.id}
                className="p-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg hover:bg-surface-container-high transition-colors"
              >
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-primary">{item.ticketId}</span>
                    <span className="font-title text-title-md text-on-surface">
                      {item.customerName}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      · {item.accountType}
                    </span>
                  </div>

                  <p className="font-body text-body-md text-on-surface">{item.commitment}</p>

                  <div className="flex flex-wrap items-center gap-gutter-md font-label text-label-sm text-outline">
                    <span>Release: {item.targetRelease}</span>
                    <span>·</span>
                    <span>Due: {item.dueDate}</span>
                    <span>·</span>
                    <span>Owner: {item.owner}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
                  <span
                    className={`px-gutter-md py-1 rounded-full font-label text-label-sm whitespace-nowrap ${getStatusBadge(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>

                  <select
                    aria-label={`Update status for ${item.ticketId}`}
                    value={item.status}
                    onChange={(e) =>
                      updatePromiseStatus(item.id, e.target.value as PromiseStatus)
                    }
                    className="px-3 py-1.5 rounded bg-surface-container border border-outline-variant text-label-md text-on-surface focus:outline-none focus:border-primary-container"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Fixed">Fixed</option>
                    <option value="Overdue">Overdue</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleOpenDraft(item)}
                    className="px-gutter-md py-1.5 rounded border border-outline-variant bg-surface-container hover:bg-surface-bright text-label-md text-on-surface whitespace-nowrap transition-colors"
                  >
                    Draft Follow-up
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Draft Follow-up Modal */}
      {draftPromise && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-black/65"
          onClick={() => setDraftPromise(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-surface-container border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg"
            role="dialog"
            aria-modal="true"
            aria-labelledby="draft-followup-title"
          >
            <div className="flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-0.5">
                <h2 id="draft-followup-title" className="font-title text-title-lg text-on-surface">
                  Draft Follow-up · {draftPromise.ticketId}
                </h2>
                <span className="font-label text-label-sm text-on-surface-variant">
                  To {draftPromise.customerName} ({draftPromise.targetRelease})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDraftPromise(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <textarea
              rows={8}
              aria-label="Follow-up message draft"
              value={draftMessage}
              onChange={(e) => setDraftMessage(e.target.value)}
              className="w-full px-3 py-2.5 rounded bg-surface-container-low border border-outline-variant font-body text-body-sm text-on-surface leading-relaxed focus:outline-none focus:border-primary-container"
            />

            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setDraftPromise(null)}
                className="px-gutter-lg py-gutter-sm rounded border border-outline-variant text-label-md text-on-surface-variant hover:text-on-surface"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleCopyDraft}
                className="inline-flex items-center gap-1.5 px-gutter-lg py-gutter-sm rounded bg-primary-container text-on-primary-container text-label-md"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Promise Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-black/65"
          onClick={() => setShowNewModal(false)}
        >
          <form
            onSubmit={handleCreatePromise}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-surface-container border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-promise-title"
          >
            <div className="flex items-center justify-between">
              <h2 id="new-promise-title" className="font-title text-title-lg text-on-surface">
                Log Customer Promise
              </h2>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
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
                <span className="font-label text-label-md text-on-surface-variant">Ticket ID</span>
                <input
                  type="text"
                  value={ticketId}
                  onChange={(e) => setTicketId(e.target.value)}
                  className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-body-sm text-on-surface"
                  required
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">
                  Target Release
                </span>
                <input
                  type="text"
                  value={targetRelease}
                  onChange={(e) => setTargetRelease(e.target.value)}
                  className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-body-sm text-on-surface"
                  required
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">
                  Customer / Account
                </span>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Rohan Deshmukh"
                  className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-body-sm text-on-surface"
                  required
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">Due Date</span>
                <input
                  type="text"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-body-sm text-on-surface"
                  required
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">Linked Theme</span>
              <select
                value={themeId}
                onChange={(e) => setThemeId(e.target.value)}
                className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-body-sm text-on-surface"
              >
                {themes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">Commitment</span>
              <textarea
                rows={3}
                value={commitment}
                onChange={(e) => setCommitment(e.target.value)}
                placeholder="Describe what was committed and which UPI handle/flow it covers..."
                className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-body-sm text-on-surface"
                required
              />
            </label>

            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-gutter-lg py-gutter-sm rounded border border-outline-variant text-label-md text-on-surface-variant"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-lg py-gutter-sm rounded bg-primary-container text-on-primary-container text-label-md"
              >
                Save Promise
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
