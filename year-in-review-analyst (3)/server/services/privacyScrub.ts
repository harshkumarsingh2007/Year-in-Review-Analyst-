import type { IncomingRecord } from '../types.ts';

export function filterActiveRecords(records: unknown): IncomingRecord[] {
  if (!Array.isArray(records)) return [];
  return (records as IncomingRecord[]).filter((r) => !r.excluded);
}

export function filterShareableRecords(
  records: unknown,
  excludeSensitive: boolean
): IncomingRecord[] {
  return filterActiveRecords(records).filter((r) => !(excludeSensitive && r.sensitive));
}

export function filterValidCitations(arr: unknown, validIds: string[]): string[] {
  if (!Array.isArray(arr)) return [];
  return arr.filter((id): id is string => typeof id === 'string' && validIds.includes(id));
}

export function formatRecordsForPrompt(records: IncomingRecord[]): string {
  return records
    .map((r) => {
      const energyPart = typeof r.energy === 'number' ? ` | Energy: ${r.energy}/5` : '';
      const metricsPart = r.metrics ? ` | Metric: ${r.metrics}` : '';
      const sensitivePart = r.sensitive ? ' | [SENSITIVE - WITHHOLD FROM PUBLIC STORY]' : '';
      return `[${r.id}] ${r.date} | ${r.category} | ${r.source} | Tone: ${r.tone}${energyPart}${metricsPart}${sensitivePart}\nTitle: ${r.title}\nNotes: ${r.summary}`;
    })
    .join('\n\n');
}

export function normalizeRedactionTerms(terms: unknown): string[] {
  if (!Array.isArray(terms)) return [];
  return terms
    .filter((t): t is string => typeof t === 'string')
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}
