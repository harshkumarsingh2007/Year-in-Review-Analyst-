import { Router } from 'express';
import {
  type AuthedRequest,
  loginUser,
  requireAuth,
  signupUser,
} from '../services/authService.ts';

const router = Router();

router.post('/auth/signup', (req, res) => {
  const { name, phone } = (req.body ?? {}) as { name?: unknown; phone?: unknown };
  const result = signupUser(name, phone);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.status(201).json({ user: result.user, token: result.token });
});

router.post('/auth/login', (req, res) => {
  const { phone, name } = (req.body ?? {}) as { phone?: unknown; name?: unknown };
  const result = loginUser(phone, name);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.status(200).json({ user: result.user, token: result.token });
});

router.get('/auth/me', requireAuth, (req: AuthedRequest, res) => {
  res.status(200).json({ user: req.user });
});

router.post('/auth/logout', (_req, res) => {
  res.status(200).json({ ok: true });
});

export default router;
