import { useMemo } from 'react';
import type { ReflectionWorkspace } from '../types';
import { applyRedactions, getCustomTermList, getPrivacySummary } from '../utils/privacy';

export function usePrivacySync(workspace: ReflectionWorkspace) {
  const privacySummary = useMemo(
    () => getPrivacySummary(workspace.records, workspace.privacy),
    [workspace.records, workspace.privacy]
  );

  const customTermList = useMemo(
    () => getCustomTermList(workspace.privacy.customTerms),
    [workspace.privacy.customTerms]
  );

  const sourceHeadline =
    workspace.story.headline ||
    workspace.analysis?.storyDraft.headline ||
    `${workspace.yearLabel}: Notes on What Actually Moved`;
  const sourceSubtitle = workspace.story.subtitle || workspace.analysis?.storyDraft.subtitle || '';
  const sourceBody = workspace.story.body || workspace.analysis?.storyDraft.body || '';
  const sourceClosing =
    workspace.story.closingNote || workspace.analysis?.storyDraft.closingNote || '';

  const redactedHeadline = useMemo(
    () => applyRedactions(sourceHeadline, workspace.privacy),
    [sourceHeadline, workspace.privacy]
  );
  const redactedSubtitle = useMemo(
    () => applyRedactions(sourceSubtitle, workspace.privacy),
    [sourceSubtitle, workspace.privacy]
  );
  const redactedBody = useMemo(
    () => applyRedactions(sourceBody, workspace.privacy),
    [sourceBody, workspace.privacy]
  );
  const redactedClosing = useMemo(
    () => applyRedactions(sourceClosing, workspace.privacy),
    [sourceClosing, workspace.privacy]
  );

  const totalRedactions =
    redactedHeadline.replacements +
    redactedSubtitle.replacements +
    redactedBody.replacements +
    redactedClosing.replacements;

  return {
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
  };
}
