import { Router } from 'express';
import type { IncomingRecord } from '../types.ts';
import { createStructuredInteraction, extractApiError } from '../services/geminiService.ts';
import { AUDIENCE_GUIDANCE, STORY_SCHEMA, TONE_GUIDANCE } from '../services/prompts.ts';
import {
  filterShareableRecords,
  formatRecordsForPrompt,
  normalizeRedactionTerms,
} from '../services/privacyScrub.ts';

const router = Router();

router.post('/story', async (req, res) => {
  try {
    const {
      records,
      analysisThesis = '',
      audience = 'public',
      tone = 'editorial',
      yearLabel = '2026',
      subjectName = 'Workspace',
      excludeSensitive = true,
      redactionTerms = [],
      planHighlights = [],
    } = req.body as {
      records?: IncomingRecord[];
      analysisThesis?: string;
      audience?: 'personal' | 'team' | 'manager' | 'public';
      tone?: 'candid' | 'editorial' | 'concise' | 'grateful';
      yearLabel?: string;
      subjectName?: string;
      excludeSensitive?: boolean;
      redactionTerms?: string[];
      planHighlights?: string[];
    };

    const pool = filterShareableRecords(records, excludeSensitive);
    if (pool.length === 0) {
      return res.status(400).json({ error: 'No eligible records remain after applying privacy filters.' });
    }
    const cleanTerms = normalizeRedactionTerms(redactionTerms);

    const parsed = await createStructuredInteraction<{
      headline?: string;
      subtitle?: string;
      body?: string;
      closingNote?: string;
    }>({
      systemInstruction: `Write a cohesive, honest, privacy-safe Year-in-Review story grounded strictly in the provided records.
Never mention any excluded or sensitive facts. Never include any of the forbidden redaction terms listed below.
No emojis, no hashtags, no hype clichés.`,
      input: `Subject: ${subjectName}
Year: ${yearLabel}
Audience: ${audience} — ${AUDIENCE_GUIDANCE[audience] || AUDIENCE_GUIDANCE.public}
Tone: ${tone} — ${TONE_GUIDANCE[tone] || TONE_GUIDANCE.editorial}
Overall Thesis: ${analysisThesis}
Forbidden Redaction Terms (omit completely or generalize): ${cleanTerms.length ? cleanTerms.join(', ') : 'None specified'}
Next-Year Plan Highlights: ${planHighlights.length ? planHighlights.join('; ') : 'None yet'}

--- ELIGIBLE RECORDS (${pool.length}) ---
${formatRecordsForPrompt(pool)}`,
      schema: STORY_SCHEMA,
    });

    res.json({
      audience,
      tone,
      headline: parsed.headline || `${yearLabel} Year in Review`,
      subtitle: parsed.subtitle || '',
      body: parsed.body || '',
      closingNote: parsed.closingNote || '',
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const info = extractApiError(err);
    res.status(info.status).json({ error: info.message });
  }
});

export default router;
