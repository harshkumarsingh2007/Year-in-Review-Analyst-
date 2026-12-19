import type { IncomingRecord } from '../types.ts';
import { formatRecordsForPrompt } from './privacyScrub.ts';

export const AUDIENCE_GUIDANCE: Record<string, string> = {
  personal: 'Private journal-grade archive for future self. Honest, reflective, unhurried.',
  team: 'Shared retrospective for teammates. Acknowledge collective tradeoffs, credit real progress, stay grounded.',
  manager: 'Focused annual review summary for a manager or sponsor. Emphasize measurable outcomes, learnings, and next-year priorities.',
  public: 'Privacy-safe public Year-in-Review essay. Generalize confidential details, omit private names/financials/internal codes.',
};

export const TONE_GUIDANCE: Record<string, string> = {
  candid: 'Direct, unvarnished, balanced between wins and missteps.',
  editorial: 'Measured, articulate magazine-style prose with strong narrative pacing.',
  concise: 'Tight, crisp executive paragraphs with zero filler.',
  grateful: 'Warm and appreciative of collaborators and support without sounding sentimental.',
};

export function buildAnalyzePrompt(params: {
  subjectName: string;
  yearLabel: string;
  mode: 'personal' | 'team';
  focusPrompt: string;
  activeRecords: IncomingRecord[];
  publicCount: number;
}) {
  const validIds = params.activeRecords.map((r) => r.id);
  const systemInstruction = `You are a rigorous, candid, deeply perceptive annual review analyst.
Your job is to turn a ${params.mode === 'team' ? "team's" : "person's"} year of dated records into an honest, evidence-backed reflection — NOT a flattering LinkedIn hype reel or vague coaching cliché.

Core rules:
1. Ground every single claim, theme, turning point, and tension in specific record IDs from the input (e.g., ["R01", "R07"]). Never invent record IDs or facts absent from the text.
2. Surface honest contradictions, tradeoffs, quiet wins, and gaps in what was recorded (for example, months with missing entries or categories neglected).
3. Avoid generic buzzwords, corporate fluff, or fabricated numeric scores (do NOT invent "innovation scores" or arbitrary percentages).
4. Write the executive narrative in crisp, human editorial prose (3 short paragraphs).
5. Create 5–7 actionable next-year commitments distributed across Start, Keep, and Stop, each linked to real citations from the input.
6. Draft the initial shareable story using ONLY non-sensitive records (${params.publicCount} of ${params.activeRecords.length} are non-sensitive). Do NOT reference details from records tagged [SENSITIVE - WITHHOLD FROM PUBLIC STORY].
7. Return strictly valid JSON matching the requested schema.`;

  const input = `Subject: ${params.subjectName}
Year: ${params.yearLabel}
Perspective: ${params.mode}
Focus Question / Intention: ${params.focusPrompt || 'Provide a balanced, candid overall reflection.'}
Included Record IDs: ${validIds.join(', ')}

--- RECORDS ---
${formatRecordsForPrompt(params.activeRecords)}`;

  return { systemInstruction, input };
}

export const ANALYZE_SCHEMA = {
  type: 'object',
  properties: {
    headline: { type: 'string', description: 'Crisp editorial headline (6-11 words, title case).' },
    thesis: { type: 'string', description: 'One honest 1-2 sentence central thesis summarizing the true arc of the year.' },
    executiveNarrative: {
      type: 'array',
      items: { type: 'string' },
      description: '3 concise editorial paragraphs tracing how the year unfolded, with exact facts from the records.',
    },
    evidenceCoverageNote: {
      type: 'string',
      description: 'Short candid note on what the records capture well and which months, voices, or outcomes appear missing.',
    },
    themes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          summary: { type: 'string' },
          evidenceNote: { type: 'string' },
          citations: { type: 'array', items: { type: 'string' } },
          confidence: { type: 'string', enum: ['strong', 'moderate', 'tentative'] },
        },
        required: ['id', 'title', 'summary', 'evidenceNote', 'citations', 'confidence'],
      },
      description: '3 to 5 recurring themes backed by evidence.',
    },
    turningPoints: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          date: { type: 'string' },
          title: { type: 'string' },
          whatChanged: { type: 'string' },
          impact: { type: 'string' },
          citations: { type: 'array', items: { type: 'string' } },
        },
        required: ['id', 'date', 'title', 'whatChanged', 'impact', 'citations'],
      },
      description: '3 to 4 pivotal inflection moments or quiet wins.',
    },
    tensions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          observation: { type: 'string' },
          whyItMatters: { type: 'string' },
          suggestedQuestion: { type: 'string' },
          citations: { type: 'array', items: { type: 'string' } },
        },
        required: ['id', 'title', 'observation', 'whyItMatters', 'suggestedQuestion', 'citations'],
      },
      description: '2 to 4 honest tensions, tradeoffs, or contradictions between stated goals and actual patterns.',
    },
    blindSpots: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 4 concise gaps or unexamined questions worth verifying outside these records.',
    },
    recommendedCommitments: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          bucket: { type: 'string', enum: ['Start', 'Keep', 'Stop'] },
          quarter: { type: 'string', enum: ['Q1', 'Q2', 'Q3', 'Q4'] },
          title: { type: 'string' },
          rationale: { type: 'string' },
          checkInMetric: { type: 'string' },
          domain: { type: 'string' },
          linkedCitations: { type: 'array', items: { type: 'string' } },
          linkedInsightTitle: { type: 'string' },
        },
        required: ['id', 'bucket', 'quarter', 'title', 'rationale', 'checkInMetric', 'domain', 'linkedCitations'],
      },
      description: '5 to 7 concrete commitments across Start, Keep, and Stop.',
    },
    storyDraft: {
      type: 'object',
      properties: {
        headline: { type: 'string' },
        subtitle: { type: 'string' },
        body: { type: 'string', description: 'Privacy-safe 3-4 paragraph shareable story using only non-sensitive records.' },
        closingNote: { type: 'string' },
      },
      required: ['headline', 'subtitle', 'body', 'closingNote'],
    },
  },
  required: [
    'headline',
    'thesis',
    'executiveNarrative',
    'evidenceCoverageNote',
    'themes',
    'turningPoints',
    'tensions',
    'blindSpots',
    'recommendedCommitments',
    'storyDraft',
  ],
};

