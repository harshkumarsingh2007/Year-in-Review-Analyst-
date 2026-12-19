import { useMemo, useState } from 'react';
import { ArrowRight, FileDown, Loader2, RotateCcw } from 'lucide-react';
import type { ChallengeRevision, ReflectionWorkspace } from '../types';
import type { ChallengePayload } from '../hooks/useReviewApi';
import { computeWorkspaceStats } from '../utils/stats';
import { formatShortDate } from '../utils/formatting';
import { validateChallengeText } from '../utils/validation';
import { exportBriefingAndPlanPdf } from '../utils/pdfExport';
import { EvidenceCharts } from './EvidenceCharts';
import { BriefingSections } from './BriefingSections';
import type { ActiveChallenge } from './InsightItemControls';

interface InsightsDashboardProps {
  workspace: ReflectionWorkspace;
  onUpdateWorkspace: (updater: (prev: ReflectionWorkspace) => ReflectionWorkspace) => void;
  onOpenCitations: (ids: string[]) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  onSubmitChallenge: (payload: ChallengePayload) => Promise<ChallengeRevision>;
  isSubmittingChallenge: boolean;
  onGoToNextYear: () => void;
  onGoToStory: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function InsightsDashboard({
  workspace,
  onUpdateWorkspace,
  onOpenCitations,
  onAnalyze,
  isAnalyzing,
  onSubmitChallenge,
  isSubmittingChallenge,
  onGoToNextYear,
  onGoToStory,
  onNotify,
}: InsightsDashboardProps) {
  const stats = useMemo(() => computeWorkspaceStats(workspace.records), [workspace.records]);
  const [challengeTarget, setChallengeTarget] = useState<ActiveChallenge | null>(null);
  const [challengeInput, setChallengeInput] = useState('');
  const [showOriginalMap, setShowOriginalMap] = useState<Record<string, boolean>>({});

  const analysis = workspace.analysis;

  const handleChallengeSubmit = async (target: ActiveChallenge) => {
    const error = validateChallengeText(challengeInput);
    if (error) return onNotify(error, true);
    try {
      const data = await onSubmitChallenge({
        claimType: target.claimType,
        claimTitle: target.title,
        currentStatement: target.statement,
        currentCitations: target.citations,
        userChallenge: challengeInput.trim(),
        records: workspace.records,
      });

      onUpdateWorkspace((prev) => {
        if (!prev.analysis) return prev;
        const a = prev.analysis;
        const patchCitations = (existing: string[]) =>
          data.updatedCitations.length ? data.updatedCitations : existing;

        if (target.claimType === 'theme') {
          return {
            ...prev,
            analysis: {
              ...a,
              themes: a.themes.map((t) =>
                t.id === target.id
                  ? { ...t, summary: data.revisedStatement, citations: patchCitations(t.citations), revisions: [...(t.revisions || []), data] }
                  : t
              ),
            },
            updatedAt: new Date().toISOString(),
          };
        }
        if (target.claimType === 'turningPoint') {
          return {
            ...prev,
            analysis: {
              ...a,
              turningPoints: a.turningPoints.map((tp) =>
                tp.id === target.id
                  ? { ...tp, impact: data.revisedStatement, citations: patchCitations(tp.citations), revisions: [...(tp.revisions || []), data] }
                  : tp
              ),
            },
            updatedAt: new Date().toISOString(),
          };
        }
        return {
          ...prev,
          analysis: {
            ...a,
            tensions: a.tensions.map((tn) =>
              tn.id === target.id
                ? { ...tn, observation: data.revisedStatement, citations: patchCitations(tn.citations), revisions: [...(tn.revisions || []), data] }
                : tn
            ),
          },
          updatedAt: new Date().toISOString(),
        };
      });

      onNotify(
        data.stance === 'revised'
          ? 'Conclusion revised based on your context.'
          : data.stance === 'refined'
            ? 'Conclusion refined with added nuance.'
            : 'Original conclusion upheld by the cited records.'
      );
      setChallengeTarget(null);
      setChallengeInput('');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Challenge request failed.', true);
    }
  };

  if (isAnalyzing) {
    return (
      <div className="py-24 max-w-2xl mx-auto text-center space-y-5" aria-busy="true" role="status">
        <Loader2 className="w-7 h-7 animate-spin mx-auto text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
        <h2 className="font-serif-display text-2xl font-medium text-slate-900 dark:text-slate-100">
          Synthesizing {stats.includedCount} records from {workspace.yearLabel}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Tracing recurring themes, checking for contradictions and quiet gaps, linking every claim back to exact record IDs, and preparing a privacy-safe first draft.
        </p>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] px-8 py-16 text-center max-w-2xl mx-auto space-y-5">
        <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
          {workspace.yearLabel} · {stats.includedCount} records ready
        </p>
        <h2 className="font-serif-display text-3xl font-medium text-slate-900 dark:text-slate-100 [text-wrap:balance]">
          Ready to build your evidence-backed briefing
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg mx-auto">
          The analyst reads your included entries to surface recurring themes, real turning points, candid tensions, blind spots, and draft next-year commitments. You can challenge and revise every single conclusion afterward.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onAnalyze}
            disabled={stats.includedCount === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white disabled:opacity-50 transition-colors"
          >
            Analyze {workspace.yearLabel} Records
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <article className="border-b border-slate-200 dark:border-slate-800 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {analysis.yearLabel} · {analysis.subjectName} · {stats.includedCount} records analyzed · {formatShortDate(analysis.generatedAt)}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const filename = exportBriefingAndPlanPdf(workspace);
                onNotify(`Downloaded printable PDF: ${filename}.`);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11192C] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
              Export PDF
            </button>
            <button
              type="button"
              onClick={onAnalyze}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-700 dark:hover:text-indigo-400 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Regenerate Briefing
            </button>
          </div>
        </div>

        <h1 className="font-serif-display text-3xl lg:text-[2.95rem] font-medium tracking-tight leading-[1.1] text-slate-900 dark:text-slate-50 max-w-4xl [text-wrap:balance]">
          {analysis.headline}
        </h1>
        <p className="font-serif-display italic text-lg lg:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl mt-4">
          {analysis.thesis}
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-10 items-start">
          <div className="lg:col-span-8 space-y-5 max-w-[68ch]">
            {analysis.executiveNarrative.map((para, idx) => (
              <p key={idx} className={`text-[15.5px] leading-[1.75] text-slate-700 dark:text-slate-300 ${idx === 0 ? 'drop-cap text-slate-800 dark:text-slate-200' : ''}`}>
                {para}
              </p>
            ))}
          </div>

          <aside className="lg:col-span-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-5 space-y-4">
            <div>
              <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1.5">Evidence Coverage</h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{analysis.evidenceCoverageNote}</p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs tabular-nums">
              <div>
                <span className="block text-slate-400 dark:text-slate-500">Tone mix</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {stats.toneCounts.positive} pos · {stats.toneCounts.challenging} chg
                </span>
              </div>
              <div>
                <span className="block text-slate-400 dark:text-slate-500">Sensitive</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">{stats.sensitiveCount} withheld</span>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3 text-xs font-medium">
              <button type="button" onClick={onGoToNextYear} className="text-indigo-700 dark:text-indigo-400 hover:underline inline-flex items-center gap-1">
                Edit Next-Year Plan <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </button>
              <button type="button" onClick={onGoToStory} className="text-slate-700 dark:text-slate-300 hover:underline">
                Open Shareable Story
              </button>
            </div>
          </aside>
        </div>
      </article>

      <section>
        <EvidenceCharts monthly={stats.monthly} categories={stats.categories} missingMonths={stats.missingMonths} />
      </section>

      <BriefingSections
        analysis={analysis}
        challengeTarget={challengeTarget}
        challengeInput={challengeInput}
        isSubmittingChallenge={isSubmittingChallenge}
        showOriginalMap={showOriginalMap}
        onOpenCitations={onOpenCitations}
        onStartChallenge={(target) => {
          setChallengeTarget(target);
          setChallengeInput('');
        }}
        onChangeChallengeInput={setChallengeInput}
        onCancelChallenge={() => {
          setChallengeTarget(null);
          setChallengeInput('');
        }}
        onSubmitChallenge={handleChallengeSubmit}
        onToggleOriginal={(itemId) => setShowOriginalMap((m) => ({ ...m, [itemId]: !m[itemId] }))}
      />
    </div>
  );
}
