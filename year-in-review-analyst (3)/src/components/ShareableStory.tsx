import { useState } from 'react';
import type { ReflectionWorkspace } from '../types';
import { usePrivacySync } from '../hooks/usePrivacySync';
import type { StoryPayload, StoryResponse } from '../hooks/useReviewApi';
import { buildMarkdownReport } from '../utils/exportUtils';
import { STORY_AUDIENCES, StoryControls } from './StoryControls';
import { WrappedCard } from './WrappedCard';

interface ShareableStoryProps {
  workspace: ReflectionWorkspace;
  onUpdateWorkspace: (updater: (prev: ReflectionWorkspace) => ReflectionWorkspace) => void;
  onGenerateStory: (payload: StoryPayload) => Promise<StoryResponse>;
  isGenerating: boolean;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function ShareableStory({
  workspace,
  onUpdateWorkspace,
  onGenerateStory,
  isGenerating,
  onNotify,
}: ShareableStoryProps) {
  const [editMode, setEditMode] = useState<'preview' | 'edit' | 'wrapped'>('preview');
  const [copied, setCopied] = useState(false);

  const {
    privacySummary,
    customTermList,
    sourceHeadline,
    sourceSubtitle,
    sourceBody,
    sourceClosing,
    redactedHeadline,
    redactedSubtitle,
    redactedBody,
    redactedClosing,
    totalRedactions,
  } = usePrivacySync(workspace);

  const handleRegenerate = async () => {
    try {
      const data = await onGenerateStory({
        records: workspace.records,
        analysisThesis: workspace.analysis?.thesis || '',
        audience: workspace.story.audience,
        tone: workspace.story.tone,
        yearLabel: workspace.yearLabel,
        subjectName: workspace.name,
        excludeSensitive: workspace.privacy.excludeSensitiveRecords,
        redactionTerms: customTermList,
        planHighlights: workspace.plan.slice(0, 5).map((p) => `${p.bucket}: ${p.title}`),
      });
      onUpdateWorkspace((prev) => ({
        ...prev,
        story: {
          ...prev.story,
          headline: data.headline,
          subtitle: data.subtitle,
          body: data.body,
          closingNote: data.closingNote,
          generatedAt: data.generatedAt,
        },
        updatedAt: new Date().toISOString(),
      }));
      onNotify(`Drafted ${workspace.story.tone} story for ${workspace.story.audience} audience.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Story generation failed.', true);
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownReport(workspace, true));
      setCopied(true);
      onNotify('Copied privacy-safe story as Markdown.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Clipboard access denied. Use Download .md instead.', true);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <StoryControls
        workspace={workspace}
        withheldForStory={privacySummary.withheldForStory}
        shareableCount={privacySummary.shareableCount}
        totalRedactions={totalRedactions}
        hasSourceBody={Boolean(sourceBody)}
        isGenerating={isGenerating}
        copied={copied}
        onUpdateWorkspace={onUpdateWorkspace}
        onRegenerate={handleRegenerate}
        onCopyMarkdown={handleCopyMarkdown}
        onNotify={onNotify}
      />

      <section className="lg:col-span-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {editMode === 'preview'
              ? 'Privacy-safe live preview'
              : editMode === 'wrapped'
                ? 'Downloadable Year-in-Review Wrapped card'
                : 'Direct editor (unredacted draft)'}
          </div>
          <div className="flex items-center gap-1 p-1 rounded-md bg-slate-200/70 dark:bg-slate-800/70" role="tablist" aria-label="Story view mode">
            <button
              type="button"
              role="tab"
              aria-selected={editMode === 'preview'}
              onClick={() => setEditMode('preview')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                editMode === 'preview'
                  ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Preview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={editMode === 'edit'}
              onClick={() => setEditMode('edit')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                editMode === 'edit'
                  ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Edit Draft
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={editMode === 'wrapped'}
              onClick={() => setEditMode('wrapped')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                editMode === 'wrapped'
                  ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Wrapped Card
            </button>
          </div>
        </div>

        {editMode === 'wrapped' ? (
          <WrappedCard workspace={workspace} onNotify={onNotify} />
        ) : (
        <article className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] px-8 py-10 lg:px-12 lg:py-12 min-h-[460px]">
          {!sourceBody && editMode === 'preview' ? (
            <div className="py-16 text-center space-y-4 max-w-md mx-auto">
              <h2 className="font-serif-display text-2xl font-medium text-slate-900 dark:text-slate-100">
                No shareable draft yet
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Choose your audience and voice on the left, confirm your privacy rules, and generate a cohesive Year-in-Review story ready to publish or share.
              </p>
            </div>
          ) : editMode === 'preview' ? (
            <div className="space-y-6 max-w-[65ch] mx-auto">
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {workspace.yearLabel} · {STORY_AUDIENCES.find((a) => a.value === workspace.story.audience)?.label} · {workspace.story.tone} voice
              </p>

              <h1 className="font-serif-display text-3xl lg:text-4xl font-medium leading-[1.15] text-slate-900 dark:text-slate-50 [text-wrap:balance]">
                {redactedHeadline.text}
              </h1>

              {redactedSubtitle.text && (
                <p className="font-serif-display italic text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                  {redactedSubtitle.text}
                </p>
              )}

              <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-5">
                {redactedBody.text
                  .split(/\n{2,}/)
                  .filter(Boolean)
                  .map((para, idx) => (
                    <p
                      key={idx}
                      className={`text-[15.5px] leading-[1.78] text-slate-700 dark:text-slate-300 ${
                        idx === 0 ? 'drop-cap text-slate-800 dark:text-slate-200' : ''
                      }`}
                    >
                      {para.trim()}
                    </p>
                  ))}
              </div>

              {redactedClosing.text && (
                <p className="pt-6 border-t border-slate-200 dark:border-slate-800 font-serif-display italic text-[15.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {redactedClosing.text}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Headline</label>
                <input
                  type="text"
                  value={sourceHeadline}
                  onChange={(e) =>
                    onUpdateWorkspace((prev) => ({ ...prev, story: { ...prev.story, headline: e.target.value } }))
                  }
                  className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 font-serif-display text-xl text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Subtitle</label>
                <input
                  type="text"
                  value={sourceSubtitle}
                  onChange={(e) =>
                    onUpdateWorkspace((prev) => ({ ...prev, story: { ...prev.story, subtitle: e.target.value } }))
                  }
                  className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-800 dark:text-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Story Body</label>
                <textarea
                  rows={12}
                  value={sourceBody}
                  onChange={(e) =>
                    onUpdateWorkspace((prev) => ({ ...prev, story: { ...prev.story, body: e.target.value } }))
                  }
                  placeholder="Write or refine your year-in-review narrative here. Switch back to Preview to verify redactions."
                  className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3.5 py-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Closing Note</label>
                <textarea
                  rows={2}
                  value={sourceClosing}
                  onChange={(e) =>
                    onUpdateWorkspace((prev) => ({ ...prev, story: { ...prev.story, closingNote: e.target.value } }))
                  }
                  className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>
          )}
        </article>
        )}
      </section>
    </div>
  );
}
