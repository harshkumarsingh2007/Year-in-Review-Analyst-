import { Router } from 'express';
import type { ChatHistoryItem, IncomingRecord } from '../types.ts';
import { createStructuredInteraction, extractApiError } from '../services/geminiService.ts';
import { ASK_SCHEMA } from '../services/prompts.ts';
import {
  filterActiveRecords,
  filterValidCitations,
  formatRecordsForPrompt,
} from '../services/privacyScrub.ts';

const router = Router();

router.post('/ask', async (req, res) => {
  try {
    const {
      question,
      records,
      history = [],
      analysisThesis = '',
      mode = 'personal',
    } = req.body as {
      question?: string;
      records?: IncomingRecord[];
      history?: ChatHistoryItem[];
      analysisThesis?: string;
      mode?: 'personal' | 'team';
    };

    if (!question || !question.trim()) {
      return res.status(400).json({ error: 'Please enter a question.' });
    }
    const activeRecords = filterActiveRecords(records);
    if (activeRecords.length === 0) {
      return res.status(400).json({ error: 'Include at least one record before asking questions.' });
    }
    const validIds = activeRecords.map((r) => r.id);

    const recentContext = history
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'User' : 'Analyst'}: ${m.content}`)
      .join('\n');

    const parsed = await createStructuredInteraction<{
      answer?: string;
      citations?: string[];
      evidenceGap?: string;
      followUpSuggestions?: string[];
    }>({
      systemInstruction: `You are an honest reflection analyst answering questions about a ${mode === 'team' ? "team's" : "person's"} year.
Only assert facts supported by the provided records. If the records don't contain enough information, state that clearly in evidenceGap instead of speculating. Avoid corporate fluff or sycophancy.`,
      input: `Current overall thesis: ${analysisThesis || 'Not generated yet.'}

Recent conversation:
${recentContext || '(None)'}

--- RECORDS ---
${formatRecordsForPrompt(activeRecords)}

--- QUESTION ---
${question.trim()}`,
      schema: ASK_SCHEMA,
    });

    res.json({
      answer: parsed.answer || 'I could not form a grounded answer from the current records.',
      citations: filterValidCitations(parsed.citations, validIds),
      evidenceGap: parsed.evidenceGap || '',
      followUpSuggestions: Array.isArray(parsed.followUpSuggestions)
        ? parsed.followUpSuggestions.slice(0, 3)
        : [],
    });
  } catch (err) {
    const info = extractApiError(err);
    res.status(info.status).json({ error: info.message });
  }
});

export default router;
