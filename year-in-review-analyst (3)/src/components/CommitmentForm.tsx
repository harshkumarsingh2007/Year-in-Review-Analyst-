import type { PlanBucket, PlanQuarter } from '../types';

export const PLAN_BUCKETS: PlanBucket[] = ['Start', 'Keep', 'Stop'];
export const PLAN_QUARTERS: PlanQuarter[] = ['Q1', 'Q2', 'Q3', 'Q4'];

export interface NewCommitmentDraft {
  bucket: PlanBucket;
  quarter: PlanQuarter;
  title: string;
  rationale: string;
  checkInMetric: string;
  domain: string;
}

interface CommitmentFormProps {
  nextYearNum: string;
  draft: NewCommitmentDraft;
  onChange: (draft: NewCommitmentDraft) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export function CommitmentForm({
  nextYearNum,
  draft,
  onChange,
  onSubmit,
  onCancel,
}: CommitmentFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-6 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          New {nextYearNum} Commitment
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
        >
          Cancel
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Type</label>
          <select
            value={draft.bucket}
            onChange={(e) => onChange({ ...draft, bucket: e.target.value as PlanBucket })}
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          >
            {PLAN_BUCKETS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Quarter</label>
          <select
            value={draft.quarter}
            onChange={(e) => onChange({ ...draft, quarter: e.target.value as PlanQuarter })}
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          >
            {PLAN_QUARTERS.map((q) => (
              <option key={q} value={q}>{q}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Commitment</label>
          <input
            type="text"
            required
            value={draft.title}
            onChange={(e) => onChange({ ...draft, title: e.target.value })}
            placeholder="Concrete, observable commitment"
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Rationale</label>
          <input
            type="text"
            value={draft.rationale}
            onChange={(e) => onChange({ ...draft, rationale: e.target.value })}
            placeholder="Why this matters based on last year’s pattern"
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Domain</label>
          <input
            type="text"
            value={draft.domain}
            onChange={(e) => onChange({ ...draft, domain: e.target.value })}
            placeholder="Work, Health, Culture…"
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Check-in Metric</label>
        <input
          type="text"
          value={draft.checkInMetric}
          onChange={(e) => onChange({ ...draft, checkInMetric: e.target.value })}
          placeholder="How you will tell it is actually happening"
          className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-4 py-2 text-xs font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white"
        >
          Save Commitment
        </button>
      </div>
    </form>
  );
}
