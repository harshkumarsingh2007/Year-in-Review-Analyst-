import { describe, expect, it } from 'vitest';
import { PERSONAL_SAMPLE_WORKSPACE } from '../data/personalSample';
import { buildWrappedCardData } from '../utils/wrappedCardCanvas';
import type { ReflectionWorkspace } from '../types';

describe('buildWrappedCardData', () => {
  it('applies privacy redactions and computes honest summary metrics', () => {
    const ws: ReflectionWorkspace = {
      ...PERSONAL_SAMPLE_WORKSPACE,
      story: {
        ...PERSONAL_SAMPLE_WORKSPACE.story,
        headline: 'Mentored Priya and cleared $4,200 on ACME-204',
        subtitle: 'Shared notes via maya@example.com',
      },
    };

    const data = buildWrappedCardData(ws);
    expect(data.headline).toBe('Mentored [redacted] and cleared [amount] on [internal ref]');
    expect(data.subtitle).toBe('Shared notes via [email]');
    expect(data.includedCount).toBe(ws.records.length);
    expect(data.sensitiveWithheld).toBeGreaterThan(0);
    expect(data.monthly).toHaveLength(12);
    expect(data.topCategory).toBe('Work');
    expect(data.topCategoryShare).toBeGreaterThan(0);
    expect(data.topHighlightTitle).not.toContain('Priya');
  });
});
