import { useState } from 'react';
import { ArrowRight, FileDown, Plus } from 'lucide-react';
import type { PlanCommitment, PlanStatus, ReflectionWorkspace } from '../types';
import { getNextYearLabel } from '../utils/formatting';
import { validateCommitmentTitle } from '../utils/validation';
import { exportBriefingAndPlanPdf } from '../utils/pdfExport';
import { CommitmentForm, type NewCommitmentDraft, PLAN_BUCKETS, PLAN_QUARTERS } from './CommitmentForm';
import { CommitmentItem } from './CommitmentItem';

interface NextYearPlanProps {
  workspace: ReflectionWorkspace;
  onUpdateWorkspace: (updater: (prev: ReflectionWorkspace) => ReflectionWorkspace) => void;
  onOpenCitations: (ids: string[]) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  onNotify: (msg: string, isError?: boolean) => void;
}

const STATUS_CYCLE: PlanStatus[] = ['Planned', 'In Progress', 'Done'];

export function NextYearPlan({
  workspace,
  onUpdateWorkspace,
  onOpenCitations,
  onAnalyze,
  isAnalyzing,
  onNotify,
}: NextYearPlanProps) {
  const [viewMode, setViewMode] = useState<'bucket' | 'quarter'>('bucket');
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newItem, setNewItem] = useState<NewCommitmentDraft>({
    bucket: 'Start',
    quarter: 'Q1',
    title: '',
    rationale: '',
    checkInMetric: '',
    domain: workspace.mode === 'team' ? 'Reliability' : 'Work',
  });

  const nextYearNum = getNextYearLabel(workspace.yearLabel);
  const groups = viewMode === 'bucket' ? PLAN_BUCKETS : PLAN_QUARTERS;
  const doneCount = workspace.plan.filter((p) => p.status === 'Done').length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateCommitmentTitle(newItem.title);
    if (error) {
      onNotify(error, true);
      return;
    }
    const created: PlanCommitment = {
      id: `plan-${Date.now()}`,
      bucket: newItem.bucket,
      quarter: newItem.quarter,
      title: newItem.title.trim(),
      rationale: newItem.rationale.trim() || 'Added manually during planning.',
      checkInMetric: newItem.checkInMetric.trim() || 'Review at quarterly check-in',
      domain: newItem.domain.trim() || 'General',
      status: 'Planned',
      linkedCitations: [],
    };
    onUpdateWorkspace((prev) => ({
      ...prev,
      plan: [...prev.plan, created],
      updatedAt: new Date().toISOString(),
    }));
    setNewItem({ ...newItem, title: '', rationale: '', checkInMetric: '' });
    setShowAdd(false);
    onNotify(`Added commitment to ${created.bucket} · ${created.quarter}.`);
  };

  const updateCommitment = (id: string, patch: Partial<PlanCommitment>) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      plan: prev.plan.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      updatedAt: new Date().toISOString(),
    }));
  };

  const cycleStatus = (item: PlanCommitment) => {
    const nextIdx = (STATUS_CYCLE.indexOf(item.status) + 1) % STATUS_CYCLE.length;
    updateCommitment(item.id, { status: STATUS_CYCLE[nextIdx] });
  };

  const deleteCommitment = (id: string) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      plan: prev.plan.filter((item) => item.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {nextYearNum} Plan · {workspace.plan.length} commitments · {doneCount} completed
          </p>
          <h1 className="font-serif-display text-3xl font-medium text-slate-900 dark:text-slate-50">
            Editable Next-Year Commitments
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Every commitment carries its rationale and source evidence forward so next year’s plan stays anchored in what actually happened this year.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-md bg-slate-200/70 dark:bg-slate-800/70">
            <button
              type="button"
              onClick={() => setViewMode('bucket')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                viewMode === 'bucket'
                  ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Start / Keep / Stop
            </button>
            <button
              type="button"
              onClick={() => setViewMode('quarter')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                viewMode === 'quarter'
                  ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              By Quarter
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              const filename = exportBriefingAndPlanPdf(workspace);
              onNotify(`Downloaded printable PDF: ${filename}.`);
            }}
            disabled={!workspace.analysis && workspace.plan.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11192C] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
            Export PDF
          </button>

          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Commitment
          </button>
        </div>
      </div>

      {showAdd && (
        <CommitmentForm
          nextYearNum={nextYearNum}
          draft={newItem}
          onChange={setNewItem}
          onSubmit={handleAdd}
          onCancel={() => setShowAdd(false)}
        />
      )}

      {workspace.plan.length === 0 ? (
        <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] px-8 py-14 text-center max-w-2xl mx-auto space-y-4">
          <h2 className="font-serif-display text-2xl font-medium text-slate-900 dark:text-slate-100">
            No {nextYearNum} commitments yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Run an analysis on your records to generate evidence-linked Start / Keep / Stop recommendations automatically, or add your own commitments above.
          </p>
          <button
            type="button"
            onClick={onAnalyze}
            disabled={isAnalyzing || workspace.records.filter((r) => !r.excluded).length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white disabled:opacity-50"
          >
            Generate From Year Analysis <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 ${
            viewMode === 'bucket' ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          } gap-6 items-start`}
        >
          {groups.map((group) => {
            const items = workspace.plan.filter((item) =>
              viewMode === 'bucket' ? item.bucket === group : item.quarter === group
            );

            return (
              <section
                key={group}
                className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] overflow-hidden"
              >
                <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
                  <h2 className="font-serif-display text-xl font-medium text-slate-900 dark:text-slate-100">
                    {group}
                  </h2>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {items.length}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.length === 0 ? (
                    <p className="px-5 py-6 text-xs text-slate-400 dark:text-slate-500">
                      Nothing assigned to {group} yet.
                    </p>
                  ) : (
                    items.map((item) => (
                      <CommitmentItem
                        key={item.id}
                        item={item}
                        viewMode={viewMode}
                        isEditing={editingId === item.id}
                        onStartEdit={() => setEditingId(item.id)}
                        onDoneEdit={() => setEditingId(null)}
                        onUpdate={(patch) => updateCommitment(item.id, patch)}
                        onCycleStatus={() => cycleStatus(item)}
                        onDelete={() => deleteCommitment(item.id)}
                        onOpenCitations={onOpenCitations}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
