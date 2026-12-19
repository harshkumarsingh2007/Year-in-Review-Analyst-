import { CheckCircle2, Circle, Clock, Trash2 } from 'lucide-react';
import type { PlanBucket, PlanCommitment, PlanQuarter, PlanStatus } from '../types';
import { CitationLinks } from './CitationLinks';
import { PLAN_BUCKETS, PLAN_QUARTERS } from './CommitmentForm';

interface CommitmentItemProps {
  item: PlanCommitment;
  viewMode: 'bucket' | 'quarter';
  isEditing: boolean;
  onStartEdit: () => void;
  onDoneEdit: () => void;
  onUpdate: (patch: Partial<PlanCommitment>) => void;
  onCycleStatus: () => void;
  onDelete: () => void;
  onOpenCitations: (ids: string[]) => void;
}

function StatusIcon({ status }: { status: PlanStatus }) {
  if (status === 'Done') {
    return <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />;
  }
  if (status === 'In Progress') {
    return <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />;
  }
  return <Circle className="w-4 h-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />;
}

export function CommitmentItem({
  item,
  viewMode,
  isEditing,
  onStartEdit,
  onDoneEdit,
  onUpdate,
  onCycleStatus,
  onDelete,
  onOpenCitations,
}: CommitmentItemProps) {
  if (isEditing) {
    return (
      <div className="p-5 space-y-3 bg-slate-50/70 dark:bg-[#0B1120]/60">
        <input
          type="text"
          value={item.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          aria-label="Commitment title"
          className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11192C] px-3 py-1.5 text-sm font-medium text-slate-900 dark:text-slate-100"
        />
        <textarea
          rows={2}
          value={item.rationale}
          onChange={(e) => onUpdate({ rationale: e.target.value })}
          aria-label="Commitment rationale"
          className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11192C] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300"
        />
        <input
          type="text"
          value={item.checkInMetric}
          onChange={(e) => onUpdate({ checkInMetric: e.target.value })}
          aria-label="Check-in metric"
          placeholder="Check-in metric"
          className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11192C] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={item.bucket}
            onChange={(e) => onUpdate({ bucket: e.target.value as PlanBucket })}
            aria-label="Commitment type"
            className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11192C] px-2 py-1.5 text-xs"
          >
            {PLAN_BUCKETS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          <select
            value={item.quarter}
            onChange={(e) => onUpdate({ quarter: e.target.value as PlanQuarter })}
            aria-label="Commitment quarter"
            className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11192C] px-2 py-1.5 text-xs"
          >
            {PLAN_QUARTERS.map((q) => (
              <option key={q} value={q}>{q}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onDoneEdit}
            className="px-3 py-1 text-xs font-medium rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={onCycleStatus}
          title={`Status: ${item.status} (click to advance)`}
          aria-label={`Advance status from ${item.status} for ${item.title}`}
          className="mt-0.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-full"
        >
          <StatusIcon status={item.status} />
        </button>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {viewMode === 'bucket' ? item.quarter : item.bucket} · {item.domain} · {item.status}
          </div>
          <h3
            className={`text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100 ${
              item.status === 'Done' ? 'line-through opacity-60' : ''
            }`}
          >
            {item.title}
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {item.rationale}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-0.5">
            <span className="font-medium">Check-in:</span> {item.checkInMetric}
          </p>
          <CitationLinks
            ids={item.linkedCitations}
            label="From:"
            compact
            onOpenCitations={onOpenCitations}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-1 text-xs">
        <button
          type="button"
          onClick={onStartEdit}
          className="text-slate-500 hover:text-indigo-700 dark:hover:text-indigo-400 font-medium"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete commitment ${item.title}`}
          className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
