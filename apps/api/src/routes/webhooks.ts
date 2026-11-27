import { Router } from 'express';
import type Stripe from 'stripe';
import { env } from '../config';
import { fulfillFromStripeSession } from '../lib/fulfill';
import { stripe } from '../lib/stripe';
import { Investment } from '../models';

const router = Router();

/** Mounted with express.raw() so Stripe's signature can be verified. */
router.post('/', async (req, res) => {
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) return res.status(503).send('Stripe is not configured');
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, String(req.headers['stripe-signature']), env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return res.status(400).send('Invalid signature');
  }
  const session = event.data.object as Stripe.Checkout.Session;
  switch (event.type) {
    case 'checkout.session.completed': // card = paid now; ACH = still processing, handled below when it clears
    case 'checkout.session.async_payment_succeeded':
      await fulfillFromStripeSession(session.id);
      break;
    case 'checkout.session.async_payment_failed':
    case 'checkout.session.expired':
      await Investment.updateOne({ stripeSessionId: session.id, status: 'pending' }, { $set: { status: 'failed' } });
      break;
  }
  res.json({ received: true });
});

export default router;
