export type WorkspaceMode = 'personal' | 'team';

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
}

export type RecordCategory =
  | 'Work'
  | 'Health'
  | 'Learning'
  | 'Relationships'
  | 'Finances'
  | 'Launches'
  | 'Incidents'
  | 'Architecture'
  | 'Hiring'
  | 'Culture'
  | 'Other';

export type SentimentTone = 'positive' | 'mixed' | 'challenging' | 'neutral';

export interface YearRecord {
  id: string; // e.g., R01, R02
  date: string; // YYYY-MM-DD
  title: string;
  category: string;
  summary: string;
  source: string; // e.g., Journal, Performance Note, Postmortem, Calendar, Retro
  energy?: number; // 1–5 optional quantitative score
  tone: SentimentTone;
  sensitive: boolean;
  excluded: boolean;
  metrics?: string; // Optional concise metric note, e.g. "p95 latency -32%"
}

export interface ChallengeRevision {
  id: string;
  timestamp: string;
  userChallenge: string;
  originalStatement: string;
  revisedStatement: string;
  reasoning: string;
  whatStillHolds: string;
  updatedCitations: string[];
  stance: 'revised' | 'refined' | 'upheld';
}

export interface ThemeInsight {
  id: string;
  title: string;
  summary: string;
  evidenceNote: string;
  citations: string[];
  confidence: 'strong' | 'moderate' | 'tentative';
  revisions?: ChallengeRevision[];
}

export interface TurningPoint {
  id: string;
  date: string;
  title: string;
  whatChanged: string;
  impact: string;
  citations: string[];
  revisions?: ChallengeRevision[];
}

export interface TensionInsight {
  id: string;
  title: string;
  observation: string;
  whyItMatters: string;
  suggestedQuestion: string;
  citations: string[];
  revisions?: ChallengeRevision[];
}

export type PlanBucket = 'Start' | 'Keep' | 'Stop';
export type PlanQuarter = 'Q1' | 'Q2' | 'Q3' | 'Q4';
export type PlanStatus = 'Planned' | 'In Progress' | 'Done';

export interface PlanCommitment {
  id: string;
  bucket: PlanBucket;
  quarter: PlanQuarter;
  title: string;
  rationale: string;
  checkInMetric: string;
  domain: string;
  status: PlanStatus;
  linkedCitations: string[];
  linkedInsightTitle?: string;
}

export interface StoryDraft {
  audience: 'personal' | 'team' | 'manager' | 'public';
  tone: 'candid' | 'editorial' | 'concise' | 'grateful';
  headline: string;
  subtitle: string;
  body: string;
  closingNote: string;
  generatedAt?: string;
}

export interface ReviewAnalysis {
  yearLabel: string;
  subjectName: string;
  mode: WorkspaceMode;
  generatedAt: string;
  headline: string;
  thesis: string;
  executiveNarrative: string[];
  evidenceCoverageNote: string;
  themes: ThemeInsight[];
  turningPoints: TurningPoint[];
  tensions: TensionInsight[];
  blindSpots: string[];
  recommendedCommitments: PlanCommitment[];
  storyDraft: StoryDraft;
}

export interface QAMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: string[];
  evidenceGap?: string;
  followUpSuggestions?: string[];
  timestamp: string;
}

export interface PrivacySettings {
  excludeSensitiveRecords: boolean;
  redactAmounts: boolean;
  redactEmailsAndUrls: boolean;
  redactInternalCodes: boolean;
  customTerms: string; // comma-separated names/clients/projects
}

export interface ReflectionWorkspace {
  id: string;
  name: string;
  yearLabel: string;
  mode: WorkspaceMode;
  focusPrompt: string;
  isSample: boolean;
  records: YearRecord[];
  analysis: ReviewAnalysis | null;
  qaHistory: QAMessage[];
  plan: PlanCommitment[];
  story: StoryDraft;
  privacy: PrivacySettings;
  updatedAt: string;
}
