'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { CreditCard, Landmark, Lock, ShieldCheck } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { money } from '@/lib/format';
import { ErrorBox } from './ui';

interface Config { minInvestment: number; currency: string; demoMode: boolean }
const PRESETS = [1000, 5000, 10000, 25000, 50000];

const empty = { fullName: '', email: '', phone: '', country: '', address: '' };

type InvKey = keyof typeof empty;

function Field({ id, label, type = 'text', autoComplete, value, onChange, error }: { id: InvKey; label: string; type?: string; autoComplete?: string; value: string; onChange: (v: string) => void; error?: string }) {
  return (
    <div data-error={Boolean(error)}>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} type={type} autoComplete={autoComplete} className="input" value={value} onChange={(e) => onChange(e.target.value)} />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function CheckRow({ checked, onChange, error, children }: { checked: boolean; onChange: (v: boolean) => void; error?: string; children: React.ReactNode }) {
  return (
    <div data-error={Boolean(error)}>
      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-navy-700">
        <input type="checkbox" className="mt-1 h-4 w-4 accent-[#B98C34]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span>{children}</span>
      </label>
      {error && <p className="field-error ml-7">{error}</p>}
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="card !p-7">
      <h2 className="flex items-center gap-3 font-serif text-3xl text-navy-900">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-navy-800 font-sans text-sm font-semibold text-gold-300">{n}</span>
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function CheckoutForm() {
  const [cfg, setCfg] = useState<Config | null>(null);
  const [amount, setAmount] = useState('');
  const [inv, setInv] = useState(empty);
  const [legal, setLegal] = useState({ terms: false, risk: false, accuracy: false, signatureName: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    api<Config>('/checkout/config').then((c) => {
      setCfg(c);
      setAmount(String(Math.max(c.minInvestment, 5000)));
    }).catch(() => setServerError('Could not reach the server. Please try again shortly.'));
    setCancelled(new URLSearchParams(window.location.search).has('cancelled'));
  }, []);

  const amountNum = Number(amount.replace(/[^\d]/g, '')) || 0;
  const currency = cfg?.currency ?? 'usd';
  const min = cfg?.minInvestment ?? 1000;

  const clientErrors = useMemo(() => {
    const e: Record<string, string> = {};
    if (amountNum < min) e.amount = `The minimum investment is ${money(min, currency)}`;
    if (inv.fullName.trim().length < 2) e['investor.fullName'] = 'Full name is required';
    if (!/^\S+@\S+\.\S+$/.test(inv.email)) e['investor.email'] = 'Enter a valid email address';
    if (inv.phone.trim().length < 5) e['investor.phone'] = 'Phone number is required';
    if (inv.country.trim().length < 2) e['investor.country'] = 'Country is required';
    if (inv.address.trim().length < 5) e['investor.address'] = 'Address is required';
    if (!legal.terms) e['legal.terms'] = 'You must accept the Terms of Investment';
    if (!legal.risk) e['legal.risk'] = 'You must accept the Risk Disclosure';
    if (!legal.accuracy) e['legal.accuracy'] = 'Please confirm your information is accurate';
    if (!legal.signatureName.trim() || legal.signatureName.trim().toLowerCase() !== inv.fullName.trim().toLowerCase())
      e['legal.signatureName'] = 'Type your full name exactly as entered above to sign';
    return e;
  }, [amountNum, min, currency, inv, legal]);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError('');
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      document.querySelector('[data-error="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const r = await api<{ url: string }>('/checkout', { body: { amount: amountNum, investor: inv, legal } });
      window.location.href = r.url; // Stripe Checkout (or the demo payment page)
    } catch (err) {
      if (err instanceof ApiError && err.details?.length) setErrors(Object.fromEntries(err.details.map((d) => [d.path, d.message])));
      setServerError(err instanceof Error ? err.message : 'Something went wrong');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="container-x grid gap-8 py-14 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-6">
        {cancelled && <ErrorBox message="Payment was cancelled. You have not been charged. You can try again below." />}
        {cfg?.demoMode && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <strong>Demo mode:</strong> Stripe is not configured yet, so the payment step uses a simulated payment page. Add your Stripe keys in <code>apps/api/.env</code> to take real payments.
          </div>
        )}

        <Step n={1} title="Investment amount">
          <div data-error={Boolean(errors.amount)}>
            <div className="flex flex-wrap gap-2">
              {PRESETS.filter((p) => p >= min).map((p) => (
                <button type="button" key={p} onClick={() => setAmount(String(p))} className={`rounded-full border px-4 py-2 text-sm font-medium transition ${amountNum === p ? 'border-gold-500 bg-gold-50 text-gold-800' : 'border-navy-100 text-navy-600 hover:border-gold-400'}`}>
                  {money(p, currency)}
                </button>
              ))}
            </div>
            <label className="label mt-5" htmlFor="amount">Or enter an amount ({currency.toUpperCase()})</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-400">$</span>
              <input id="amount" inputMode="numeric" className="input pl-8 font-serif text-2xl" value={amountNum ? amountNum.toLocaleString('en-US') : ''} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <p className="mt-2 text-xs text-navy-400">Minimum investment: {money(min, currency)}</p>
            {errors.amount && <p className="field-error">{errors.amount}</p>}
          </div>
        </Step>

        <Step n={2} title="Investor details">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="fullName" label="Full legal name" autoComplete="name" value={inv.fullName} onChange={(v) => setInv({ ...inv, fullName: v })} error={errors['investor.fullName']} />
            <Field id="email" label="Email address" type="email" autoComplete="email" value={inv.email} onChange={(v) => setInv({ ...inv, email: v })} error={errors['investor.email']} />
            <Field id="phone" label="Phone / WhatsApp" type="tel" autoComplete="tel" value={inv.phone} onChange={(v) => setInv({ ...inv, phone: v })} error={errors['investor.phone']} />
            <Field id="country" label="Country" autoComplete="country-name" value={inv.country} onChange={(v) => setInv({ ...inv, country: v })} error={errors['investor.country']} />
            <div className="sm:col-span-2"><Field id="address" label="Residential address" autoComplete="street-address" value={inv.address} onChange={(v) => setInv({ ...inv, address: v })} error={errors['investor.address']} /></div>
          </div>
          <p className="mt-4 text-xs text-navy-400">Your portal account is created with this email address after your payment is confirmed.</p>
        </Step>

        <Step n={3} title="Legal confirmations">
          <div className="space-y-4">
            <CheckRow checked={legal.terms} onChange={(v) => setLegal({ ...legal, terms: v })} error={errors['legal.terms']}>I have read and accept the <Link href="/legal/terms" target="_blank" className="font-medium text-gold-700 underline">Terms of Investment</Link></CheckRow>
            <CheckRow checked={legal.risk} onChange={(v) => setLegal({ ...legal, risk: v })} error={errors['legal.risk']}>I have read and understand the <Link href="/legal/risk" target="_blank" className="font-medium text-gold-700 underline">Risk Disclosure</Link></CheckRow>
            <CheckRow checked={legal.accuracy} onChange={(v) => setLegal({ ...legal, accuracy: v })} error={errors['legal.accuracy']}>I confirm that the information I have provided is accurate and complete.</CheckRow>
            <div data-error={Boolean(errors['legal.signatureName'])} className="rounded-xl bg-navy-50/60 p-4">
              <label className="label" htmlFor="sig">Electronic signature</label>
              <input id="sig" className="input font-serif text-xl italic" placeholder="Type your full name to sign" value={legal.signatureName} onChange={(e) => setLegal({ ...legal, signatureName: e.target.value })} />
              {errors['legal.signatureName'] && <p className="field-error">{errors['legal.signatureName']}</p>}
              <p className="mt-2 text-xs text-navy-400">Your typed name acts as your signature on the investment agreement, which is saved to your portal.</p>
            </div>
          </div>
        </Step>

        <Step n={4} title="Payment">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-navy-100 p-4"><CreditCard className="mt-0.5 text-gold-600" /><div><p className="font-medium text-navy-900">Card</p><p className="text-sm text-navy-500">Debit or credit card, instant confirmation.</p></div></div>
            <div className="flex items-start gap-3 rounded-xl border border-navy-100 p-4"><Landmark className="mt-0.5 text-gold-600" /><div><p className="font-medium text-navy-900">Bank transfer (ACH)</p><p className="text-sm text-navy-500">US bank account; may take a few business days.</p></div></div>
          </div>
          <p className="mt-4 text-sm text-navy-500">You will choose your payment method on the next screen, securely hosted by Stripe.</p>
        </Step>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-3xl bg-hero p-8 text-white shadow-card">
          <h2 className="font-serif text-3xl">Summary</h2>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-white/65">Investment</dt><dd>{amountNum ? money(amountNum, currency) : '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-white/65">Fees</dt><dd>None</dd></div>
            <div className="flex justify-between border-t border-white/15 pt-4 text-lg"><dt>Total due today</dt><dd className="font-serif text-3xl text-gold-300">{amountNum ? money(amountNum, currency) : '—'}</dd></div>
          </dl>
          {serverError && <div className="mt-5"><ErrorBox message={serverError} /></div>}
          <button className="btn btn-gold mt-6 w-full py-3.5 text-base" disabled={submitting || !cfg}>
            <Lock size={16} /> {submitting ? 'Redirecting to payment…' : 'Continue to secure payment'}
          </button>
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-white/60"><ShieldCheck size={14} /> Payments processed by Stripe</p>
        </div>
      </aside>
    </form>
  );
}
