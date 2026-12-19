import { useState } from 'react';
import { Loader2, Send, Trash2 } from 'lucide-react';
import type { QAMessage, ReflectionWorkspace } from '../types';
import type { AskPayload, AskResponse } from '../hooks/useReviewApi';
import { formatShortTime } from '../utils/formatting';
import { CitationLinks } from './CitationLinks';

interface ChatPanelProps {
  workspace: ReflectionWorkspace;
  onUpdateWorkspace: (updater: (prev: ReflectionWorkspace) => ReflectionWorkspace) => void;
  onOpenCitations: (ids: string[]) => void;
  onAskAnalyst: (payload: AskPayload) => Promise<AskResponse>;
  isAsking: boolean;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function ChatPanel({
  workspace,
  onUpdateWorkspace,
  onOpenCitations,
  onAskAnalyst,
  isAsking,
  onNotify,
}: ChatPanelProps) {
  const [question, setQuestion] = useState('');

  const starterPrompts =
    workspace.mode === 'team'
      ? [
          'What slowed us down the most across Q1–Q4, and was it technical or organizational?',
          'Did our February safety sprint actually improve reliability by year-end?',
          'Where did customer/sales pressure conflict with our architecture roadmap?',
          'Which voices or perspectives are missing from these team records?',
        ]
      : [
          'Compare my January priorities with what actually got my energy during the year.',
          'What warning signs appeared right before my lowest-energy entries?',
          'Where did saying yes quietly cost me something I cared about?',
          'What changed between Q2 and Q4 that made habits stick?',
        ];

  const includedCount = workspace.records.filter((r) => !r.excluded).length;

  const askQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) return;
    if (includedCount === 0) {
      onNotify('Include at least one record before asking questions.', true);
      return;
    }

    const userMsg: QAMessage = {
      id: `q-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const historySnapshot = workspace.qaHistory.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    onUpdateWorkspace((prev) => ({
      ...prev,
      qaHistory: [...prev.qaHistory, userMsg],
      updatedAt: new Date().toISOString(),
    }));
    setQuestion('');

    try {
      const data = await onAskAnalyst({
        question: trimmed,
        records: workspace.records,
        history: historySnapshot,
        analysisThesis: workspace.analysis?.thesis || '',
        mode: workspace.mode,
      });

      const reply: QAMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        citations: data.citations || [],
        evidenceGap: data.evidenceGap || '',
        followUpSuggestions: data.followUpSuggestions || [],
        timestamp: new Date().toISOString(),
      };

      onUpdateWorkspace((prev) => ({
        ...prev,
        qaHistory: [...prev.qaHistory, reply],
        updatedAt: new Date().toISOString(),
      }));
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Q&A request failed.', true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Grounded Q&A · {includedCount} included records
          </p>
          <h1 className="font-serif-display text-3xl font-medium text-slate-900 dark:text-slate-50">
            Interrogate Your Year
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Ask specific questions to test assumptions, spot repeating cycles, or uncover gaps in what you wrote down.
          </p>
        </div>

        {workspace.qaHistory.length > 0 && (
          <button
            type="button"
            onClick={() =>
              onUpdateWorkspace((prev) => ({
                ...prev,
                qaHistory: [],
                updatedAt: new Date().toISOString(),
              }))
            }
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Clear thread
          </button>
        )}
      </div>

      {workspace.qaHistory.length === 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {starterPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => askQuestion(prompt)}
              disabled={isAsking}
              className="text-left p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11192C] hover:border-indigo-400 dark:hover:border-indigo-500 text-sm text-slate-700 dark:text-slate-200 transition-colors leading-relaxed"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {workspace.qaHistory.length > 0 && (
        <div className="space-y-6" aria-busy={isAsking}>
          {workspace.qaHistory.map((msg) => (
            <div
              key={msg.id}
              className={
                msg.role === 'user'
                  ? 'ml-auto max-w-2xl border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-100/80 dark:bg-slate-800/60 px-5 py-3.5'
                  : 'border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-6 space-y-4'
              }
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {msg.role === 'user' ? 'Your Question' : 'Analyst Response'}
                </span>
                <span className="font-mono tabular-nums">{formatShortTime(msg.timestamp)}</span>
              </div>

              <div className="text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line">
                {msg.content}
              </div>

              {msg.role === 'assistant' && msg.citations && msg.citations.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <CitationLinks
                    ids={msg.citations}
                    label="Sources:"
                    onOpenCitations={onOpenCitations}
                  />
                </div>
              )}

              {msg.role === 'assistant' && msg.evidenceGap && (
                <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 rounded-md px-3.5 py-2.5">
                  <span className="font-semibold">Evidence gap:</span> {msg.evidenceGap}
                </p>
              )}

              {msg.role === 'assistant' &&
                msg.followUpSuggestions &&
                msg.followUpSuggestions.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {msg.followUpSuggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={isAsking}
                        onClick={() => askQuestion(s)}
                        className="text-xs text-indigo-700 dark:text-indigo-400 hover:underline text-left disabled:opacity-50"
                      >
                        Follow up: {s}
                      </button>
                    ))}
                  </div>
                )}
            </div>
          ))}

          {isAsking && (
            <div
              role="status"
              className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-6 flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300"
            >
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              Checking the records for a grounded answer…
            </div>
          )}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          askQuestion(question);
        }}
        className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
      >
        <textarea
          rows={2}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              askQuestion(question);
            }
          }}
          aria-label="Ask a question about your year"
          placeholder="Ask about patterns, timing, tradeoffs, or missing evidence…"
          className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none resize-none"
        />
        <button
          type="submit"
          disabled={isAsking || !question.trim()}
          aria-busy={isAsking}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          Ask Analyst
        </button>
      </form>
    </div>
  );
}
