import { useEffect } from 'react';
import { X, Lock } from 'lucide-react';
import type { YearRecord } from '../types';

interface EvidenceDrawerProps {
  recordIds: string[];
  records: YearRecord[];
  onClose: () => void;
}

export function EvidenceDrawer({ recordIds, records, onClose }: EvidenceDrawerProps) {
  useEffect(() => {
    if (recordIds.length === 0) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [recordIds, onClose]);

  if (recordIds.length === 0) return null;

  const matched = recordIds
    .map((id) => records.find((r) => r.id === id))
    .filter((r): r is YearRecord => Boolean(r));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Source record evidence"
    >
      <div
        className="fixed inset-0 bg-slate-950/35 dark:bg-slate-950/60 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside className="relative z-10 w-full max-w-lg h-full bg-white dark:bg-[#11192C] border-l border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Source Evidence · {matched.length} {matched.length === 1 ? 'record' : 'records'}
            </p>
            <h2 className="font-serif-display text-xl font-medium text-slate-900 dark:text-slate-100 mt-0.5">
              Cited Records
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close evidence panel"
            className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {matched.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              The referenced record could not be found in this workspace.
            </p>
          ) : (
            matched.map((r) => (
              <article
                key={r.id}
                className="pb-6 border-b border-slate-200 dark:border-slate-800 last:border-b-0 space-y-2.5"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-medium text-indigo-700 dark:text-indigo-400">{r.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{r.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{r.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{r.source}</span>
                  {r.sensitive && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                        <Lock className="w-3 h-3" aria-hidden="true" />
                        Sensitive
                      </span>
                    </>
                  )}
                </div>

                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {r.title}
                </h3>

                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {r.summary}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>Tone: {r.tone}</span>
                  {typeof r.energy === 'number' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Energy: {r.energy}/5</span>
                    </>
                  )}
                  {r.metrics && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{r.metrics}</span>
                    </>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
