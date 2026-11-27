import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { env } from '../config';
import { emailLayout, sendMail } from '../lib/mailer';
import { Message } from '../models';

const router = Router();
const limiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

router.post('/', limiter, async (req, res) => {
  const body = z
    .object({
      name: z.string().trim().min(2).max(100),
      email: z.email(),
      subject: z.string().trim().max(150).optional(),
      message: z.string().trim().min(10, 'Please write a little more').max(5000),
    })
    .parse(req.body);
  await Message.create(body);
  if (env.ADMIN_NOTIFY_EMAIL) {
    const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
    await sendMail({
      to: env.ADMIN_NOTIFY_EMAIL,
      subject: `Website enquiry: ${body.subject || 'No subject'}`,
      html: emailLayout('New website enquiry', `<p><strong>${esc(body.name)}</strong> (${esc(body.email)})</p><p>${esc(body.message).replace(/\n/g, '<br>')}</p>`),
    });
  }
  res.json({ ok: true });
});

export default router;
