import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
}

interface TokenPayload {
  sub: string;
  name: string;
  phone: string;
  iat: number;
  exp: number;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
}

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const usersByPhone = new Map<string, AuthUser>();
const usersById = new Map<string, AuthUser>();

export function normalizePhone(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  return hasPlus ? `+${digits}` : `+${digits}`;
}

export function validatePhoneInput(raw: unknown): { ok: true; phone: string } | { ok: false; error: string } {
  const phone = normalizePhone(raw);
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return { ok: false, error: 'Enter a valid phone number with 7 to 15 digits.' };
  }
  return { ok: true, phone };
}

export function validateNameInput(raw: unknown): { ok: true; name: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Enter your full name.' };
  }
  const name = raw.trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 80) {
    return { ok: false, error: 'Name must be between 2 and 80 characters.' };
  }
  return { ok: true, name };
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function signDigest(data: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
}

export function signToken(user: AuthUser): string {
  const now = Date.now();
  const payload: TokenPayload = {
    sub: user.id,
    name: user.name,
    phone: user.phone,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const signature = signDigest(encoded);
  return `${encoded}.${signature}`;
}

export function verifyToken(token: string): AuthUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = signDigest(encoded);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encoded)) as Partial<TokenPayload>;
    if (
      typeof payload.sub !== 'string' ||
      typeof payload.name !== 'string' ||
      typeof payload.phone !== 'string' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > payload.exp) return null;

    const existing = usersById.get(payload.sub);
    if (existing) return existing;

    return {
      id: payload.sub,
      name: payload.name,
      phone: payload.phone,
      createdAt: new Date(payload.iat || Date.now()).toISOString(),
    };
  } catch {
    return null;
  }
}

export function signupUser(
  rawName: unknown,
  rawPhone: unknown
): { ok: true; user: AuthUser; token: string } | { ok: false; status: number; error: string } {
  const nameCheck = validateNameInput(rawName);
  if (!nameCheck.ok) return { ok: false, status: 400, error: nameCheck.error };

  const phoneCheck = validatePhoneInput(rawPhone);
  if (!phoneCheck.ok) return { ok: false, status: 400, error: phoneCheck.error };

  if (usersByPhone.has(phoneCheck.phone)) {
    return {
      ok: false,
      status: 409,
      error: 'An account with this phone number already exists. Please log in instead.',
    };
  }

  const user: AuthUser = {
    id: `usr-${crypto.randomUUID()}`,
    name: nameCheck.name,
    phone: phoneCheck.phone,
    createdAt: new Date().toISOString(),
  };

  usersByPhone.set(user.phone, user);
  usersById.set(user.id, user);

  return { ok: true, user, token: signToken(user) };
}

export function loginUser(
  rawPhone: unknown,
  rawName?: unknown
): { ok: true; user: AuthUser; token: string } | { ok: false; status: number; error: string } {
  const phoneCheck = validatePhoneInput(rawPhone);
  if (!phoneCheck.ok) return { ok: false, status: 400, error: phoneCheck.error };

  const existing = usersByPhone.get(phoneCheck.phone);
  if (!existing) {
    return {
      ok: false,
      status: 404,
      error: 'No account found for this phone number. Please sign up first.',
    };
  }

  if (typeof rawName === 'string' && rawName.trim().length > 0) {
    const normalizedInput = rawName.trim().replace(/\s+/g, ' ').toLowerCase();
    if (normalizedInput !== existing.name.toLowerCase()) {
      return {
        ok: false,
        status: 401,
        error: 'The name does not match this phone number.',
      };
    }
  }

  return { ok: true, user: existing, token: signToken(existing) };
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const user = verifyToken(token);
  if (!user) {
    res.status(401).json({ error: 'Your session has expired. Please log in again.' });
    return;
  }
  req.user = user;
  next();
}

export function resetAuthStoreForTests(): void {
  usersByPhone.clear();
  usersById.clear();
}
