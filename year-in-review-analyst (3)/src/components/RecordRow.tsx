import { Eye, EyeOff, Lock, Trash2, Unlock } from 'lucide-react';
import type { YearRecord } from '../types';

interface RecordRowProps {
  record: YearRecord;
  onToggleField: (id: string, field: 'sensitive' | 'excluded') => void;
  onDelete: (id: string) => void;
}

export function RecordRow({ record: r, onToggleField, onDelete }: RecordRowProps) {
  return (
    <div
      className={`p-5 transition-colors flex flex-col lg:flex-row lg:items-start justify-between gap-4 ${
        r.excluded
          ? 'opacity-50 bg-slate-50/70 dark:bg-slate-900/40'
          : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/30'
      }`}
    >
      <div className="space-y-1.5 min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="font-medium text-indigo-700 dark:text-indigo-400">{r.id}</span>
          <span aria-hidden="true">·</span>
          <span>{r.date}</span>
          <span aria-hidden="true">·</span>
          <span className="font-sans">{r.category}</span>
          <span aria-hidden="true">·</span>
          <span className="font-sans">{r.source}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              r.tone === 'challenging'
                ? 'font-sans text-amber-700 dark:text-amber-400'
                : r.tone === 'positive'
                  ? 'font-sans text-emerald-700 dark:text-emerald-400'
                  : 'font-sans'
            }
          >
            {r.tone}
          </span>
          {typeof r.energy === 'number' && (
            <>
              <span aria-hidden="true">·</span>
              <span>energy {r.energy}/5</span>
            </>
          )}
          {r.metrics && (
            <>
              <span aria-hidden="true">·</span>
              <span>{r.metrics}</span>
            </>
          )}
        </div>

        <h3
          className={`text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug ${
            r.excluded ? 'line-through' : ''
          }`}
        >
          {r.title}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          {r.summary}
        </p>
      </div>

      <div className="flex items-center gap-1 shrink-0 pt-0.5">
        <button
          type="button"
          onClick={() => onToggleField(r.id, 'sensitive')}
          aria-label={r.sensitive ? 'Unmark sensitive' : 'Mark sensitive'}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
            r.sensitive
              ? 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {r.sensitive ? (
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          {r.sensitive ? 'Sensitive' : 'Public'}
        </button>
        <button
          type="button"
          onClick={() => onToggleField(r.id, 'excluded')}
          aria-label={r.excluded ? 'Include in analysis' : 'Exclude from analysis'}
          className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={r.excluded ? 'Include record' : 'Exclude record'}
        >
          {r.excluded ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={() => onDelete(r.id)}
          aria-label={`Delete record ${r.id}`}
          className="p-2 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
