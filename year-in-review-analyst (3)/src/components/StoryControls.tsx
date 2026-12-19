import { Check, Copy, Download, FileDown, Loader2, Lock, RefreshCw } from 'lucide-react';
import type { ReflectionWorkspace, StoryDraft } from '../types';
import {
  buildMarkdownReport,
  exportWorkspaceJson,
  exportWorkspacePdf,
  triggerFileDownload,
} from '../utils/exportUtils';
import { slugifyWorkspaceName } from '../utils/validation';

export const STORY_AUDIENCES: Array<{ value: StoryDraft['audience']; label: string; desc: string }> = [
  { value: 'public', label: 'Public Essay', desc: 'Safe for external sharing' },
  { value: 'manager', label: 'Manager Review', desc: 'Outcomes & priorities' },
  { value: 'team', label: 'Team Retro', desc: 'Shared tradeoffs & credit' },
  { value: 'personal', label: 'Personal Archive', desc: 'Unvarnished future note' },
];

export const STORY_TONES: Array<{ value: StoryDraft['tone']; label: string }> = [
  { value: 'editorial', label: 'Editorial' },
  { value: 'candid', label: 'Candid' },
  { value: 'concise', label: 'Concise' },
  { value: 'grateful', label: 'Grateful' },
];

interface StoryControlsProps {
  workspace: ReflectionWorkspace;
  withheldForStory: number;
  shareableCount: number;
  totalRedactions: number;
  hasSourceBody: boolean;
  isGenerating: boolean;
  copied: boolean;
  onUpdateWorkspace: (updater: (prev: ReflectionWorkspace) => ReflectionWorkspace) => void;
  onRegenerate: () => void;
  onCopyMarkdown: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function StoryControls({
  workspace,
  withheldForStory,
  shareableCount,
  totalRedactions,
  hasSourceBody,
  isGenerating,
  copied,
  onUpdateWorkspace,
  onRegenerate,
  onCopyMarkdown,
  onNotify,
}: StoryControlsProps) {
  const slug = slugifyWorkspaceName(workspace.name);

  return (
    <aside className="lg:col-span-4 space-y-6">
      <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-5 space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Audience & Tone</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tailor how the reflection reads before sharing.
          </p>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">Audience</span>
          <div className="grid grid-cols-2 gap-2">
            {STORY_AUDIENCES.map((aud) => (
              <button
                key={aud.value}
                type="button"
                onClick={() =>
                  onUpdateWorkspace((prev) => ({
                    ...prev,
                    story: { ...prev.story, audience: aud.value },
                  }))
                }
                className={`text-left px-3 py-2 rounded-md border text-xs transition-colors ${
                  workspace.story.audience === aud.value
                    ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-medium'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="truncate">{aud.label}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">Voice</span>
          <div className="flex flex-wrap gap-1 p-1 rounded-md bg-slate-100 dark:bg-slate-800/70">
            {STORY_TONES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() =>
                  onUpdateWorkspace((prev) => ({
                    ...prev,
                    story: { ...prev.story, tone: t.value },
                  }))
                }
                className={`flex-1 px-2 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  workspace.story.tone === t.value
                    ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onRegenerate}
          disabled={isGenerating || shareableCount === 0}
          aria-busy={isGenerating}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white disabled:opacity-50 transition-colors"
        >
          {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
          {isGenerating ? 'Drafting story…' : hasSourceBody ? 'Rewrite With Settings' : 'Generate Shareable Story'}
        </button>
      </div>

      <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            Privacy Controls
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {withheldForStory} sensitive records withheld · {totalRedactions} inline redactions
          </p>
        </div>

        <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
          {([
            ['excludeSensitiveRecords', 'Withhold all records marked Sensitive when regenerating'],
            ['redactAmounts', 'Redact dollar figures ($150k → [amount])'],
            ['redactEmailsAndUrls', 'Redact email addresses and links'],
            ['redactInternalCodes', 'Redact internal ticket/client codes (ACME-204)'],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={workspace.privacy[key]}
                onChange={(e) =>
                  onUpdateWorkspace((prev) => ({
                    ...prev,
                    privacy: { ...prev.privacy, [key]: e.target.checked },
                  }))
                }
                className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
          <label htmlFor="custom-redact" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Custom terms to redact (comma-separated)
          </label>
          <input
            id="custom-redact"
            type="text"
            value={workspace.privacy.customTerms}
            onChange={(e) =>
              onUpdateWorkspace((prev) => ({
                ...prev,
                privacy: { ...prev.privacy, customTerms: e.target.value },
              }))
            }
            placeholder="Names, client accounts, codenames"
            className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-5 space-y-2.5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">Export Package</h2>
        <button
          type="button"
          onClick={() => {
            exportWorkspacePdf(workspace);
            onNotify('Downloaded formatted PDF report.');
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors"
        >
          <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
          Download PDF Report
        </button>
        <button
          type="button"
          onClick={onCopyMarkdown}
          disabled={!hasSourceBody}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
          {copied ? 'Copied Markdown' : 'Copy Story Markdown'}
        </button>
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => {
              triggerFileDownload(`${slug}-${workspace.yearLabel}.md`, buildMarkdownReport(workspace), 'text/markdown;charset=utf-8');
              onNotify('Downloaded full Markdown report.');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Full .md
          </button>
          <button
            type="button"
            onClick={() => {
              const filename = exportWorkspaceJson(workspace);
              onNotify(`Downloaded workspace backup: ${filename}.`);
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Backup .json
          </button>
        </div>
      </div>
    </aside>
  );
}
