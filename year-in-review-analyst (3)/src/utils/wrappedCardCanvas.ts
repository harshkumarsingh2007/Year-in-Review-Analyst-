import type { ReflectionWorkspace } from '../types';
import { applyRedactions } from './privacy';
import { computeWorkspaceStats, type MonthlyBucket } from './stats';
import { slugifyWorkspaceName } from './validation';

export type WrappedCardFormat = 'portrait' | 'landscape';
export type WrappedCardTheme = 'light' | 'dark';

export interface WrappedCardData {
  subjectName: string;
  yearLabel: string;
  modeLabel: string;
  headline: string;
  subtitle: string;
  includedCount: number;
  activeQuarters: number;
  avgEnergyLabel: string;
  topCategory: string;
  topCategoryShare: number;
  sensitiveWithheld: number;
  monthly: MonthlyBucket[];
  toneCounts: { positive: number; mixed: number; challenging: number; neutral: number };
  topHighlightTitle: string | null;
}

export function buildWrappedCardData(ws: ReflectionWorkspace): WrappedCardData {
  const stats = computeWorkspaceStats(ws.records);
  const rawHeadline =
    ws.story.headline ||
    ws.analysis?.headline ||
    `${ws.yearLabel}: Notes on What Actually Moved`;
  const rawSubtitle =
    ws.story.subtitle ||
    ws.analysis?.thesis ||
    ws.focusPrompt ||
    'An evidence-backed snapshot of what shifted, compounded, and stayed steady.';

  const topCat = stats.categories[0];
  const sensitiveWithheld = ws.privacy.excludeSensitiveRecords ? stats.sensitiveCount : 0;

  const firstTurningPoint = ws.analysis?.turningPoints?.[0]?.title;
  const firstTheme = ws.analysis?.themes?.[0]?.title;
  const highestEnergyPublic = ws.records
    .filter((r) => !r.excluded && !(ws.privacy.excludeSensitiveRecords && r.sensitive))
    .sort((a, b) => (b.energy || 0) - (a.energy || 0))[0]?.title;

  const rawHighlight = firstTurningPoint || firstTheme || highestEnergyPublic || null;

  return {
    subjectName: ws.name,
    yearLabel: ws.yearLabel,
    modeLabel: ws.mode === 'team' ? 'Team Review' : 'Personal Review',
    headline: applyRedactions(rawHeadline, ws.privacy).text,
    subtitle: applyRedactions(rawSubtitle, ws.privacy).text,
    includedCount: stats.includedCount,
    activeQuarters: stats.activeQuarters,
    avgEnergyLabel: stats.avgEnergy !== null ? `${stats.avgEnergy}/5` : '—',
    topCategory: topCat ? topCat.category : '—',
    topCategoryShare: topCat ? topCat.share : 0,
    sensitiveWithheld,
    monthly: stats.monthly,
    toneCounts: stats.toneCounts,
    topHighlightTitle: rawHighlight ? applyRedactions(rawHighlight, ws.privacy).text : null,
  };
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);

  if (lines.length === maxLines) {
    let last = lines[maxLines - 1];
    const joinedWords = lines.join(' ').split(/\s+/).length;
    if (joinedWords < words.length) {
      while (last.length > 0 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[maxLines - 1] = `${last}…`;
    }
  }
  return lines;
}

