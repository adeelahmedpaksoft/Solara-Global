import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { env } from '../config';
import { audit } from '../lib/audit';
import { HttpError } from '../lib/errors';
import { button, emailLayout, sendMail } from '../lib/mailer';
import { clearSession, createOneTimeToken, hashToken, issueSession, verifyRefresh } from '../lib/tokens';
import { requireAuth } from '../middleware/auth';
import { User } from '../models';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false });

const publicUser = (u: InstanceType<typeof User>) => ({
  id: u.id as string,
  name: u.name,
  email: u.email,
  role: u.role as 'investor' | 'admin',
  phone: u.phone ?? null,
  country: u.country ?? null,
});

const passwordRule = z
  .string()
  .min(10, 'Password must be at least 10 characters')
  .regex(/[a-zA-Z]/, 'Password needs a letter')
  .regex(/[0-9]/, 'Password needs a number');

router.post('/login', limiter, async (req, res) => {
  const { email, password } = z.object({ email: z.email(), password: z.string().min(1) }).parse(req.body);
  const user = await User.findOne({ email: email.toLowerCase() });
  const actor = { id: user?.id, email };
  const fail = async () => {
    await audit(req, 'login_failed', {}, actor);
    return res.status(401).json({ error: 'Invalid email or password' });
  };
  if (!user || !user.passwordHash) return fail();
  if (user.lockUntil && user.lockUntil > new Date()) {
    return res.status(423).json({ error: 'Too many attempts. Account locked for 15 minutes.' });
  }
  if (user.status !== 'active') return res.status(403).json({ error: 'This account has been suspended. Please contact support.' });

  if (!(await bcrypt.compare(password, user.passwordHash))) {
    user.failedLogins += 1;
    if (user.failedLogins >= 5) {
      user.failedLogins = 0;
      user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      await audit(req, 'account_locked', {}, actor);
    }
    await user.save();
    return fail();
  }
  user.failedLogins = 0;
  user.lockUntil = undefined;
  user.lastLoginAt = new Date();
  await user.save();
  const tokens = issueSession(res, user.id, user.role as 'investor' | 'admin');
  await audit(req, 'login_success', {}, actor);
  res.json({ user: publicUser(user), ...tokens });
});

router.post('/refresh', async (req, res) => {
  const token: string | undefined = req.cookies?.refresh_token ?? req.body?.refreshToken;
  if (!token) return res.status(401).json({ error: 'No refresh token' });
  try {
    const payload = verifyRefresh(token);
    const user = await User.findById(payload.sub);
    if (!user || user.status !== 'active') throw new Error('inactive');
    const tokens = issueSession(res, user.id, user.role as 'investor' | 'admin');
    res.json({ user: publicUser(user), ...tokens });
  } catch {
    clearSession(res);
    res.status(401).json({ error: 'Session expired' });
  }
});

router.post('/logout', async (req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.auth!.id);
  if (!user || user.status !== 'active') throw new HttpError(401, 'Not authenticated');
  res.json({ user: publicUser(user) });
});

/** Used for the first-time "create your password" link and for password resets. */
router.post('/set-password', limiter, async (req, res) => {
  const body = z.object({ email: z.email(), token: z.string().min(20), password: passwordRule }).parse(req.body);
  const user = await User.findOne({
    email: body.email.toLowerCase(),
    setupTokenHash: hashToken(body.token),
    setupTokenExpires: { $gt: new Date() },
  });
  if (!user) throw new HttpError(400, 'This link is invalid or has expired. Please request a new one.');
  user.passwordHash = await bcrypt.hash(body.password, 12);
  user.setupTokenHash = undefined;
  user.setupTokenExpires = undefined;
  user.failedLogins = 0;
  user.lockUntil = undefined;
  user.lastLoginAt = new Date();
  await user.save();
  await audit(req, 'password_set', {}, { id: user.id, email: user.email });
  const tokens = issueSession(res, user.id, user.role as 'investor' | 'admin');
  res.json({ user: publicUser(user), ...tokens });
});

router.post('/forgot-password', limiter, async (req, res) => {
  const { email } = z.object({ email: z.email() }).parse(req.body);
  const user = await User.findOne({ email: email.toLowerCase(), status: 'active' });
  if (user) {
    const t = createOneTimeToken();
    user.setupTokenHash = t.hash;
    user.setupTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();
    const link = `${env.WEB_URL}/set-password?email=${encodeURIComponent(user.email)}&token=${t.token}`;
    await sendMail({
      to: user.email,
      subject: 'Reset your Solara Global password',
      html: emailLayout('Reset your password', `<p>Use the button below to choose a new password. The link is valid for 1 hour.</p>${button(link, 'Choose a new password')}`),
      text: `Reset your password: ${link}`,
    });
    await audit(req, 'password_reset_requested', {}, { id: user.id, email: user.email });
  }
  // Always the same answer so nobody can discover which emails are registered.
  res.json({ ok: true });
});

export default router;
