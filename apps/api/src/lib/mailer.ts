import nodemailer from 'nodemailer';
import { env } from '../config';

const transport = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : null;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function emailLayout(title: string, bodyHtml: string) {
  return `<div style="font-family:Arial,sans-serif;background:#f4f6fb;padding:24px">
  <div style="max-width:560px;margin:auto;background:#fff;border-radius:12px;overflow:hidden">
    <div style="background:#0F2250;color:#fff;padding:20px 28px;font-size:20px;letter-spacing:3px">SOLARA <span style="color:#D9B45B">GLOBAL</span></div>
    <div style="padding:28px;color:#1b2540;line-height:1.6"><h2 style="margin-top:0">${esc(title)}</h2>${bodyHtml}</div>
    <div style="padding:16px 28px;background:#f4f6fb;color:#6b7691;font-size:12px">This is an automated message from Solara Global.</div>
  </div></div>`;
}

export const button = (href: string, label: string) =>
  `<p><a href="${href}" style="display:inline-block;background:#D9B45B;color:#0F2250;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">${esc(label)}</a></p>`;

export async function sendMail(opts: { to: string; subject: string; html: string; text?: string }) {
  if (!transport) {
    // Development fallback: print the email so you can copy links from the console.
    console.log(`\n📧  [DEV EMAIL] to: ${opts.to}\n    subject: ${opts.subject}\n    ${opts.text ?? opts.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}\n`);
    return;
  }
  try {
    await transport.sendMail({ from: env.MAIL_FROM, ...opts });
  } catch (err) {
    console.error('Email failed to send:', err);
  }
}
