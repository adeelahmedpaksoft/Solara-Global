'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth, type User } from '@/lib/auth-context';
import { ErrorBox } from './ui';

function Shell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="bg-sky-fade px-6 py-20">
      <div className="mx-auto max-w-md">
        <div className="card !p-9">
          <img src="/logo-ring.svg" alt="" aria-hidden className="mx-auto mb-5 h-14 w-auto" />
          <h1 className="text-center font-serif text-4xl text-navy-900">{title}</h1>
          {subtitle && <p className="mt-2 text-center text-sm text-navy-500">{subtitle}</p>}
          <div className="mt-7">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function LoginForm() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get('next');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const go = (u: User) => router.replace(next && next.startsWith('/') ? next : u.role === 'admin' ? '/admin' : '/portal');
  useEffect(() => { if (!loading && user) go(user); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [loading, user]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try { go(await login(email, password)); } catch (err) { setError(err instanceof Error ? err.message : 'Login failed'); setBusy(false); }
  }

  return (
    <Shell title="Investor login" subtitle="Access your private investor portal">
      <form onSubmit={submit} className="space-y-5">
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" required autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {error && <ErrorBox message={error} />}
        <button className="btn btn-gold w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <div className="flex justify-between text-sm">
          <Link href="/forgot-password" className="text-gold-700 hover:underline">Forgot password?</Link>
          <Link href="/invest" className="text-navy-500 hover:underline">Not an investor yet?</Link>
        </div>
      </form>
    </Shell>
  );
}

export function SetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { setUser } = useAuth();
  const email = params.get('email') ?? '';
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError('The two passwords do not match');
    setBusy(true);
    setError('');
    try {
      const r = await api<{ user: User }>('/auth/set-password', { body: { email, token, password } });
      setUser(r.user);
      router.replace(r.user.role === 'admin' ? '/admin' : '/portal');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not set password'); setBusy(false); }
  }

  if (!email || !token) return <Shell title="Link not valid"><p className="text-center text-navy-600">This password link is incomplete. Open the link from your email again or <Link className="text-gold-700 underline" href="/forgot-password">request a new one</Link>.</p></Shell>;

  return (
    <Shell title="Create your password" subtitle={email}>
      <form onSubmit={submit} className="space-y-5">
        <div><label className="label" htmlFor="pw">New password</label><input id="pw" type="password" required minLength={10} autoComplete="new-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} /><p className="mt-1 text-xs text-navy-400">At least 10 characters, with a letter and a number.</p></div>
        <div><label className="label" htmlFor="pw2">Confirm password</label><input id="pw2" type="password" required autoComplete="new-password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
        {error && <ErrorBox message={error} />}
        <button className="btn btn-gold w-full" disabled={busy}>{busy ? 'Saving…' : 'Save password & sign in'}</button>
      </form>
    </Shell>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try { await api('/auth/forgot-password', { body: { email } }); setSent(true); } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong'); }
    setBusy(false);
  }

  return (
    <Shell title="Reset password" subtitle="We will email you a secure link">
      {sent ? (
        <p className="text-center text-navy-600">If an account exists for <strong>{email}</strong>, a reset link is on its way. It is valid for 1 hour.</p>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          {error && <ErrorBox message={error} />}
          <button className="btn btn-gold w-full" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
          <p className="text-center text-sm"><Link href="/login" className="text-gold-700 hover:underline">Back to login</Link></p>
        </form>
      )}
    </Shell>
  );
}
