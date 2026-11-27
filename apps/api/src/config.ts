import 'dotenv/config';
import path from 'node:path';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().default(4000),
  WEB_URL: z.string().default('http://localhost:3000'),
  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/solara_global'),
  JWT_ACCESS_SECRET: z.string().min(16).default('dev-access-secret-change-me-before-production'),
  JWT_REFRESH_SECRET: z.string().min(16).default('dev-refresh-secret-change-me-before-production'),
  ADMIN_EMAIL: z.string().default('admin@example.com'),
  ADMIN_PASSWORD: z.string().default('ChangeMe!12345'),
  MIN_INVESTMENT: z.coerce.number().int().positive().default(1000),
  CURRENCY: z.string().default('usd'),
  STRIPE_SECRET_KEY: z.string().default(''),
  STRIPE_WEBHOOK_SECRET: z.string().default(''),
  SMTP_HOST: z.string().default(''),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().default(''),
  SMTP_PASS: z.string().default(''),
  MAIL_FROM: z.string().default('Solara Global <no-reply@example.com>'),
  ADMIN_NOTIFY_EMAIL: z.string().default(''),
  UPLOAD_DIR: z.string().default('uploads'),
});

export const env = schema.parse(process.env);
export const isProd = env.NODE_ENV === 'production';
export const UPLOAD_ROOT = path.resolve(process.cwd(), env.UPLOAD_DIR);

if (isProd && (env.JWT_ACCESS_SECRET.startsWith('dev-') || env.JWT_REFRESH_SECRET.startsWith('dev-'))) {
  throw new Error('Set strong JWT_ACCESS_SECRET and JWT_REFRESH_SECRET before running in production.');
}
