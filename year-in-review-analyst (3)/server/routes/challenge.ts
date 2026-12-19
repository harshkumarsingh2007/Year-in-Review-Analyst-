import { Router } from 'express';
import type { IncomingRecord } from '../types.ts';
import { createStructuredInteraction, extractApiError } from '../services/geminiService.ts';
import { CHALLENGE_SCHEMA } from '../services/prompts.ts';
import {
  filterActiveRecords,
  filterValidCitations,
  formatRecordsForPrompt,
} from '../services/privacyScrub.ts';

const router = Router();

router.post('/challenge', async (req, res) => {
  try {
    const {
      claimType,
      claimTitle,
      currentStatement,
      currentCitations = [],
      userChallenge,
      records,
    } = req.body as {
      claimType?: string;
      claimTitle?: string;
      currentStatement?: string;
      currentCitations?: string[];
      userChallenge?: string;
      records?: IncomingRecord[];
    };

    if (!userChallenge?.trim() || !currentStatement?.trim()) {
      return res.status(400).json({ error: 'Provide both the current statement and your challenge.' });
    }
    const activeRecords = filterActiveRecords(records);
    const validIds = activeRecords.map((r) => r.id);

    const parsed = await createStructuredInteraction<{
      stance?: 'revised' | 'refined' | 'upheld';
      revisedStatement?: string;
      reasoning?: string;
      whatStillHolds?: string;
      updatedCitations?: string[];
    }>({
      systemInstruction: `You are an intellectually honest analyst responding to a user challenging one of your conclusions.
Do NOT blindly flatter or cave if the records contradict the user, AND do NOT be stubborn if the user adds legitimate missing context or spots an overreach. Weigh the records fairly, pick the appropriate stance ("revised", "refined", or "upheld"), and rewrite the statement cleanly.`,
      input: `Conclusion Type: ${claimType || 'insight'}
Title: ${claimTitle || ''}
Original Claim: ${currentStatement}
Original Citations: ${currentCitations.join(', ')}

--- USER CHALLENGE ---
${userChallenge.trim()}

--- FULL INCLUDED RECORDS ---
${formatRecordsForPrompt(activeRecords)}`,
      schema: CHALLENGE_SCHEMA,
    });

    res.json({
      id: `rev-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userChallenge: userChallenge.trim(),
      originalStatement: currentStatement,
      revisedStatement: parsed.revisedStatement || currentStatement,
      reasoning: parsed.reasoning || '',
      whatStillHolds: parsed.whatStillHolds || '',
      updatedCitations: Array.isArray(parsed.updatedCitations)
        ? filterValidCitations(parsed.updatedCitations, validIds)
        : currentCitations,
      stance: parsed.stance || 'refined',
    });
  } catch (err) {
    const info = extractApiError(err);
    res.status(info.status).json({ error: info.message });
  }
});

export default router;