export function downloadWrappedCardPng(
  data: WrappedCardData,
  format: WrappedCardFormat,
  theme: WrappedCardTheme
): string {
  const isPortrait = format === 'portrait';
  const width = isPortrait ? 1080 : 1280;
  const height = isPortrait ? 1350 : 720;
  const pad = isPortrait ? 76 : 64;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas rendering is not supported in this browser.');

  const dark = theme === 'dark';
  const bg = dark ? '#0B1120' : '#F8FAFC';
  const cardBg = dark ? '#11192C' : '#FFFFFF';
  const border = dark ? '#1E293B' : '#E2E8F0';
  const ink = dark ? '#F8FAFC' : '#0F172A';
  const body = dark ? '#CBD5E1' : '#334155';
  const muted = dark ? '#94A3B8' : '#64748B';
  const accent = dark ? '#818CF8' : '#4338CA';
  const barMuted = dark ? '#1E293B' : '#E2E8F0';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const frame = isPortrait ? 32 : 24;
  ctx.fillStyle = cardBg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.fillRect(frame, frame, width - frame * 2, height - frame * 2);
  ctx.strokeRect(frame, frame, width - frame * 2, height - frame * 2);

  const left = frame + pad;
  const right = width - frame - pad;
  const contentW = right - left;
  let y = frame + pad + 12;

  ctx.font = '500 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillStyle = muted;
  ctx.fillText(
    `${data.yearLabel}  ·  ${data.modeLabel}  ·  ${data.subjectName}`,
    left,
    y
  );

  y += isPortrait ? 58 : 46;
  ctx.font = `500 ${isPortrait ? 58 : 46}px Fraunces, Georgia, serif`;
  ctx.fillStyle = ink;
  const headLines = wrapLines(ctx, data.headline, contentW, isPortrait ? 3 : 2);
  for (const line of headLines) {
    ctx.fillText(line, left, y);
    y += isPortrait ? 68 : 54;
  }

  y += 6;
  ctx.font = `italic 400 ${isPortrait ? 24 : 20}px Fraunces, Georgia, serif`;
  ctx.fillStyle = body;
  const subLines = wrapLines(ctx, data.subtitle, contentW, isPortrait ? 3 : 2);
  for (const line of subLines) {
    ctx.fillText(line, left, y);
    y += isPortrait ? 34 : 28;
  }

  y += isPortrait ? 28 : 20;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(right, y);
  ctx.stroke();

  y += isPortrait ? 46 : 36;
  const stats = [
    { label: 'Included Records', value: String(data.includedCount) },
    { label: 'Active Quarters', value: `${data.activeQuarters} / 4` },
    { label: 'Average Energy', value: data.avgEnergyLabel },
    {
      label: 'Top Focus Area',
      value: data.topCategoryShare ? `${data.topCategory} (${data.topCategoryShare}%)` : data.topCategory,
    },
  ];

  const colW = contentW / (isPortrait ? 2 : 4);
  stats.forEach((s, idx) => {
    const col = isPortrait ? idx % 2 : idx;
    const row = isPortrait ? Math.floor(idx / 2) : 0;
    const sx = left + col * colW;
    const sy = y + row * 108;

    ctx.font = '400 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = muted;
    ctx.fillText(s.label, sx, sy);

    ctx.font = `500 ${isPortrait ? 38 : 30}px Fraunces, Georgia, serif`;
    ctx.fillStyle = ink;
    const val = wrapLines(ctx, s.value, colW - 24, 1)[0] || s.value;
    ctx.fillText(val, sx, sy + (isPortrait ? 44 : 38));
  });

  y += isPortrait ? 228 : 100;
  ctx.strokeStyle = border;
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(right, y);
  ctx.stroke();

  y += isPortrait ? 42 : 30;
  ctx.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = muted;
  ctx.fillText('Monthly Cadence (Jan–Dec)', left, y);

  y += 20;
  const chartH = isPortrait ? 130 : 88;
  const maxCount = Math.max(1, ...data.monthly.map((m) => m.count));
  const gap = 10;
  const barW = (contentW - gap * 11) / 12;

  data.monthly.forEach((m, idx) => {
    const bx = left + idx * (barW + gap);
    const ratio = m.count / maxCount;
    const bh = m.count > 0 ? Math.max(12, Math.round(ratio * chartH)) : 4;
    ctx.fillStyle = m.count > 0 ? accent : barMuted;
    ctx.fillRect(bx, y + (chartH - bh), barW, bh);

    ctx.font = '400 13px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = muted;
    ctx.textAlign = 'center';
    ctx.fillText(m.label.slice(0, 1), bx + barW / 2, y + chartH + 20);
    ctx.textAlign = 'left';
  });

  y += chartH + (isPortrait ? 64 : 44);
  if (data.topHighlightTitle) {
    ctx.strokeStyle = border;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
    y += isPortrait ? 38 : 28;
    ctx.font = '500 14px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = accent;
    ctx.fillText('Key Turning Point', left, y);
    y += isPortrait ? 34 : 26;
    ctx.font = `500 ${isPortrait ? 24 : 20}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = ink;
    const hlLines = wrapLines(ctx, data.topHighlightTitle, contentW, isPortrait ? 2 : 1);
    for (const line of hlLines) {
      ctx.fillText(line, left, y);
      y += isPortrait ? 32 : 26;
    }
  }

  const footerY = height - frame - pad;
  ctx.strokeStyle = border;
  ctx.beginPath();
  ctx.moveTo(left, footerY - 34);
  ctx.lineTo(right, footerY - 34);
  ctx.stroke();

  ctx.font = '500 15px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillStyle = muted;
  ctx.fillText('Year-in-Review Analyst', left, footerY);

  const privacyNote = data.sensitiveWithheld
    ? `${data.sensitiveWithheld} sensitive withheld · Privacy-safe`
    : 'Privacy-safe snapshot';
  ctx.textAlign = 'right';
  ctx.fillText(privacyNote, right, footerY);
  ctx.textAlign = 'left';

  const slug = slugifyWorkspaceName(data.subjectName);
  const filename = `${slug}-${data.yearLabel}-wrapped-${format}.png`;
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return filename;
}
