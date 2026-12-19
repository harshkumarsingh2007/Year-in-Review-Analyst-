import { Loader2 } from 'lucide-react';
import type { ChallengeRevision } from '../types';

export interface ActiveChallenge {
  claimType: 'theme' | 'turningPoint' | 'tension';
  id: string;
  title: string;
  statement: string;
  citations: string[];
}

interface RevisionHistoryProps {
  revisions?: ChallengeRevision[];
  showingOriginal: boolean;
  onToggleOriginal: () => void;
}

export function RevisionHistory({
  revisions,
  showingOriginal,
  onToggleOriginal,
}: RevisionHistoryProps) {
  if (!revisions || revisions.length === 0) return null;
  const latest = revisions[revisions.length - 1];

  return (
    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-indigo-700 dark:text-indigo-400 capitalize">
            {latest.stance}
          </span>{' '}
          after your challenge ({revisions.length} {revisions.length === 1 ? 'review' : 'reviews'})
        </span>
        <button
          type="button"
          onClick={onToggleOriginal}
          className="text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 underline underline-offset-2"
        >
          {showingOriginal ? 'Hide original wording' : 'Compare original wording'}
        </button>
      </div>

      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
        <span className="font-medium text-slate-800 dark:text-slate-200">Reasoning:</span> {latest.reasoning}
      </p>

      {showingOriginal && (
        <div className="p-3 rounded-md bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-1.5">
          <p className="text-slate-500 dark:text-slate-400">
            <span className="font-medium">Your challenge:</span> “{latest.userChallenge}”
          </p>
          <p className="text-slate-600 dark:text-slate-400">
            <span className="font-medium">Previous statement:</span> {latest.originalStatement}
          </p>
          {latest.whatStillHolds && (
            <p className="text-slate-600 dark:text-slate-400">
              <span className="font-medium">What still holds:</span> {latest.whatStillHolds}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

interface ChallengeComposerProps {
  value: string;
  isSubmitting: boolean;
  onChange: (value: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

export function ChallengeComposer({
  value,
  isSubmitting,
  onChange,
  onCancel,
  onSubmit,
}: ChallengeComposerProps) {
  return (
    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
      <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
        Challenge or add missing context for this conclusion
      </label>
      <textarea
        rows={2}
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Example: This overstates burnout — Q2 was intense because I chose to front-load a launch before my August trip."
        className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white disabled:opacity-50"
        >
          {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
          {isSubmitting ? 'Re-examining…' : 'Submit Challenge'}
        </button>
      </div>
    </div>
  );
}
