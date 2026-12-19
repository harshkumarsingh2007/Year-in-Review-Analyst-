import { describe, expect, it } from 'vitest';
import { applyRedactions, getCustomTermList, getPrivacySummary } from '../utils/privacy';
import { computeWorkspaceStats } from '../utils/stats';
import { parseUploadedFile } from '../utils/fileParser';
import {
  getCategoriesForMode,
  getNextRecordId,
  getNextYearLabel,
  getRecordQuarter,
} from '../utils/formatting';
import {
  slugifyWorkspaceName,
  validateChallengeText,
  validateCommitmentTitle,
  validatePasteText,
  validateRecordDraft,
} from '../utils/validation';
import type { PrivacySettings, YearRecord } from '../types';

const sampleRecords: YearRecord[] = [
  {
    id: 'R01',
    date: '2026-01-10',
    title: 'Shipped launch',
    category: 'Work',
    summary: 'Cleared $4,200 balance for ACME-204 via test@example.com',
    source: 'Journal',
    energy: 5,
    tone: 'positive',
    sensitive: false,
    excluded: false,
  },
  {
    id: 'R02',
    date: '2026-06-20',
    title: 'Private review',
    category: 'Finances',
    summary: 'Salary updated to $150k',
    source: 'HR',
    energy: 2,
    tone: 'challenging',
    sensitive: true,
    excluded: false,
  },
  {
    id: 'R03',
    date: '2026-09-05',
    title: 'Excluded draft',
    category: 'Work',
    summary: 'Ignored record',
    source: 'Note',
    tone: 'neutral',
    sensitive: false,
    excluded: true,
  },
];

const defaultPrivacy: PrivacySettings = {
  excludeSensitiveRecords: true,
  redactAmounts: true,
  redactEmailsAndUrls: true,
  redactInternalCodes: true,
  customTerms: 'Priya, a, CLIENT-77',
};

describe('privacy utils', () => {
  it('filters custom terms shorter than 2 characters', () => {
    expect(getCustomTermList(defaultPrivacy.customTerms)).toEqual(['Priya', 'CLIENT-77']);
  });

  it('redacts amounts, emails, urls, internal codes, and custom terms', () => {
    const input = 'Paid $4,200 to Priya at test@example.com (https://example.com/a) for ACME-204.';
    const result = applyRedactions(input, defaultPrivacy);
    expect(result.text).toBe('Paid [amount] to [redacted] at [email] ([link]) for [internal ref].');
    expect(result.byRule).toEqual({
      amounts: 1,
      emailsAndUrls: 2,
      internalCodes: 1,
      customTerms: 1,
    });
    expect(result.replacements).toBe(5);
  });

  it('computes withheld and shareable counts accurately', () => {
    expect(getPrivacySummary(sampleRecords, defaultPrivacy)).toEqual({
      totalRecords: 3,
      includedCount: 2,
      excludedCount: 1,
      sensitiveCount: 1,
      withheldForStory: 1,
      shareableCount: 1,
    });
  });
});

describe('stats utils', () => {
  it('computes averages, categories, tone counts, and missing months', () => {
    const stats = computeWorkspaceStats(sampleRecords);
    expect(stats.totalCount).toBe(3);
    expect(stats.includedCount).toBe(2);
    expect(stats.excludedCount).toBe(1);
    expect(stats.sensitiveCount).toBe(1);
    expect(stats.activeQuarters).toBe(2);
    expect(stats.avgEnergy).toBe(3.5);
    expect(stats.toneCounts).toEqual({ positive: 1, mixed: 0, challenging: 1, neutral: 0 });
    expect(stats.categories[0].category).toBe('Work');
    expect(stats.missingMonths).toHaveLength(10);
  });
});

describe('fileParser utils', () => {
  it('parses CSV with quoted fields', () => {
    const csv = 'date,title,category,summary,tone,energy,sensitive\n2026-03-01,"Q1 Launch",Work,"Cut latency, improved UX",positive,5,no';
    const records = parseUploadedFile('events.csv', csv, 2, '2026');
    expect(records).toHaveLength(1);
    expect(records[0].id).toBe('R03');
    expect(records[0].title).toBe('Q1 Launch');
    expect(records[0].summary).toBe('Cut latency, improved UX');
    expect(records[0].energy).toBe(5);
    expect(records[0].sensitive).toBe(false);
  });

  it('parses exported workspace JSON backup envelopes', () => {
    const backup = JSON.stringify({
      version: 1,
      workspace: {
        records: [{ date: '2026-04-02', title: 'Backup Entry', summary: 'Restored', tone: 'mixed' }],
      },
    });
    const records = parseUploadedFile('backup.json', backup, 0, '2026');
    expect(records).toHaveLength(1);
    expect(records[0].id).toBe('R01');
    expect(records[0].title).toBe('Backup Entry');
    expect(records[0].tone).toBe('mixed');
  });

  it('parses Markdown blocks with dates', () => {
    const md = '# 2026-05-12 Retro\nCut noisy alerts in half.\n\n## Follow up\nScheduled check-in.';
    const records = parseUploadedFile('notes.md', md, 0, '2026');
    expect(records).toHaveLength(2);
    expect(records[0].date).toBe('2026-05-12');
    expect(records[1].title).toBe('Follow up');
  });
});

describe('formatting and validation utils', () => {
  it('computes next ID, quarter, year label, and categories', () => {
    expect(getNextRecordId(sampleRecords)).toBe('R04');
    expect(getNextYearLabel('2026')).toBe('2027');
    expect(getNextYearLabel('FY26')).toBe('Next Year');
    expect(getRecordQuarter('2026-04-15')).toBe('Q2');
    expect(getRecordQuarter('invalid')).toBe('');
    expect(getCategoriesForMode('personal')).toContain('Health');
    expect(getCategoriesForMode('team')).toContain('Incidents');
  });

  it('validates user inputs and slugifies names', () => {
    expect(validateRecordDraft({ date: '', title: '', category: 'Work', source: '', tone: 'neutral', energy: '', metrics: '', summary: '', sensitive: false })).toBeTruthy();
    expect(validateRecordDraft({ date: '2026-01-01', title: 'Ok', category: 'Work', source: '', tone: 'neutral', energy: '', metrics: '', summary: 'Details', sensitive: false })).toBeNull();
    expect(validatePasteText('too short')).toBeTruthy();
    expect(validatePasteText('A sufficiently long pasted journal note with context.')).toBeNull();
    expect(validateChallengeText('   ')).toBeTruthy();
    expect(validateCommitmentTitle('')).toBeTruthy();
    expect(slugifyWorkspaceName('Harbor Billing Engineering!')).toBe('harbor-billing-engineering');
  });
});
