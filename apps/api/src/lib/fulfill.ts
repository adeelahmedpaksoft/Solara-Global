import type Stripe from 'stripe';
import { env } from '../config';
import { Investment, InvestorDocument, User } from '../models';
import { simplePdf } from './pdf';
import { saveBuffer } from './storage';
import { createOneTimeToken } from './tokens';
import { button, emailLayout, sendMail } from './mailer';
import { stripe } from './stripe';

export const money = (amount: number, currency = env.CURRENCY) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase(), maximumFractionDigits: 0 }).format(amount);

/**
 * Marks an investment as paid and (once only) creates the investor account,
 * the signed agreement PDF and the welcome / receipt email.
 * Safe to call repeatedly: the atomic status switch guarantees single fulfilment.
 */
export async function fulfillInvestment(investmentId: string, payment: { method?: string; paymentIntentId?: string } = {}) {
  const claimed = await Investment.findOneAndUpdate(
    { _id: investmentId, status: { $in: ['pending', 'failed'] } },
    { $set: { status: 'paid', paidAt: new Date(), method: payment.method, stripePaymentIntentId: payment.paymentIntentId } },
    { new: true },
  );
  if (!claimed) return Investment.findById(investmentId); // already fulfilled by another request

  const inv = claimed;
  const email = (inv.investor?.email ?? '').toLowerCase();

  // 1) find or create the investor account
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name: inv.investor?.fullName ?? 'Investor',
      email,
      phone: inv.investor?.phone ?? undefined,
      country: inv.investor?.country ?? undefined,
      address: inv.investor?.address ?? undefined,
      role: 'investor',
    });
  }
  inv.user = user._id;

  // 2) signed agreement PDF stored in the investor's private document area
  const pdfBytes = await simplePdf(`Investment Agreement ${inv.reference}`, [
    {
      heading: 'Parties',
      lines: [
        'Issuer: Solara Global (the "Company").',
        `Investor: ${inv.investor?.fullName} (${email}).`,
        `Address: ${inv.investor?.address}, ${inv.investor?.country}.`,
      ],
    },
    {
      heading: 'Investment',
      lines: [
        `Reference: ${inv.reference}`,
        `Amount: ${money(inv.amount, inv.currency ?? undefined)}`,
        `Payment method: ${payment.method ?? 'n/a'}`,
        `Date: ${new Date().toISOString().slice(0, 10)}`,
      ],
    },
    {
      heading: 'Acknowledgements given by the investor',
      lines: [
        '[x] I have read and accept the Terms of Investment.',
        '[x] I have read and understand the Risk Disclosure; investing involves risk, including loss of capital.',
        '[x] The information I provided is accurate and complete.',
      ],
    },
    {
      heading: 'Electronic signature',
      lines: [
        `Signed electronically by: ${inv.legal?.signatureName}`,
        `Signed at: ${inv.legal?.acceptedAt?.toISOString() ?? ''}   IP: ${inv.legal?.ip ?? 'n/a'}`,
        'TEMPLATE NOTICE: replace this text with the agreement wording approved by the Company\'s legal counsel.',
      ],
    },
  ]);
  const stored = saveBuffer('agreements', `${inv.reference}.pdf`, pdfBytes);
  const doc = await InvestorDocument.create({
    title: `Investment Agreement ${inv.reference}`,
    category: 'Agreement',
    kind: 'agreement',
    user: user._id,
    filePath: stored,
    originalName: `Investment-Agreement-${inv.reference}.pdf`,
    mimeType: 'application/pdf',
    size: pdfBytes.byteLength,
  });
  inv.agreement = doc._id;
  await inv.save();

  // 3) welcome / receipt email (with set-password link for brand-new accounts)
  let setup = '';
  if (!user.passwordHash) {
    const t = createOneTimeToken();
    user.setupTokenHash = t.hash;
    user.setupTokenExpires = t.expires;
    await user.save();
    const link = `${env.WEB_URL}/set-password?email=${encodeURIComponent(email)}&token=${t.token}`;
    setup = `<p>Your private investor portal is ready. Create your password to sign in (link valid for 48 hours):</p>${button(link, 'Create my password')}`;
  } else {
    setup = `<p>This investment has been added to your existing portal account.</p>${button(`${env.WEB_URL}/login`, 'Sign in to the portal')}`;
  }
  await sendMail({
    to: email,
    subject: `Investment received: ${inv.reference}`,
    html: emailLayout(
      'Thank you for your investment',
      `<p>Hello ${inv.investor?.fullName}, we have received your investment of <strong>${money(inv.amount, inv.currency ?? undefined)}</strong> (reference <strong>${inv.reference}</strong>).</p>${setup}<p>Your signed agreement is available in the Document Center of your portal.</p>`,
    ),
  });
  if (env.ADMIN_NOTIFY_EMAIL) {
    await sendMail({
      to: env.ADMIN_NOTIFY_EMAIL,
      subject: `New investment ${inv.reference}: ${money(inv.amount, inv.currency ?? undefined)}`,
      html: emailLayout('New investment', `<p>${inv.investor?.fullName} (${email}) invested ${money(inv.amount, inv.currency ?? undefined)}.</p>`),
    });
  }
  return inv;
}

/** Look at a Stripe Checkout Session and fulfil the investment if it is really paid. */
export async function fulfillFromStripeSession(sessionId: string) {
  if (!stripe) return null;
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['payment_intent.payment_method'] });
  const investmentId = session.metadata?.investmentId;
  if (!investmentId) return null;
  if (session.payment_status !== 'paid') return { paid: false as const, session };
  const pi = session.payment_intent as Stripe.PaymentIntent | null;
  const pm = pi?.payment_method as Stripe.PaymentMethod | null;
  const investment = await fulfillInvestment(investmentId, { method: pm?.type, paymentIntentId: pi?.id });
  return { paid: true as const, session, investment };
}
