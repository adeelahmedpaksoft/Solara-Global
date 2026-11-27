'use client';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { date, money } from '@/lib/format';
import { Badge, Empty, ErrorBox, Loading, PageHeader } from '@/components/ui';

interface Investor { id: string; name: string; email: string; phone: string | null; country: string | null; status: string; hasPassword: boolean; lastLoginAt: string | null; createdAt: string; totalInvested: number; investmentCount: number }

export default function Investors() {
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const { data, error, loading, reload } = useApi<{ items: Investor[] }>(`/admin/investors${query ? `?q=${encodeURIComponent(query)}` : ''}`);
  const [actionError, setActionError] = useState('');

  async function toggle(i: Investor) {
    const next = i.status === 'active' ? 'suspended' : 'active';
    if (next === 'suspended' && !confirm(`Suspend ${i.name}? They will no longer be able to sign in.`)) return;
    try { await api(`/admin/investors/${i.id}`, { method: 'PATCH', body: { status: next } }); reload(); } catch (e) { setActionError(e instanceof Error ? e.message : 'Failed'); }
  }

  return (
    <>
      <PageHeader title="Manage Investors" subtitle="Accounts are created automatically after a confirmed payment." />
      <form onSubmit={(e) => { e.preventDefault(); setQuery(q.trim()); }} className="mb-6 flex max-w-md gap-2">
        <div className="relative flex-1"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-300" /><input className="input pl-10" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <button className="btn btn-navy">Search</button>
      </form>
      {actionError && <div className="mb-4"><ErrorBox message={actionError} /></div>}
      {loading ? <Loading /> : error || !data ? <ErrorBox message={error ?? 'Could not load investors'} /> : data.items.length === 0 ? <Empty title="No investors found" /> : (
        <div className="table-wrap">
          <table className="table min-w-[720px]">
            <thead><tr><th>Investor</th><th>Country</th><th>Investments</th><th>Total</th><th>Joined</th><th>Last login</th><th>Status</th><th /></tr></thead>
            <tbody>
              {data.items.map((i) => (
                <tr key={i.id}>
                  <td><p className="font-medium text-navy-900">{i.name}</p><p className="text-xs text-navy-400">{i.email}</p></td>
                  <td>{i.country ?? '—'}</td>
                  <td>{i.investmentCount}</td>
                  <td className="font-medium text-navy-900">{money(i.totalInvested)}</td>
                  <td>{date(i.createdAt)}</td>
                  <td>{i.hasPassword ? date(i.lastLoginAt) : <span className="text-amber-600">Password not set</span>}</td>
                  <td><Badge>{i.status}</Badge></td>
                  <td><button onClick={() => toggle(i)} className="btn btn-outline-dark btn-sm">{i.status === 'active' ? 'Suspend' : 'Reactivate'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
