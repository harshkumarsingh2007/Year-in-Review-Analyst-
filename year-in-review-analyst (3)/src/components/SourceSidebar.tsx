import { useMemo, useRef, useState } from 'react';
import { Download, FileText, Loader2, Plus, Search, Upload } from 'lucide-react';
import type { ReflectionWorkspace, YearRecord } from '../types';
import type { ExtractPayload } from '../hooks/useReviewApi';
import { parseUploadedFile } from '../utils/fileParser';
import { exportWorkspaceJson } from '../utils/exportUtils';
import { computeWorkspaceStats } from '../utils/stats';
import { getCategoriesForMode, getNextRecordId, getRecordQuarter } from '../utils/formatting';
import { type RecordDraft, validatePasteText, validateRecordDraft } from '../utils/validation';
import { EvidenceCharts } from './EvidenceCharts';
import { AddRecordForm, SmartPastePanel } from './RecordComposer';
import { RecordRow } from './RecordRow';

interface SourceSidebarProps {
  workspace: ReflectionWorkspace;
  onUpdateWorkspace: (updater: (prev: ReflectionWorkspace) => ReflectionWorkspace) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  onExtractRecords: (payload: ExtractPayload) => Promise<YearRecord[]>;
  isExtracting: boolean;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function SourceSidebar({
  workspace,
  onUpdateWorkspace,
  onAnalyze,
  isAnalyzing,
  onExtractRecords,
  isExtracting,
  onNotify,
}: SourceSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [quarterFilter, setQuarterFilter] = useState<string>('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showPastePanel, setShowPastePanel] = useState(false);
  const [rawPaste, setRawPaste] = useState('');
  const [draft, setDraft] = useState<RecordDraft>({
    date: `${workspace.yearLabel}-06-15`,
    title: '',
    category: workspace.mode === 'team' ? 'Launches' : 'Work',
    source: workspace.mode === 'team' ? 'Retro Notes' : 'Journal',
    tone: 'positive',
    energy: '4',
    metrics: '',
    summary: '',
    sensitive: false,
  });

  const categories = getCategoriesForMode(workspace.mode);
  const stats = useMemo(() => computeWorkspaceStats(workspace.records), [workspace.records]);
  const nextId = useMemo(() => getNextRecordId(workspace.records), [workspace.records]);

  const availableCategories = useMemo(
    () => ['All', ...Array.from(new Set(workspace.records.map((r) => r.category))).sort()],
    [workspace.records]
  );

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workspace.records
      .filter((r) => {
        if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
        if (quarterFilter !== 'All' && getRecordQuarter(r.date) !== quarterFilter) return false;
        if (!q) return true;
        return (
          r.title.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          r.source.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [workspace.records, categoryFilter, quarterFilter, search]);

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateRecordDraft(draft);
    if (error) return onNotify(error, true);
    const newRecord: YearRecord = {
      id: nextId,
      date: draft.date || `${workspace.yearLabel}-06-01`,
      title: draft.title.trim(),
      category: draft.category,
      summary: draft.summary.trim(),
      source: draft.source.trim() || 'Manual Note',
      tone: draft.tone,
      energy: draft.energy ? Number(draft.energy) : undefined,
      metrics: draft.metrics.trim() || undefined,
      sensitive: draft.sensitive,
      excluded: false,
    };
    onUpdateWorkspace((prev) => ({
      ...prev,
      isSample: false,
      records: [...prev.records, newRecord],
      updatedAt: new Date().toISOString(),
    }));
    setDraft({ ...draft, title: '', metrics: '', summary: '', sensitive: false });
    setShowAddForm(false);
    onNotify(`Added record ${newRecord.id}.`);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = parseUploadedFile(file.name, await file.text(), workspace.records.length, workspace.yearLabel);
      if (!parsed.length) return onNotify('No entries could be parsed from that file.', true);
      onUpdateWorkspace((prev) => ({
        ...prev,
        isSample: false,
        records: [...prev.records, ...parsed],
        updatedAt: new Date().toISOString(),
      }));
      onNotify(`Imported ${parsed.length} ${parsed.length === 1 ? 'record' : 'records'} from ${file.name}.`);
    } catch {
      onNotify('Could not parse that file. Try CSV, JSON, TXT, or Markdown.', true);
    } finally {
      e.target.value = '';
    }
  };

  const handleSmartExtract = async () => {
    const error = validatePasteText(rawPaste);
    if (error) return onNotify(error, true);
    try {
      const extracted = await onExtractRecords({
        rawText: rawPaste,
        yearLabel: workspace.yearLabel,
        mode: workspace.mode,
        existingCount: workspace.records.length,
      });
      if (!extracted.length) return onNotify('No dated events were found in that text.', true);
      onUpdateWorkspace((prev) => ({
        ...prev,
        isSample: false,
        records: [...prev.records, ...extracted],
        updatedAt: new Date().toISOString(),
      }));
      setRawPaste('');
      setShowPastePanel(false);
      onNotify(`Extracted ${extracted.length} ${extracted.length === 1 ? 'record' : 'records'}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Extraction failed.', true);
    }
  };

  const toggleField = (id: string, field: 'sensitive' | 'excluded') =>
    onUpdateWorkspace((prev) => ({
      ...prev,
      records: prev.records.map((r) => (r.id === id ? { ...r, [field]: !r[field] } : r)),
      updatedAt: new Date().toISOString(),
    }));

  const deleteRecord = (id: string) =>
    onUpdateWorkspace((prev) => ({
      ...prev,
      records: prev.records.filter((r) => r.id !== id),
      updatedAt: new Date().toISOString(),
    }));

  const summaryItems = [
    { label: 'Included Records', value: stats.includedCount, suffix: `/ ${stats.totalCount}` },
    { label: 'Active Quarters', value: stats.activeQuarters, suffix: 'of 4' },
    { label: 'Average Energy', value: stats.avgEnergy !== null ? `${stats.avgEnergy}` : '—', suffix: stats.avgEnergy !== null ? '/ 5' : '' },
    { label: 'Flagged Sensitive', value: stats.sensitiveCount, suffix: 'withheld' },
  ];

  return (
    <div className="space-y-10">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {workspace.yearLabel} · {workspace.mode === 'team' ? 'Team Workspace' : 'Personal Workspace'}
            {workspace.isSample ? ' · Sample dataset loaded' : ''}
          </p>
          <h1 className="font-serif-display text-3xl lg:text-[2.6rem] font-medium tracking-tight leading-[1.12] text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            Turn a year of notes into an honest record
          </h1>
          <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
            Curate entries from journals, project docs, retros, or exported spreadsheets. Flag sensitive notes to keep them out of shareable stories, then run an evidence-backed analysis where every claim links directly back to its source.
          </p>
        </div>

        <div className="lg:col-span-5 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-5 space-y-3">
          <label htmlFor="focus-prompt" className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
            Reflection Focus
          </label>
          <textarea
            id="focus-prompt"
            rows={2}
            value={workspace.focusPrompt}
            onChange={(e) => onUpdateWorkspace((prev) => ({ ...prev, focusPrompt: e.target.value, updatedAt: new Date().toISOString() }))}
            placeholder="What question should this review pay closest attention to?"
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
          <div className="flex items-center justify-between gap-4 pt-1">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {stats.includedCount} included · {stats.sensitiveCount} sensitive
            </span>
            <button type="button" onClick={onAnalyze} disabled={isAnalyzing || stats.includedCount === 0} aria-busy={isAnalyzing} className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0">
              {isAnalyzing && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              {isAnalyzing ? 'Analyzing…' : workspace.analysis ? 'Re-run Analysis' : 'Analyze Year'}
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        {summaryItems.map((m) => (
          <div key={m.label} className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">{m.label}</p>
            <p className="font-serif-display text-2xl font-medium text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
              {m.value}
              {m.suffix && <span className="text-sm font-sans font-normal text-slate-400 dark:text-slate-500 ml-1.5">{m.suffix}</span>}
            </p>
          </div>
        ))}
      </section>

      {stats.includedCount > 0 && (
        <section>
          <EvidenceCharts monthly={stats.monthly} categories={stats.categories} missingMonths={stats.missingMonths} compact />
        </section>
      )}

      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="font-serif-display text-2xl font-medium text-slate-900 dark:text-slate-100">Source Records</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Showing {filteredRecords.length} of {workspace.records.length} entries · Excluded items are skipped during analysis
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input ref={fileInputRef} type="file" accept=".csv,.json,.txt,.md" className="hidden" onChange={handleFileUpload} />
            <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11192C] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" /> Import File
            </button>
            <button type="button" onClick={() => onNotify(`Exported ${workspace.records.length} ${workspace.records.length === 1 ? 'record' : 'records'} to ${exportWorkspaceJson(workspace)}.`)} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11192C] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0">
              <Download className="w-3.5 h-3.5" aria-hidden="true" /> Export JSON
            </button>
            <button type="button" onClick={() => { setShowPastePanel((v) => !v); setShowAddForm(false); }} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#11192C] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0">
              <FileText className="w-3.5 h-3.5" aria-hidden="true" /> Extract Notes
            </button>
            <button type="button" onClick={() => { setShowAddForm((v) => !v); setShowPastePanel(false); }} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0">
              <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add Entry
            </button>
          </div>
        </div>

        {showPastePanel && <SmartPastePanel rawPaste={rawPaste} onChangePaste={setRawPaste} onExtract={handleSmartExtract} onClose={() => setShowPastePanel(false)} isExtracting={isExtracting} />}
        {showAddForm && <AddRecordForm nextId={nextId} draft={draft} categories={categories} onChange={setDraft} onSubmit={handleAddRecord} onCancel={() => setShowAddForm(false)} />}

        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search titles, notes, or record IDs…" className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-md bg-slate-200/70 dark:bg-slate-800/70">
              {['All', 'Q1', 'Q2', 'Q3', 'Q4'].map((q) => (
                <button key={q} type="button" onClick={() => setQuarterFilter(q)} className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${quarterFilter === q ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`}>{q}</button>
              ))}
            </div>
            <select aria-label="Filter by category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11192C] text-slate-700 dark:text-slate-200">
              {availableCategories.map((c) => (<option key={c} value={c}>{c === 'All' ? 'All categories' : c}</option>))}
            </select>
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] py-14 px-6 text-center space-y-3">
            <p className="font-serif-display text-xl text-slate-900 dark:text-slate-100">{workspace.records.length === 0 ? 'No records added yet' : 'No matching records'}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {workspace.records.length === 0 ? 'Import a CSV, JSON, or Markdown file, paste raw notes to extract dated entries, or add your first entry manually.' : 'Try clearing your search query or adjusting the quarter and category filters.'}
            </p>
          </div>
        ) : (
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
            {filteredRecords.map((r) => (<RecordRow key={r.id} record={r} onToggleField={toggleField} onDelete={deleteRecord} />))}
          </div>
        )}
      </section>
    </div>
  );
}