export const ASK_SCHEMA = {
  type: 'object',
  properties: {
    answer: { type: 'string', description: 'Clear, direct, evidence-grounded answer (2-5 sentences or tight paragraphs). Reference record IDs naturally.' },
    citations: { type: 'array', items: { type: 'string' }, description: 'Exact record IDs supporting the answer.' },
    evidenceGap: { type: 'string', description: 'Explicit note on what the records do NOT tell us about this question, or empty string if well covered.' },
    followUpSuggestions: {
      type: 'array',
      items: { type: 'string' },
      description: '2 crisp follow-up questions the user could explore next.',
    },
  },
  required: ['answer', 'citations', 'evidenceGap', 'followUpSuggestions'],
};

export const CHALLENGE_SCHEMA = {
  type: 'object',
  properties: {
    stance: {
      type: 'string',
      enum: ['revised', 'refined', 'upheld'],
      description: '"revised" if the user overturned the core claim, "refined" if nuance changed the framing, "upheld" if the records still strongly support the original claim despite the pushback.',
    },
    revisedStatement: {
      type: 'string',
      description: 'Updated conclusion incorporating valid user context while remaining truthful to the records.',
    },
    reasoning: {
      type: 'string',
      description: 'Candid explanation of why the statement changed (or held steady), citing specific records.',
    },
    whatStillHolds: {
      type: 'string',
      description: 'What part of the evidence still stands regardless of framing.',
    },
    updatedCitations: {
      type: 'array',
      items: { type: 'string' },
      description: 'Relevant record IDs after re-examination.',
    },
  },
  required: ['stance', 'revisedStatement', 'reasoning', 'whatStillHolds', 'updatedCitations'],
};

export const STORY_SCHEMA = {
  type: 'object',
  properties: {
    headline: { type: 'string' },
    subtitle: { type: 'string' },
    body: { type: 'string', description: '3 to 4 clean paragraphs separated by blank lines (\\n\\n).' },
    closingNote: { type: 'string' },
  },
  required: ['headline', 'subtitle', 'body', 'closingNote'],
};

export function buildExtractSchema(categories: string[]) {
  return {
    type: 'object',
    properties: {
      records: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            date: { type: 'string', description: 'YYYY-MM-DD (infer reasonable date in the target year if partial).' },
            title: { type: 'string', description: 'Short descriptive title (4-9 words).' },
            category: { type: 'string', enum: categories },
            summary: { type: 'string', description: 'Concise factual summary preserving details and tradeoffs.' },
            source: { type: 'string', description: 'Inferred source like Notes, Email, Postmortem, Journal, Review.' },
            tone: { type: 'string', enum: ['positive', 'mixed', 'challenging', 'neutral'] },
            sensitive: { type: 'boolean', description: 'True if entry mentions private health, compensation, HR, personal conflicts, or confidential client info.' },
            metrics: { type: 'string', description: 'Any explicit number/metric mentioned, or empty string.' },
          },
          required: ['date', 'title', 'category', 'summary', 'source', 'tone', 'sensitive', 'metrics'],
        },
      },
    },
    required: ['records'],
  };
}
