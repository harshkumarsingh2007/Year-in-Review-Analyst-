import { describe, expect, it } from 'vitest';
import {
  filterActiveRecords,
  filterShareableRecords,
  filterValidCitations,
  formatRecordsForPrompt,
  normalizeRedactionTerms,
} from '../../server/services/privacyScrub.ts';
import type { IncomingRecord } from '../../server/types.ts';

const records: IncomingRecord[] = [
  {
    id: 'R01',
    date: '2026-01-14',
    title: 'Goal setting',
    category: 'Work',
    summary: 'Protected mornings',
    source: 'Journal',
    tone: 'positive',
    energy: 4,
    metrics: '3 goals',
    sensitive: false,
    excluded: false,
  },
  {
    id: 'R02',
    date: '2026-03-20',
    title: 'Comp review',
    category: 'Finances',
    summary: 'Private note',
    source: 'HR',
    tone: 'challenging',
    sensitive: true,
    excluded: false,
  },
  {
    id: 'R03',
    date: '2026-05-01',
    title: 'Excluded item',
    category: 'Other',
    summary: 'Skip me',
    source: 'Note',
    tone: 'neutral',
    sensitive: false,
    excluded: true,
  },
];

describe('server privacyScrub service', () => {
  it('excludes records marked excluded', () => {
    expect(filterActiveRecords(records).map((r) => r.id)).toEqual(['R01', 'R02']);
    expect(filterActiveRecords(null)).toEqual([]);
  });

  it('filters sensitive records when excludeSensitive is true', () => {
    expect(filterShareableRecords(records, true).map((r) => r.id)).toEqual(['R01']);
    expect(filterShareableRecords(records, false).map((r) => r.id)).toEqual(['R01', 'R02']);
  });

  it('keeps only valid string citation IDs', () => {
    expect(filterValidCitations(['R01', 'R99', 42, 'R02'], ['R01', 'R02'])).toEqual(['R01', 'R02']);
    expect(filterValidCitations('R01', ['R01'])).toEqual([]);
  });

  it('formats records with sensitive marker, energy, and metrics', () => {
    const text = formatRecordsForPrompt(records.slice(0, 2));
    expect(text).toContain('[R01] 2026-01-14 | Work | Journal | Tone: positive | Energy: 4/5 | Metric: 3 goals');
    expect(text).toContain('[SENSITIVE - WITHHOLD FROM PUBLIC STORY]');
  });

  it('normalizes redaction term arrays', () => {
    expect(normalizeRedactionTerms([' Priya ', 'x', 123, 'CLIENT-77'])).toEqual(['Priya', 'CLIENT-77']);
    expect(normalizeRedactionTerms('Priya')).toEqual([]);
  });
});
