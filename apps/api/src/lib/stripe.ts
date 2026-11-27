import Stripe from 'stripe';
import { env } from '../config';

export const stripe = env.STRIPE_SECRET_KEY ? new Stripe(env.STRIPE_SECRET_KEY) : null;
export const stripeEnabled = Boolean(stripe);
