import type { PrivacySettings, YearRecord } from '../types';

export interface RedactionResult {
  text: string;
  replacements: number;
  byRule: {
    amounts: number;
    emailsAndUrls: number;
    internalCodes: number;
    customTerms: number;
  };
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function getCustomTermList(customTerms: string): string[] {
  return customTerms
    .split(',')
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

export function applyRedactions(input: string, settings: PrivacySettings): RedactionResult {
  let text = input || '';
  const byRule = {
    amounts: 0,
    emailsAndUrls: 0,
    internalCodes: 0,
    customTerms: 0,
  };

  if (settings.redactAmounts) {
    const amountRegex = /\$\s?\d[\d,.]*(?:\s?[kKmMbB])?/g;
    text = text.replace(amountRegex, () => {
      byRule.amounts += 1;
      return '[amount]';
    });
  }

  if (settings.redactEmailsAndUrls) {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const urlRegex = /https?:\/\/[^\s)]+/g;
    text = text.replace(emailRegex, () => {
      byRule.emailsAndUrls += 1;
      return '[email]';
    });
    text = text.replace(urlRegex, () => {
      byRule.emailsAndUrls += 1;
      return '[link]';
    });
  }

  if (settings.redactInternalCodes) {
    const codeRegex = /\b(?:ACME|CLIENT|PROJ|REQ|INC|RFC|JIRA|TKT|OPS)-[A-Z0-9]{2,}\b/g;
    text = text.replace(codeRegex, () => {
      byRule.internalCodes += 1;
      return '[internal ref]';
    });
  }

  const terms = getCustomTermList(settings.customTerms);
  for (const term of terms) {
    const termRegex = new RegExp(`\\b${escapeRegExp(term)}\\b`, 'gi');
    text = text.replace(termRegex, () => {
      byRule.customTerms += 1;
      return '[redacted]';
    });
  }

  return {
    text,
    replacements: byRule.amounts + byRule.emailsAndUrls + byRule.internalCodes + byRule.customTerms,
    byRule,
  };
}

export function getPrivacySummary(records: YearRecord[], settings: PrivacySettings) {
  const included = records.filter((r) => !r.excluded);
  const sensitiveIncluded = included.filter((r) => r.sensitive);
  const shareableRecords = settings.excludeSensitiveRecords
    ? included.filter((r) => !r.sensitive)
    : included;

  return {
    totalRecords: records.length,
    includedCount: included.length,
    excludedCount: records.length - included.length,
    sensitiveCount: sensitiveIncluded.length,
    withheldForStory: settings.excludeSensitiveRecords ? sensitiveIncluded.length : 0,
    shareableCount: shareableRecords.length,
  };
}
