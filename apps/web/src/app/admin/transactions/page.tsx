'use client';
import { useState } from 'react';
import { useApi } from '@/lib/use-api';
import { dateTime, methodLabel, money } from '@/lib/format';
import { Badge, Empty, ErrorBox, Loading, PageHeader } from '@/components/ui';

interface Tx { id: string; reference: string; name: string; email: string; amount: number; currency: string; status: string; method: string | null; createdAt: string; paidAt: string | null }
const FILTERS = ['all', 'paid', 'pending', 'failed'] as const;

export default function Transactions() {
  const [f, setF] = useState<(typeof FILTERS)[number]>('all');
  const { data, error, loading } = useApi<{ items: Tx[] }>(`/admin/transactions${f === 'all' ? '' : `?status=${f}`}`);
  return (
    <>
      <PageHeader title="View Transactions" subtitle="Every checkout, including unfinished ones." />
      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((x) => (
          <button key={x} onClick={() => setF(x)} className={`rounded-full border px-4 py-2 text-sm font-medium capitalize transition ${f === x ? 'border-navy-800 bg-navy-800 text-white' : 'border-navy-100 bg-white text-navy-600 hover:border-navy-300'}`}>{x}</button>
        ))}
      </div>
      {loading ? <Loading /> : error || !data ? <ErrorBox message={error ?? 'Could not load transactions'} /> : data.items.length === 0 ? <Empty title="No transactions" /> : (
        <div className="table-wrap">
          <table className="table min-w-[720px]">
            <thead><tr><th>Reference</th><th>Investor</th><th>Amount</th><th>Method</th><th>Created</th><th>Paid</th><th>Status</th></tr></thead>
            <tbody>
              {data.items.map((t) => (
                <tr key={t.id}>
                  <td className="font-mono text-xs">{t.reference}</td>
                  <td><p className="font-medium text-navy-900">{t.name}</p><p className="text-xs text-navy-400">{t.email}</p></td>
                  <td className="font-medium text-navy-900">{money(t.amount, t.currency)}</td>
                  <td>{methodLabel(t.method)}</td>
                  <td>{dateTime(t.createdAt)}</td>
                  <td>{dateTime(t.paidAt)}</td>
                  <td><Badge>{t.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
