import { Router } from 'express';
import { createStructuredInteraction, extractApiError } from '../services/geminiService.ts';
import { buildExtractSchema } from '../services/prompts.ts';

const router = Router();

router.post('/extract-records', async (req, res) => {
  try {
    const { rawText, yearLabel = '2026', mode = 'personal', existingCount = 0 } = req.body as {
      rawText?: string;
      yearLabel?: string;
      mode?: 'personal' | 'team';
      existingCount?: number;
    };

    if (!rawText || rawText.trim().length < 20) {
      return res
        .status(400)
        .json({ error: 'Paste at least a couple of lines of notes to extract records.' });
    }

    const categories =
      mode === 'team'
        ? ['Launches', 'Incidents', 'Architecture', 'Hiring', 'Culture', 'Other']
        : ['Work', 'Health', 'Learning', 'Relationships', 'Finances', 'Other'];

    const parsed = await createStructuredInteraction<{ records?: Array<Record<string, unknown>> }>({
      systemInstruction:
        'Extract distinct, dated year-in-review records from raw unstructured notes. Flag sensitive entries accurately. Do not fabricate events that are not in the text.',
      input: `Target Year: ${yearLabel}\nMode: ${mode}\n\n--- RAW NOTES ---\n${rawText.slice(0, 24000)}`,
      schema: buildExtractSchema(categories),
    });

    const created = (parsed.records || []).map((item, idx) => ({
      id: `R${String(existingCount + idx + 1).padStart(2, '0')}`,
      date: String(item.date || `${yearLabel}-06-01`),
      title: String(item.title || 'Untitled entry'),
      category: String(item.category || 'Other'),
      summary: String(item.summary || ''),
      source: String(item.source || 'Imported Note'),
      tone: (item.tone as string) || 'neutral',
      sensitive: Boolean(item.sensitive),
      excluded: false,
      metrics: item.metrics ? String(item.metrics) : undefined,
    }));

    res.json({ records: created });
  } catch (err) {
    const info = extractApiError(err);
    res.status(info.status).json({ error: info.message });
  }
});

export default router;
