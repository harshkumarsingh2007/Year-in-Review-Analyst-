import type { WorkspaceMode, YearRecord } from '../types';

export const PERSONAL_CATEGORIES = ['Work', 'Health', 'Learning', 'Relationships', 'Finances', 'Other'];
export const TEAM_CATEGORIES = ['Launches', 'Incidents', 'Architecture', 'Hiring', 'Culture', 'Other'];

export function getCategoriesForMode(mode: WorkspaceMode): string[] {
  return mode === 'team' ? TEAM_CATEGORIES : PERSONAL_CATEGORIES;
}

export function getNextRecordId(records: YearRecord[]): string {
  let maxNum = 0;
  for (const r of records) {
    const m = r.id.match(/^R(\d+)$/i);
    if (m) maxNum = Math.max(maxNum, Number(m[1]));
  }
  return `R${String(maxNum + 1).padStart(2, '0')}`;
}

export function getNextYearLabel(yearLabel: string): string {
  return Number(yearLabel) ? String(Number(yearLabel) + 1) : 'Next Year';
}

export function getRecordQuarter(date: string): string {
  const m = Number(date?.slice(5, 7) || 0);
  return m >= 1 && m <= 12 ? `Q${Math.ceil(m / 3)}` : '';
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}
