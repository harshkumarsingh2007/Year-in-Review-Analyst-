import type { ReflectionWorkspace } from '../types';
import { applyRedactions } from './privacy';
import { exportBriefingAndPlanPdf } from './pdfExport';

export function buildMarkdownReport(ws: ReflectionWorkspace, includeStoryOnly = false): string {
  const safeStoryBody = applyRedactions(ws.story.body || ws.analysis?.storyDraft.body || '', ws.privacy).text;
  const safeHeadline = applyRedactions(ws.story.headline || ws.analysis?.storyDraft.headline || `${ws.yearLabel} Year in Review`, ws.privacy).text;
  const safeSubtitle = applyRedactions(ws.story.subtitle || ws.analysis?.storyDraft.subtitle || '', ws.privacy).text;
  const safeClosing = applyRedactions(ws.story.closingNote || ws.analysis?.storyDraft.closingNote || '', ws.privacy).text;

  if (includeStoryOnly) {
    return [
      `# ${safeHeadline}`,
      safeSubtitle ? `> ${safeSubtitle}` : '',
      `*${ws.yearLabel} · Audience: ${ws.story.audience} · Tone: ${ws.story.tone}*`,
      '',
      safeStoryBody || '_No story generated yet._',
      safeClosing ? `\n---\n\n${safeClosing}` : '',
    ]
      .filter((line) => line !== undefined)
      .join('\n\n')
      .trim();
  }

  const lines: string[] = [];
  lines.push(`# ${ws.analysis?.headline || `${ws.name} — ${ws.yearLabel} Year in Review`}`);
  lines.push(`*${ws.yearLabel} · ${ws.mode === 'team' ? 'Team Review' : 'Personal Reflection'} · ${ws.records.filter((r) => !r.excluded).length} records analyzed*`);

  if (ws.analysis?.thesis) {
    lines.push('', '## Core Thesis', ws.analysis.thesis);
  }

  if (ws.analysis?.executiveNarrative.length) {
    lines.push('', '## Narrative Summary', ...ws.analysis.executiveNarrative);
  }

  if (ws.analysis?.themes.length) {
    lines.push('', '## Key Themes');
    ws.analysis.themes.forEach((t, i) => {
      lines.push(`### ${i + 1}. ${t.title} (${t.confidence} evidence · ${t.citations.join(', ')})`, t.summary);
    });
  }

  if (ws.analysis?.tensions.length) {
    lines.push('', '## Honest Tensions & Tradeoffs');
    ws.analysis.tensions.forEach((tn) => {
      lines.push(`- **${tn.title}** (${tn.citations.join(', ')}): ${tn.observation}`);
    });
  }

  if (ws.plan.length) {
    lines.push('', `## Next-Year Plan`);
    (['Start', 'Keep', 'Stop'] as const).forEach((bucket) => {
      const items = ws.plan.filter((p) => p.bucket === bucket);
      if (items.length) {
        lines.push(`### ${bucket}`);
        items.forEach((item) => {
          lines.push(`- [${item.status}] **${item.title}** (${item.quarter} · ${item.domain}) — Check-in: ${item.checkInMetric}`);
        });
      }
    });
  }

  if (safeStoryBody) {
    lines.push('', '## Privacy-Safe Shareable Story', `### ${safeHeadline}`, safeSubtitle ? `*${safeSubtitle}*` : '', safeStoryBody, safeClosing);
  }

  return lines.filter(Boolean).join('\n\n').trim();
}

export function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportWorkspaceJson(ws: ReflectionWorkspace): string {
  const slug =
    ws.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'workspace';
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `${slug}-${ws.yearLabel}-backup-${dateStamp}.json`;

  const payload = {
    format: 'year-in-review-analyst-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    recordCount: ws.records.length,
    workspace: ws,
  };

  triggerFileDownload(filename, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
  return filename;
}

export { exportBriefingAndPlanPdf } from './pdfExport';

export function exportWorkspacePdf(ws: ReflectionWorkspace): string {
  return exportBriefingAndPlanPdf(ws, {
    includeStory: true,
    filenameSuffix: 'review',
  });
}
