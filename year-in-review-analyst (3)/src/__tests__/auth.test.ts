import { beforeEach, describe, expect, it } from 'vitest';
import {
  loginUser,
  normalizePhone,
  resetAuthStoreForTests,
  signToken,
  signupUser,
  validateNameInput,
  validatePhoneInput,
  verifyToken,
} from '../../server/services/authService.ts';
import {
  formatPhoneDisplay,
  normalizePhoneNumber,
  validateFullName,
  validatePhoneNumber,
} from '../utils/validation.ts';

describe('server authService', () => {
  beforeEach(() => {
    resetAuthStoreForTests();
  });

  it('normalizes and validates phone numbers and names', () => {
    expect(normalizePhone(' +91 98765-43210 ')).toBe('+919876543210');
    expect(validatePhoneInput('12345').ok).toBe(false);
    expect(validatePhoneInput('+91 98765 43210')).toEqual({ ok: true, phone: '+919876543210' });
    expect(validateNameInput('A').ok).toBe(false);
    expect(validateNameInput('  Aarav   Sharma ')).toEqual({ ok: true, name: 'Aarav Sharma' });
  });

  it('signs up a user, prevents duplicates, and verifies login', () => {
    const signup = signupUser('Aarav Sharma', '+91 98765 43210');
    expect(signup.ok).toBe(true);
    if (!signup.ok) return;

    const dup = signupUser('Someone Else', '+919876543210');
    expect(dup.ok).toBe(false);
    if (!dup.ok) expect(dup.status).toBe(409);

    const login = loginUser('+91 98765 43210');
    expect(login.ok).toBe(true);
    if (login.ok) expect(login.user.id).toBe(signup.user.id);

    const wrongName = loginUser('+91 98765 43210', 'Other Name');
    expect(wrongName.ok).toBe(false);
    if (!wrongName.ok) expect(wrongName.status).toBe(401);

    const missing = loginUser('+1 415 555 0100');
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.status).toBe(404);
  });

  it('signs and verifies Bearer tokens and rejects tampered tokens', () => {
    const signup = signupUser('Maya Lin', '+1 415 555 0199');
    expect(signup.ok).toBe(true);
    if (!signup.ok) return;

    const verified = verifyToken(signToken(signup.user));
    expect(verified?.id).toBe(signup.user.id);
    expect(verified?.name).toBe('Maya Lin');
    expect(verifyToken(`${signup.token}x`)).toBeNull();
    expect(verifyToken('invalid')).toBeNull();
  });
});

describe('client phone and name validation', () => {
  it('validates and formats phone numbers and names cleanly', () => {
    expect(normalizePhoneNumber('+91', '98765 43210')).toBe('+919876543210');
    expect(normalizePhoneNumber('+1', '   ')).toBe('');
    expect(validateFullName('A')).toBeTruthy();
    expect(validateFullName('Maya Lin')).toBeNull();
    expect(validatePhoneNumber('+91', '123')).toBeTruthy();
    expect(validatePhoneNumber('+91', '98765 43210')).toBeNull();
    expect(formatPhoneDisplay('+919876543210')).toContain('3210');
  });
});
