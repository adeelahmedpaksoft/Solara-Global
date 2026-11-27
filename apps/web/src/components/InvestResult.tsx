'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { money } from '@/lib/format';

interface Status { status: 'pending' | 'paid' | 'failed' | 'refunded'; reference: string; amount: number; currency: string }

/** /invest/success: reads ?session_id (Stripe) or ?investmentId (demo) and waits for the payment to be confirmed. */
export function InvestSuccess() {
  const params = useSearchParams();
  const qs = params.get('session_id') ? `session_id=${encodeURIComponent(params.get('session_id')!)}` : `investmentId=${encodeURIComponent(params.get('investmentId') ?? '')}`;
  const [data, setData] = useState<Status | null>(null);
  const [error, setError] = useState('');
  const tries = useRef(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const s = await api<Status>(`/checkout/status?${qs}`);
        setData(s);
        if (s.status === 'pending' && tries.current++ < 8) timer = setTimeout(poll, 3000);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not check your payment');
      }
    };
    poll();
    return () => clearTimeout(timer);
  }, [qs]);

  return (
    <div className="container-x flex min-h-[60vh] items-center justify-center py-20">
      <div className="card max-w-xl text-center !p-10">
        {error ? (
          <><XCircle className="mx-auto text-red-500" size={52} /><h1 className="mt-4 font-serif text-4xl text-navy-900">We could not find your payment</h1><p className="mt-3 text-navy-600">{error}</p></>
        ) : !data ? (
          <><Loader2 className="mx-auto animate-spin text-gold-600" size={44} /><p className="mt-4 text-navy-600">Confirming your payment…</p></>
        ) : data.status === 'paid' ? (
          <>
            <CheckCircle2 className="mx-auto text-emerald-600" size={56} />
            <h1 className="mt-4 font-serif text-4xl text-navy-900">Thank you for investing</h1>
            <p className="mt-3 text-navy-600">We have received <strong>{money(data.amount, data.currency)}</strong> (reference <strong>{data.reference}</strong>).</p>
            <p className="mt-3 text-navy-600">Your investor portal has been created. <strong>Check your email</strong> for a secure link to set your password. Your signed agreement is already waiting in your Document Center.</p>
            <Link href="/login" className="btn btn-gold mt-7">Go to investor login</Link>
          </>
        ) : data.status === 'pending' ? (
          <>
            <Clock className="mx-auto text-amber-500" size={52} />
            <h1 className="mt-4 font-serif text-4xl text-navy-900">Payment processing</h1>
            <p className="mt-3 text-navy-600">Your payment (reference <strong>{data.reference}</strong>) is still being processed. Bank transfers can take a few business days. As soon as it is confirmed, we will email you your portal access. You can safely close this page.</p>
          </>
        ) : (
          <>
            <XCircle className="mx-auto text-red-500" size={52} />
            <h1 className="mt-4 font-serif text-4xl text-navy-900">Payment not completed</h1>
            <p className="mt-3 text-navy-600">Your payment was not completed and you have not been charged. You can try again at any time.</p>
            <Link href="/invest" className="btn btn-gold mt-7">Try again</Link>
          </>
        )}
      </div>
    </div>
  );
}

/** /invest/demo: stand-in for Stripe while no Stripe keys are configured (development only). */
export function InvestDemo() {
  const id = useSearchParams().get('investmentId');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function pay() {
    setBusy(true);
    setError('');
    try {
      await api(`/checkout/demo/${id}/complete`, { method: 'POST' });
      window.location.href = `/invest/success?investmentId=${id}`;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Demo payment failed');
      setBusy(false);
    }
  }

  return (
    <div className="container-x flex min-h-[60vh] items-center justify-center py-20">
      <div className="card max-w-lg text-center !p-10">
        <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800">Demo payment page</span>
        <h1 className="mt-4 font-serif text-4xl text-navy-900">Simulated Stripe checkout</h1>
        <p className="mt-3 text-navy-600">No Stripe keys are configured, so no real payment is taken. Click below to simulate a successful payment and see the full flow: account creation, signed agreement and welcome email.</p>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <button onClick={pay} disabled={busy || !id} className="btn btn-gold mt-7">{busy ? 'Processing…' : 'Simulate successful payment'}</button>
        <p className="mt-4 text-xs text-navy-400">The set-password email is printed in the API terminal while SMTP is not configured.</p>
      </div>
    </div>
  );
}
