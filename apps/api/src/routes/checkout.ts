import crypto from 'node:crypto';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { z } from 'zod';
import { env, isProd } from '../config';
import { audit } from '../lib/audit';
import { HttpError } from '../lib/errors';
import { fulfillFromStripeSession, fulfillInvestment } from '../lib/fulfill';
import { stripe, stripeEnabled } from '../lib/stripe';
import { Investment } from '../models';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });

/** Public settings the checkout page needs. */
router.get('/config', (_req, res) => {
  res.json({ minInvestment: env.MIN_INVESTMENT, currency: env.CURRENCY, demoMode: !stripeEnabled });
});

const checkoutSchema = z.object({
  amount: z.number().int('Enter a whole amount').min(env.MIN_INVESTMENT, `Minimum investment is ${env.MIN_INVESTMENT}`).max(10_000_000),
  investor: z.object({
    fullName: z.string().trim().min(2, 'Full name is required'),
    email: z.email('Enter a valid email'),
    phone: z.string().trim().min(5, 'Phone number is required'),
    country: z.string().trim().min(2, 'Country is required'),
    address: z.string().trim().min(5, 'Address is required'),
  }),
  legal: z.object({
    terms: z.literal(true, 'You must accept the Terms of Investment'),
    risk: z.literal(true, 'You must accept the Risk Disclosure'),
    accuracy: z.literal(true, 'You must confirm your information is accurate'),
    signatureName: z.string().trim().min(2, 'Type your full name to sign'),
  }),
});

router.post('/', limiter, async (req, res) => {
  const data = checkoutSchema.parse(req.body);
  if (data.legal.signatureName.toLowerCase() !== data.investor.fullName.toLowerCase()) {
    throw new HttpError(400, 'Your electronic signature must match your full name exactly');
  }
  const reference = `SG-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const investment = await Investment.create({
    reference,
    amount: data.amount,
    currency: env.CURRENCY,
    investor: { ...data.investor, email: data.investor.email.toLowerCase() },
    legal: { ...data.legal, acceptedAt: new Date(), ip: req.ip },
  });
  await audit(req, 'checkout_started', { reference, amount: data.amount }, { email: data.investor.email });

  if (!stripe) {
    // DEMO MODE: no Stripe keys configured, so send the browser to a fake payment page.
    return res.json({ url: `${env.WEB_URL}/invest/demo?investmentId=${investment.id}`, demo: true });
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    allowed_payment_method_types: ['card', 'us_bank_account'],
    customer_email: data.investor.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: env.CURRENCY,
          unit_amount: data.amount * 100,
          product_data: { name: 'Solara Global investment', description: `Reference ${reference}` },
        },
      },
    ],
    metadata: { investmentId: investment.id, reference },
    payment_intent_data: { metadata: { investmentId: investment.id, reference } },
    success_url: `${env.WEB_URL}/invest/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.WEB_URL}/invest?cancelled=1`,
  });
  investment.stripeSessionId = session.id;
  await investment.save();
  res.json({ url: session.url, demo: false });
});

/** Success page polls this. It also fulfils the order itself if the webhook has not arrived yet. */
router.get('/status', async (req, res) => {
  const q = z.object({ session_id: z.string().optional(), investmentId: z.string().optional() }).parse(req.query);
  let inv = null;
  if (q.session_id) inv = await Investment.findOne({ stripeSessionId: q.session_id });
  else if (!stripe && q.investmentId && mongoose.isValidObjectId(q.investmentId)) inv = await Investment.findById(q.investmentId);
  if (!inv) throw new HttpError(404, 'Investment not found');

  if (inv.status === 'pending' && stripe && inv.stripeSessionId) {
    const result = await fulfillFromStripeSession(inv.stripeSessionId);
    if (result?.paid && result.investment) inv = result.investment;
  }
  res.json({ status: inv.status, reference: inv.reference, amount: inv.amount, currency: inv.currency });
});

/** Demo-only "pay" button. Disabled when Stripe is configured or in production. */
router.post('/demo/:id/complete', async (req, res) => {
  if (stripe || isProd) throw new HttpError(403, 'Demo payments are disabled');
  const id = String(req.params.id);
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Investment not found');
  const inv = await fulfillInvestment(id, { method: 'demo' });
  if (!inv) throw new HttpError(404, 'Investment not found');
  res.json({ status: inv.status, reference: inv.reference });
});

export default router;
