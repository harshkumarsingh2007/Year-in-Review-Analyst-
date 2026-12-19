import { jsPDF } from 'jspdf';
import type { PlanBucket, PlanCommitment, ReflectionWorkspace } from '../types';
import { formatShortDate, getNextYearLabel } from './formatting';
import { applyRedactions } from './privacy';
import { computeWorkspaceStats } from './stats';
import { slugifyWorkspaceName } from './validation';

const PLAN_BUCKETS: PlanBucket[] = ['Start', 'Keep', 'Stop'];

export interface PdfExportOptions {
  includeStory?: boolean;
  filenameSuffix?: string;
}

export interface PrintablePlanGroup {
  bucket: PlanBucket;
  items: PlanCommitment[];
}

export interface PrintableDocumentSummary {
  title: string;
  subtitleMeta: string;
  nextYearLabel: string;
  hasBriefing: boolean;
  hasPlan: boolean;
  planGroups: PrintablePlanGroup[];
  includedCount: number;
  activeQuarters: number;
  avgEnergyLabel: string;
  toneMixLabel: string;
  sensitiveCount: number;
}

export function buildPrintableDocumentSummary(ws: ReflectionWorkspace): PrintableDocumentSummary {
  const stats = computeWorkspaceStats(ws.records);
  const nextYearLabel = getNextYearLabel(ws.yearLabel);
  const modeLabel = ws.mode === 'team' ? 'Team Annual Reflection' : 'Personal Annual Reflection';
  const generatedLabel = ws.analysis?.generatedAt ? formatShortDate(ws.analysis.generatedAt) : formatShortDate(new Date().toISOString());

  const planGroups: PrintablePlanGroup[] = PLAN_BUCKETS.map((bucket) => ({
    bucket,
    items: ws.plan
      .filter((item) => item.bucket === bucket)
      .sort((a, b) => a.quarter.localeCompare(b.quarter)),
  })).filter((g) => g.items.length > 0);

  return {
    title: ws.analysis?.headline || `${ws.name} — ${ws.yearLabel} Year in Review`,
    subtitleMeta: `${ws.yearLabel} · ${ws.name} · ${modeLabel} · ${stats.includedCount} records · ${generatedLabel}`,
    nextYearLabel,
    hasBriefing: Boolean(ws.analysis),
    hasPlan: ws.plan.length > 0,
    planGroups,
    includedCount: stats.includedCount,
    activeQuarters: stats.activeQuarters,
    avgEnergyLabel: stats.avgEnergy !== null ? `${stats.avgEnergy} / 5` : '—',
    toneMixLabel: `${stats.toneCounts.positive} pos · ${stats.toneCounts.mixed} mix · ${stats.toneCounts.challenging} chg`,
    sensitiveCount: stats.sensitiveCount,
  };
}

