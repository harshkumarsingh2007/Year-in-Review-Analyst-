import type { ReflectionWorkspace } from '../types';

export { PERSONAL_SAMPLE_WORKSPACE } from './personalSample';
export { TEAM_SAMPLE_WORKSPACE } from './teamSample';

export function createBlankWorkspace(
  name: string,
  mode: 'personal' | 'team',
  yearLabel: string
): ReflectionWorkspace {
  return {
    id: `ws-${Date.now()}`,
    name: name.trim() || (mode === 'team' ? 'Untitled Team' : 'My Year'),
    yearLabel: yearLabel.trim() || '2026',
    mode,
    focusPrompt: '',
    isSample: false,
    records: [],
    analysis: null,
    qaHistory: [],
    plan: [],
    story: {
      audience: mode === 'team' ? 'team' : 'public',
      tone: 'editorial',
      headline: '',
      subtitle: '',
      body: '',
      closingNote: '',
    },
    privacy: {
      excludeSensitiveRecords: true,
      redactAmounts: true,
      redactEmailsAndUrls: true,
      redactInternalCodes: true,
      customTerms: '',
    },
    updatedAt: new Date().toISOString(),
  };
}
