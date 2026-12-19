interface CitationLinksProps {
  ids: string[];
  label?: string;
  compact?: boolean;
  onOpenCitations: (ids: string[]) => void;
}

export function CitationLinks({
  ids,
  label = 'Evidence:',
  compact = false,
  onOpenCitations,
}: CitationLinksProps) {
  if (!ids.length) return null;

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-mono ${
        compact ? 'text-[11px] pt-1' : 'text-xs'
      }`}
    >
      <span className="text-slate-400 dark:text-slate-500 font-sans">{label}</span>
      {ids.map((id, idx) => (
        <span key={id} className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenCitations([id])}
            className="text-indigo-700 dark:text-indigo-400 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 rounded-sm"
          >
            {id}
          </button>
          {!compact && idx < ids.length - 1 && (
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              ·
            </span>
          )}
        </span>
      ))}
      {!compact && ids.length > 1 && (
        <button
          type="button"
          onClick={() => onOpenCitations(ids)}
          className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 underline underline-offset-2 font-sans ml-1"
        >
          Inspect all
        </button>
      )}
    </div>
  );
}
