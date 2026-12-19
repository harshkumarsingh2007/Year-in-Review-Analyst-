import { useCallback, useState } from 'react';
import type {
  ChallengeRevision,
  ReflectionWorkspace,
  ReviewAnalysis,
  StoryDraft,
  YearRecord,
} from '../types';

export interface AskPayload {
  question: string;
  records: YearRecord[];
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  analysisThesis: string;
  mode: ReflectionWorkspace['mode'];
}

export interface AskResponse {
  answer: string;
  citations?: string[];
  evidenceGap?: string;
  followUpSuggestions?: string[];
}

export interface ChallengePayload {
  claimType: 'theme' | 'turningPoint' | 'tension';
  claimTitle: string;
  currentStatement: string;
  currentCitations: string[];
  userChallenge: string;
  records: YearRecord[];
}

export interface StoryPayload {
  records: YearRecord[];
  analysisThesis: string;
  audience: StoryDraft['audience'];
  tone: StoryDraft['tone'];
  yearLabel: string;
  subjectName: string;
  excludeSensitive: boolean;
  redactionTerms: string[];
  planHighlights: string[];
}

export interface StoryResponse {
  headline: string;
  subtitle: string;
  body: string;
  closingNote: string;
  generatedAt?: string;
}

export interface ExtractPayload {
  rawText: string;
  yearLabel: string;
  mode: ReflectionWorkspace['mode'];
  existingCount: number;
}

async function postJson<T>(
  url: string,
  body: unknown,
  fallbackError: string,
  token: string | null
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || fallbackError);
  }
  return data;
}

export function useReviewApi(token: string | null) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [isSubmittingChallenge, setIsSubmittingChallenge] = useState(false);
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);

  const analyzeWorkspace = useCallback(
    async (workspace: ReflectionWorkspace) => {
      setIsAnalyzing(true);
      try {
        return await postJson<ReviewAnalysis>(
          '/api/analyze',
          {
            records: workspace.records,
            subjectName: workspace.name,
            yearLabel: workspace.yearLabel,
            mode: workspace.mode,
            focusPrompt: workspace.focusPrompt,
          },
          'Analysis failed.',
          token
        );
      } finally {
        setIsAnalyzing(false);
      }
    },
    [token]
  );

  const askAnalyst = useCallback(
    async (payload: AskPayload) => {
      setIsAsking(true);
      try {
        return await postJson<AskResponse>(
          '/api/ask',
          payload,
          'Could not answer question.',
          token
        );
      } finally {
        setIsAsking(false);
      }
    },
    [token]
  );

  const submitChallenge = useCallback(
    async (payload: ChallengePayload) => {
      setIsSubmittingChallenge(true);
      try {
        return await postJson<ChallengeRevision>(
          '/api/challenge',
          payload,
          'Could not evaluate challenge.',
          token
        );
      } finally {
        setIsSubmittingChallenge(false);
      }
    },
    [token]
  );

  const generateStory = useCallback(
    async (payload: StoryPayload) => {
      setIsGeneratingStory(true);
      try {
        return await postJson<StoryResponse>(
          '/api/story',
          payload,
          'Could not regenerate story.',
          token
        );
      } finally {
        setIsGeneratingStory(false);
      }
    },
    [token]
  );

  const extractRecords = useCallback(
    async (payload: ExtractPayload) => {
      setIsExtracting(true);
      try {
        const data = await postJson<{ records?: YearRecord[] }>(
          '/api/extract-records',
          payload,
          'Failed to extract records.',
          token
        );
        return Array.isArray(data.records) ? data.records : [];
      } finally {
        setIsExtracting(false);
      }
    },
    [token]
  );

  return {
    isAnalyzing,
    isAsking,
    isSubmittingChallenge,
    isGeneratingStory,
    isExtracting,
    analyzeWorkspace,
    askAnalyst,
    submitChallenge,
    generateStory,
    extractRecords,
  };
}
