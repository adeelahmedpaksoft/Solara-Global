'use client';
import { useApi } from '@/lib/use-api';
import { date, methodLabel, money } from '@/lib/format';
import { Badge, Empty, ErrorBox, Loading, PageHeader, StatCard } from '@/components/ui';
import { FileSignature } from 'lucide-react';

export interface InvestmentRow { id: string; reference: string; amount: number; currency: string; status: string; method: string | null; paidAt: string | null; createdAt: string; agreementId: string | null }

export default function InvestmentSummary() {
  const { data, error, loading } = useApi<{ items: InvestmentRow[] }>('/portal/investments');
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? 'Could not load investments'} />;
  const paid = data.items.filter((i) => i.status === 'paid');
  const total = paid.reduce((s, i) => s + i.amount, 0);

  return (
    <>
      <PageHeader title="Investment Summary" subtitle="Every investment made with this account." />
      <div className="mb-8 grid gap-5 sm:grid-cols-3">
        <StatCard label="Total invested" value={money(total, data.items[0]?.currency)} />
        <StatCard label="Confirmed investments" value={paid.length} />
        <StatCard label="Average investment" value={paid.length ? money(Math.round(total / paid.length), data.items[0]?.currency) : '—'} />
      </div>
      {data.items.length === 0 ? <Empty title="No investments yet" text="Your investments will appear here once your payment is confirmed." cta={{ href: '/invest', label: 'Invest now' }} /> : (
        <div className="grid gap-5 md:grid-cols-2">
          {data.items.map((i) => (
            <article key={i.id} className="card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">{i.reference}</p>
                  <p className="mt-2 font-serif text-4xl text-navy-900">{money(i.amount, i.currency)}</p>
                </div>
                <Badge>{i.status}</Badge>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-navy-100/70 pt-4 text-sm">
                <div><dt className="text-navy-400">Date</dt><dd className="text-navy-800">{date(i.paidAt ?? i.createdAt)}</dd></div>
                <div><dt className="text-navy-400">Method</dt><dd className="text-navy-800">{methodLabel(i.method)}</dd></div>
              </dl>
              {i.agreementId && <a href={`/api/files/document/${i.agreementId}`} className="btn btn-outline-dark btn-sm mt-5"><FileSignature size={14} /> Signed agreement</a>}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
