import { Router } from 'express';
import type { IncomingRecord } from '../types.ts';
import { createStructuredInteraction, extractApiError } from '../services/geminiService.ts';
import { ANALYZE_SCHEMA, buildAnalyzePrompt } from '../services/prompts.ts';
import { filterActiveRecords, filterValidCitations } from '../services/privacyScrub.ts';

const router = Router();

router.post('/analyze', async (req, res) => {
  try {
    const {
      records,
      subjectName = 'Workspace',
      yearLabel = '2026',
      mode = 'personal',
      focusPrompt = '',
    } = req.body as {
      records?: IncomingRecord[];
      subjectName?: string;
      yearLabel?: string;
      mode?: 'personal' | 'team';
      focusPrompt?: string;
    };

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: 'Provide at least one included record to analyze.' });
    }

    const activeRecords = filterActiveRecords(records);
    if (activeRecords.length === 0) {
      return res.status(400).json({
        error: 'All records are currently excluded. Include at least one record.',
      });
    }

    const publicRecords = activeRecords.filter((r) => !r.sensitive);
    const validIds = activeRecords.map((r) => r.id);
    const { systemInstruction, input } = buildAnalyzePrompt({
      subjectName,
      yearLabel,
      mode,
      focusPrompt,
      activeRecords,
      publicCount: publicRecords.length,
    });

    const parsed = await createStructuredInteraction<Record<string, unknown>>({
      systemInstruction,
      input,
      schema: ANALYZE_SCHEMA,
    });

    const normalizeItems = (key: string, prefix: string, citeKey = 'citations') =>
      Array.isArray(parsed[key])
        ? (parsed[key] as Array<Record<string, unknown>>).map((item, idx) => ({
            ...item,
            id: String(item.id || `${prefix}-${idx + 1}`),
            [citeKey]: filterValidCitations(item[citeKey], validIds),
            ...(citeKey === 'citations' ? { revisions: [] } : { status: 'Planned' }),
          }))
        : [];

    const storyObj = (parsed.storyDraft || {}) as Record<string, string>;

    res.json({
      yearLabel,
      subjectName,
      mode,
      generatedAt: new Date().toISOString(),
      headline: String(parsed.headline || `${yearLabel} Year in Review`),
      thesis: String(parsed.thesis || ''),
      executiveNarrative: Array.isArray(parsed.executiveNarrative)
        ? parsed.executiveNarrative.map(String)
        : [],
      evidenceCoverageNote: String(parsed.evidenceCoverageNote || ''),
      themes: normalizeItems('themes', 'theme'),
      turningPoints: normalizeItems('turningPoints', 'tp'),
      tensions: normalizeItems('tensions', 'tension'),
      blindSpots: Array.isArray(parsed.blindSpots) ? parsed.blindSpots.map(String) : [],
      recommendedCommitments: normalizeItems('recommendedCommitments', 'plan', 'linkedCitations'),
      storyDraft: {
        audience: 'public',
        tone: 'editorial',
        headline: String(storyObj.headline || `${yearLabel}: Notes on What Actually Moved`),
        subtitle: String(storyObj.subtitle || ''),
        body: String(storyObj.body || ''),
        closingNote: String(storyObj.closingNote || ''),
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    const info = extractApiError(err);
    res.status(info.status).json({ error: info.message });
  }
});

export default router;
