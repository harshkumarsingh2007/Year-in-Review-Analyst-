import type { SentimentTone } from '../types';

export interface RecordDraft {
  date: string;
  title: string;
  category: string;
  source: string;
  tone: SentimentTone;
  energy: string;
  metrics: string;
  summary: string;
  sensitive: boolean;
}

export function validateRecordDraft(draft: RecordDraft): string | null {
  if (!draft.title.trim() || !draft.summary.trim()) {
    return 'Enter both a title and summary note.';
  }
  return null;
}

export function validatePasteText(rawPaste: string): string | null {
  if (rawPaste.trim().length < 20) {
    return 'Paste at least a few lines of notes to extract dated entries.';
  }
  return null;
}

export function validateChallengeText(challengeInput: string): string | null {
  if (!challengeInput.trim()) {
    return 'Describe what feels inaccurate or missing before submitting.';
  }
  return null;
}

export function validateCommitmentTitle(title: string): string | null {
  if (!title.trim()) {
    return 'Enter a commitment title.';
  }
  return null;
}

export function slugifyWorkspaceName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'review';
}

export function normalizePhoneNumber(countryCode: string, localPhone: string): string {
  const ccDigits = countryCode.replace(/\D/g, '');
  const localDigits = localPhone.replace(/\D/g, '');
  if (!localDigits) return '';
  return `+${ccDigits}${localDigits}`;
}

export function validateFullName(name: string): string | null {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  if (trimmed.length < 2 || trimmed.length > 80) {
    return 'Enter your full name (2 to 80 characters).';
  }
  return null;
}

export function validatePhoneNumber(countryCode: string, localPhone: string): string | null {
  const normalized = normalizePhoneNumber(countryCode, localPhone);
  const digits = normalized.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return 'Enter a valid phone number (7 to 15 digits total).';
  }
  return null;
}

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 4) return phone;
  return `${phone.slice(0, Math.max(0, phone.length - 4)).replace(/(\+\d{1,3})(\d+)/, '$1 $2')} ${digits.slice(-4)}`.replace(/\s+/g, ' ').trim();
}
