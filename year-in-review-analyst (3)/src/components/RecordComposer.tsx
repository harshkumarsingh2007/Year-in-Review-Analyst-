import { Loader2 } from 'lucide-react';
import type { SentimentTone } from '../types';
import type { RecordDraft } from '../utils/validation';

interface SmartPastePanelProps {
  rawPaste: string;
  onChangePaste: (value: string) => void;
  onExtract: () => void;
  onClose: () => void;
  isExtracting: boolean;
}

export function SmartPastePanel({
  rawPaste,
  onChangePaste,
  onExtract,
  onClose,
  isExtracting,
}: SmartPastePanelProps) {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-5 space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Extract Dated Records from Raw Notes
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
        >
          Close
        </button>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Paste journal fragments, Slack recaps, performance review bullets, or postmortems. The analyst splits them into dated entries and flags potentially sensitive content for you to review.
      </p>
      <textarea
        rows={5}
        value={rawPaste}
        onChange={(e) => onChangePaste(e.target.value)}
        placeholder="Example: March 2026 — Led API v3 migration across 4 services, reduced timeout errors by 40% but slipped Q1 mobile launch by 2 weeks..."
        className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onExtract}
          disabled={isExtracting}
          aria-busy={isExtracting}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white disabled:opacity-50 transition-colors"
        >
          {isExtracting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
          {isExtracting ? 'Extracting…' : 'Parse Into Records'}
        </button>
      </div>
    </div>
  );
}

interface AddRecordFormProps {
  nextId: string;
  draft: RecordDraft;
  categories: string[];
  onChange: (draft: RecordDraft) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export function AddRecordForm({
  nextId,
  draft,
  categories,
  onChange,
  onSubmit,
  onCancel,
}: AddRecordFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-5 space-y-4"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          New Record ({nextId})
        </h3>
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
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Date</label>
          <input
            type="date"
            value={draft.date}
            onChange={(e) => onChange({ ...draft, date: e.target.value })}
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 font-mono"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Title</label>
          <input
            type="text"
            required
            value={draft.title}
            onChange={(e) => onChange({ ...draft, title: e.target.value })}
            placeholder="Brief headline of what happened"
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Category</label>
          <select
            value={draft.category}
            onChange={(e) => onChange({ ...draft, category: e.target.value })}
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Source</label>
          <input
            type="text"
            value={draft.source}
            onChange={(e) => onChange({ ...draft, source: e.target.value })}
            placeholder="Journal, Retro, Email"
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Tone</label>
          <select
            value={draft.tone}
            onChange={(e) => onChange({ ...draft, tone: e.target.value as SentimentTone })}
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="positive">Positive</option>
            <option value="mixed">Mixed</option>
            <option value="challenging">Challenging</option>
            <option value="neutral">Neutral</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Energy (1–5)</label>
          <select
            value={draft.energy}
            onChange={(e) => onChange({ ...draft, energy: e.target.value })}
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 font-mono"
          >
            <option value="">Skip</option>
            <option value="1">1 — Drained</option>
            <option value="2">2 — Low</option>
            <option value="3">3 — Steady</option>
            <option value="4">4 — Good</option>
            <option value="5">5 — Energized</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Optional Metric</label>
          <input
            type="text"
            value={draft.metrics}
            onChange={(e) => onChange({ ...draft, metrics: e.target.value })}
            placeholder="e.g. -18% tickets"
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 font-mono"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Summary Notes</label>
        <textarea
          rows={3}
          required
          value={draft.summary}
          onChange={(e) => onChange({ ...draft, summary: e.target.value })}
          placeholder="Include facts, tradeoffs, what went well, or what slipped."
          className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.sensitive}
            onChange={(e) => onChange({ ...draft, sensitive: e.target.checked })}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Mark as sensitive (withhold from privacy-safe shareable stories)
        </label>
        <button
          type="submit"
          className="px-4 py-2 text-xs font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white transition-colors"
        >
          Save Entry
        </button>
      </div>
    </form>
  );
}