export function exportBriefingAndPlanPdf(
  ws: ReflectionWorkspace,
  options: PdfExportOptions = {}
): string {
  const { includeStory = false, filenameSuffix = 'briefing-and-plan' } = options;
  const summary = buildPrintableDocumentSummary(ws);

  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 52;
  const footerReserve = 42;
  const contentBottom = pageHeight - margin - footerReserve;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > contentBottom) {
      doc.addPage();
      y = margin;
    }
  };

  const addText = (
    text: string,
    size: number,
    font: 'times' | 'helvetica',
    style: 'normal' | 'bold' | 'italic',
    color: [number, number, number],
    lineHeight = 1.42,
    indent = 0
  ) => {
    doc.setFont(font, style);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth - indent) as string[];
    const step = size * lineHeight;
    for (const line of lines) {
      ensureSpace(step + 2);
      doc.text(line, margin + indent, y);
      y += step;
    }
  };

  const addRule = (gapAfter = 18) => {
    ensureSpace(gapAfter + 6);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.7);
    doc.line(margin, y, pageWidth - margin, y);
    y += gapAfter;
  };

  const addSectionHeading = (title: string, accent: [number, number, number] = [55, 48, 163]) => {
    ensureSpace(34);
    addText(title, 11.5, 'helvetica', 'bold', accent, 1.3);
    y += 6;
  };

  addText(summary.subtitleMeta, 8.5, 'helvetica', 'normal', [100, 116, 139], 1.2);
  y += 10;

  const mainTitle = includeStory
    ? applyRedactions(ws.story.headline || summary.title, ws.privacy).text
    : summary.title;
  addText(mainTitle, 23, 'times', 'bold', [15, 23, 42], 1.18);
  y += 6;

  if (ws.analysis?.thesis) {
    addText(ws.analysis.thesis, 11.5, 'times', 'italic', [51, 65, 85], 1.46);
    y += 10;
  }

  addRule(14);

  const metricsLine = `Records: ${summary.includedCount} included   |   Active Quarters: ${summary.activeQuarters} of 4   |   Avg Energy: ${summary.avgEnergyLabel}   |   Tone: ${summary.toneMixLabel}   |   Sensitive Withheld: ${summary.sensitiveCount}`;
  addText(metricsLine, 8.5, 'helvetica', 'normal', [71, 85, 105], 1.4);
  y += 10;
  addRule(20);

  if (ws.analysis) {
    if (ws.analysis.executiveNarrative.length > 0) {
      addSectionHeading('Executive Briefing');
      for (const para of ws.analysis.executiveNarrative) {
        addText(para.trim(), 10.2, 'times', 'normal', [30, 41, 59], 1.52);
        y += 8;
      }
      if (ws.analysis.evidenceCoverageNote) {
        ensureSpace(32);
        y += 2;
        addText(
          `Evidence Coverage: ${ws.analysis.evidenceCoverageNote}`,
          9,
          'helvetica',
          'italic',
          [71, 85, 105],
          1.45
        );
        y += 10;
      }
      addRule(20);
    }

    if (ws.analysis.themes.length > 0) {
      addSectionHeading('Recurring Themes');
      ws.analysis.themes.forEach((t, idx) => {
        ensureSpace(58);
        const citeText = t.citations.length ? `  [${t.citations.join(', ')}]` : '';
        addText(
          `${String(idx + 1).padStart(2, '0')}. ${t.title}${citeText}`,
          11,
          'times',
          'bold',
          [15, 23, 42],
          1.34
        );
        addText(`Confidence: ${t.confidence} evidence`, 8.2, 'helvetica', 'normal', [100, 116, 139], 1.35);
        y += 2;
        addText(t.summary, 9.8, 'helvetica', 'normal', [51, 65, 85], 1.46);
        if (t.evidenceNote) {
          addText(t.evidenceNote, 8.8, 'helvetica', 'italic', [100, 116, 139], 1.4);
        }
        const latestRev = t.revisions?.[t.revisions.length - 1];
        if (latestRev) {
          addText(
            `Updated (${latestRev.stance}): ${latestRev.reasoning}`,
            8.5,
            'helvetica',
            'normal',
            [67, 56, 202],
            1.38
          );
        }
        y += 10;
      });
      addRule(20);
    }

    if (ws.analysis.turningPoints.length > 0) {
      addSectionHeading('Turning Points & Quiet Wins');
      ws.analysis.turningPoints.forEach((tp) => {
        ensureSpace(54);
        const citeText = tp.citations.length ? `  [${tp.citations.join(', ')}]` : '';
        addText(`${tp.date} — ${tp.title}${citeText}`, 10.5, 'helvetica', 'bold', [15, 23, 42], 1.35);
        y += 2;
        addText(tp.whatChanged, 9.6, 'helvetica', 'normal', [51, 65, 85], 1.44);
        addText(`Why it mattered: ${tp.impact}`, 9.4, 'helvetica', 'normal', [30, 41, 59], 1.44);
        y += 10;
      });
      addRule(20);
    }

    if (ws.analysis.tensions.length > 0 || ws.analysis.blindSpots.length > 0) {
      addSectionHeading('Honest Tensions, Tradeoffs & Blind Spots', [180, 83, 9]);
      ws.analysis.tensions.forEach((tn) => {
        ensureSpace(54);
        const citeText = tn.citations.length ? `  [${tn.citations.join(', ')}]` : '';
        addText(`${tn.title}${citeText}`, 10.5, 'helvetica', 'bold', [15, 23, 42], 1.35);
        y += 2;
        addText(tn.observation, 9.6, 'helvetica', 'normal', [51, 65, 85], 1.44);
        if (tn.whyItMatters) {
          addText(tn.whyItMatters, 9, 'helvetica', 'normal', [71, 85, 105], 1.42);
        }
        if (tn.suggestedQuestion) {
          addText(`Worth asking next: ${tn.suggestedQuestion}`, 9, 'helvetica', 'italic', [146, 64, 14], 1.4);
        }
        y += 10;
      });

      if (ws.analysis.blindSpots.length > 0) {
        ensureSpace(40);
        addText('Blind Spots', 10, 'helvetica', 'bold', [71, 85, 105], 1.35);
        y += 3;
        ws.analysis.blindSpots.forEach((spot, idx) => {
          addText(`${String(idx + 1).padStart(2, '0')}. ${spot}`, 9.3, 'helvetica', 'normal', [51, 65, 85], 1.44, 8);
          y += 4;
        });
      }
      y += 6;
    }
  }

  if (summary.hasPlan) {
    if (summary.hasBriefing) {
      doc.addPage();
      y = margin;
    }
    addSectionHeading(`${summary.nextYearLabel} Action Plan (Start / Keep / Stop)`);
    addText(
      `${ws.plan.length} commitments · ${ws.plan.filter((p) => p.status === 'Done').length} completed`,
      8.8,
      'helvetica',
      'normal',
      [100, 116, 139],
      1.3
    );
    y += 10;

    summary.planGroups.forEach((group) => {
      ensureSpace(46);
      addText(group.bucket, 13, 'times', 'bold', [15, 23, 42], 1.3);
      y += 2;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(margin, y, pageWidth - margin, y);
      y += 12;

      group.items.forEach((item) => {
        ensureSpace(58);
        const citeText = item.linkedCitations.length ? `  [${item.linkedCitations.join(', ')}]` : '';
        addText(
          `${item.title}${citeText}`,
          10.5,
          'helvetica',
          'bold',
          [15, 23, 42],
          1.34
        );
        addText(
          `${item.quarter} · ${item.domain} · Status: ${item.status}`,
          8.3,
          'helvetica',
          'normal',
          [100, 116, 139],
          1.32
        );
        y += 2;
        addText(item.rationale, 9.5, 'helvetica', 'normal', [51, 65, 85], 1.42);
        addText(`Check-in metric: ${item.checkInMetric}`, 9, 'helvetica', 'italic', [71, 85, 105], 1.4);
        y += 11;
      });
      y += 6;
    });
  }

  if (includeStory) {
    const safeStory = applyRedactions(ws.story.body || ws.analysis?.storyDraft.body || '', ws.privacy).text;
    if (safeStory) {
      addRule(18);
      addSectionHeading('Shareable Story (Privacy-Safe)');
      const safeSubtitle = applyRedactions(ws.story.subtitle || ws.analysis?.storyDraft.subtitle || '', ws.privacy).text;
      if (safeSubtitle) {
        addText(safeSubtitle, 10.5, 'times', 'italic', [71, 85, 105], 1.44);
        y += 6;
      }
      safeStory.split(/\n{2,}/).filter(Boolean).forEach((p) => {
        addText(p.trim(), 10, 'times', 'normal', [30, 41, 59], 1.5);
        y += 7;
      });
      const closing = applyRedactions(ws.story.closingNote || ws.analysis?.storyDraft.closingNote || '', ws.privacy).text;
      if (closing) {
        addText(closing, 9.8, 'times', 'italic', [71, 85, 105], 1.44);
      }
    }
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    const footerY = pageHeight - margin + 10;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(margin, footerY - 12, pageWidth - margin, footerY - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Year-in-Review Analyst · ${ws.name} (${ws.yearLabel})`, margin, footerY);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, footerY, { align: 'right' });
  }

  const slug = slugifyWorkspaceName(ws.name);
  const filename = `${slug}-${ws.yearLabel}-${filenameSuffix}.pdf`;
  doc.save(filename);
  return filename;
}
