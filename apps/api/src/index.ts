import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { env, isProd } from './config';
import { stripeEnabled } from './lib/stripe';
import { errorHandler, notFound } from './middleware/error';
import adminRoutes from './routes/admin';
import authRoutes from './routes/auth';
import checkoutRoutes from './routes/checkout';
import contactRoutes from './routes/contact';
import filesRoutes from './routes/files';
import portalRoutes from './routes/portal';
import webhookRoutes from './routes/webhooks';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.WEB_URL, credentials: true }));

// Stripe needs the raw body, so this must come BEFORE express.json()
app.use('/api/webhooks/stripe', express.raw({ type: 'application/json' }), webhookRoutes);

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: true, legacyHeaders: false }));

app.get('/api/health', (_req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1, stripe: stripeEnabled }));
app.use('/api/auth', authRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/portal', portalRoutes);
app.use('/api/files', filesRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

async function main() {
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  app.listen(env.PORT, () => {
    console.log(`\n✅ Solara API running on http://localhost:${env.PORT}  (${isProd ? 'production' : 'development'})`);
    console.log(`   MongoDB connected · Stripe ${stripeEnabled ? 'LIVE' : 'not configured → using DEMO payment page'}\n`);
  });
}

main().catch((err) => {
  console.error('\n❌ Could not start the API:', err.message);
  if (/ECONNREFUSED|ServerSelection/i.test(String(err.message))) {
    console.error('   MongoDB is not reachable at', env.MONGODB_URI, '\n   Start MongoDB (or put an Atlas URI in apps/api/.env) and try again.\n');
  }
  process.exit(1);
});
