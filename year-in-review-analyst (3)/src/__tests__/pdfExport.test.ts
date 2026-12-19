import { describe, expect, it } from 'vitest';
import { PERSONAL_SAMPLE_WORKSPACE } from '../data/personalSample';
import { buildPrintableDocumentSummary } from '../utils/pdfExport';
import type { ReflectionWorkspace } from '../types';

describe('buildPrintableDocumentSummary', () => {
  it('structures Start/Keep/Stop groups sorted by quarter and computes metrics', () => {
    const ws: ReflectionWorkspace = {
      ...PERSONAL_SAMPLE_WORKSPACE,
      plan: [
        {
          id: 'p1',
          bucket: 'Start',
          quarter: 'Q3',
          title: 'Write essays',
          rationale: 'Keep creative rhythm',
          checkInMetric: '2 essays/quarter',
          domain: 'Learning',
          status: 'Planned',
          linkedCitations: ['R13'],
        },
        {
          id: 'p2',
          bucket: 'Start',
          quarter: 'Q1',
          title: 'Protect mornings',
          rationale: 'Deep work focus',
          checkInMetric: '4 mornings/week',
          domain: 'Work',
          status: 'In Progress',
          linkedCitations: ['R01'],
        },
        {
          id: 'p3',
          bucket: 'Stop',
          quarter: 'Q1',
          title: 'Say yes to status gigs',
          rationale: 'Drains energy',
          checkInMetric: '0 ad-hoc gigs',
          domain: 'Work',
          status: 'Done',
          linkedCitations: ['R16'],
        },
      ],
    };

    const summary = buildPrintableDocumentSummary(ws);
    expect(summary.nextYearLabel).toBe('2027');
    expect(summary.hasBriefing).toBe(false);
    expect(summary.hasPlan).toBe(true);
    expect(summary.planGroups.map((g) => g.bucket)).toEqual(['Start', 'Stop']);
    expect(summary.planGroups[0].items.map((i) => i.id)).toEqual(['p2', 'p1']);
    expect(summary.includedCount).toBe(ws.records.length);
    expect(summary.sensitiveCount).toBeGreaterThan(0);
    expect(summary.subtitleMeta).toContain('Maya Lin');
  });
});
