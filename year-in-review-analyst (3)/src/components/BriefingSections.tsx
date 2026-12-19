import { MessageSquareWarning } from 'lucide-react';
import type { ReviewAnalysis } from '../types';
import { CitationLinks } from './CitationLinks';
import {
  type ActiveChallenge,
  ChallengeComposer,
  RevisionHistory,
} from './InsightItemControls';

interface BriefingSectionsProps {
  analysis: ReviewAnalysis;
  challengeTarget: ActiveChallenge | null;
  challengeInput: string;
  isSubmittingChallenge: boolean;
  showOriginalMap: Record<string, boolean>;
  onOpenCitations: (ids: string[]) => void;
  onStartChallenge: (target: ActiveChallenge) => void;
  onChangeChallengeInput: (value: string) => void;
  onCancelChallenge: () => void;
  onSubmitChallenge: (target: ActiveChallenge) => void;
  onToggleOriginal: (itemId: string) => void;
}

export function BriefingSections({
  analysis,
  challengeTarget,
  challengeInput,
  isSubmittingChallenge,
  showOriginalMap,
  onOpenCitations,
  onStartChallenge,
  onChangeChallengeInput,
  onCancelChallenge,
  onSubmitChallenge,
  onToggleOriginal,
}: BriefingSectionsProps) {
  const isTarget = (t: ActiveChallenge) =>
    challengeTarget?.claimType === t.claimType && challengeTarget?.id === t.id;

  return (
    <>
      <section className="space-y-5">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-baseline justify-between gap-4">
          <h2 className="font-serif-display text-2xl font-medium text-slate-900 dark:text-slate-100">
            Recurring Themes
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click any citation ID to inspect the underlying entry
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {analysis.themes.map((theme, idx) => {
            const target: ActiveChallenge = {
              claimType: 'theme',
              id: theme.id,
              title: theme.title,
              statement: theme.summary,
              citations: theme.citations,
            };
            return (
              <div
                key={theme.id}
                className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">
                      {String(idx + 1).padStart(2, '0')} · {theme.confidence} evidence
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartChallenge(target)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-700 dark:hover:text-indigo-400 transition-colors"
                    >
                      <MessageSquareWarning className="w-3.5 h-3.5" aria-hidden="true" />
                      Challenge
                    </button>
                  </div>

                  <h3 className="font-serif-display text-xl font-medium text-slate-900 dark:text-slate-100 leading-snug">
                    {theme.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {theme.summary}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                    {theme.evidenceNote}
                  </p>
                </div>

                <div>
                  <CitationLinks ids={theme.citations} onOpenCitations={onOpenCitations} />
                  <RevisionHistory
                    revisions={theme.revisions}
                    showingOriginal={Boolean(showOriginalMap[theme.id])}
                    onToggleOriginal={() => onToggleOriginal(theme.id)}
                  />
                  {isTarget(target) && (
                    <ChallengeComposer
                      value={challengeInput}
                      isSubmitting={isSubmittingChallenge}
                      onChange={onChangeChallengeInput}
                      onCancel={onCancelChallenge}
                      onSubmit={() => onSubmitChallenge(target)}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-5">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
          <h2 className="font-serif-display text-2xl font-medium text-slate-900 dark:text-slate-100">
            Turning Points & Quiet Wins
          </h2>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C]">
          {analysis.turningPoints.map((tp) => {
            const target: ActiveChallenge = {
              claimType: 'turningPoint',
              id: tp.id,
              title: tp.title,
              statement: tp.impact,
              citations: tp.citations,
            };
            return (
              <div key={tp.id} className="p-6 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {tp.date}
                  </span>
                  <button
                    type="button"
                    onClick={() => onStartChallenge(target)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-700 dark:hover:text-indigo-400 transition-colors"
                  >
                    <MessageSquareWarning className="w-3.5 h-3.5" aria-hidden="true" />
                    Challenge
                  </button>
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {tp.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                  {tp.whatChanged}
                </p>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed max-w-3xl">
                  <span className="font-medium">Why it mattered:</span> {tp.impact}
                </p>
                <div className="pt-1">
                  <CitationLinks ids={tp.citations} onOpenCitations={onOpenCitations} />
                </div>
                <RevisionHistory
                  revisions={tp.revisions}
                  showingOriginal={Boolean(showOriginalMap[tp.id])}
                  onToggleOriginal={() => onToggleOriginal(tp.id)}
                />
                {isTarget(target) && (
                  <ChallengeComposer
                    value={challengeInput}
                    isSubmitting={isSubmittingChallenge}
                    onChange={onChangeChallengeInput}
                    onCancel={onCancelChallenge}
                    onSubmit={() => onSubmitChallenge(target)}
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="font-serif-display text-2xl font-medium text-slate-900 dark:text-slate-100">
              Honest Tensions & Tradeoffs
            </h2>
          </div>

          <div className="space-y-4">
            {analysis.tensions.map((tn) => {
              const target: ActiveChallenge = {
                claimType: 'tension',
                id: tn.id,
                title: tn.title,
                statement: tn.observation,
                citations: tn.citations,
              };
              return (
                <div
                  key={tn.id}
                  className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-6 space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {tn.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onStartChallenge(target)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-700 dark:hover:text-indigo-400 shrink-0 transition-colors"
                    >
                      <MessageSquareWarning className="w-3.5 h-3.5" aria-hidden="true" />
                      Challenge
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {tn.observation}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {tn.whyItMatters}
                  </p>
                  <p className="text-xs font-medium text-amber-800 dark:text-amber-300 pt-1">
                    Worth asking next: {tn.suggestedQuestion}
                  </p>
                  <CitationLinks ids={tn.citations} onOpenCitations={onOpenCitations} />
                  <RevisionHistory
                    revisions={tn.revisions}
                    showingOriginal={Boolean(showOriginalMap[tn.id])}
                    onToggleOriginal={() => onToggleOriginal(tn.id)}
                  />
                  {isTarget(target) && (
                    <ChallengeComposer
                      value={challengeInput}
                      isSubmitting={isSubmittingChallenge}
                      onChange={onChangeChallengeInput}
                      onCancel={onCancelChallenge}
                      onSubmit={() => onSubmitChallenge(target)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="font-serif-display text-2xl font-medium text-slate-900 dark:text-slate-100">
              Blind Spots
            </h2>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-6 space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Patterns and perspectives that cannot be verified from the current record set alone:
            </p>
            <ul className="space-y-3.5">
              {analysis.blindSpots.map((spot, idx) => (
                <li
                  key={idx}
                  className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 pb-3.5 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0"
                >
                  <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mr-2 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {spot}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}
