import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/CheckoutForm';
import { PageHero } from '@/components/PageHero';

export const metadata: Metadata = { title: 'Invest Now' };

export default function InvestPage() {
  return (
    <>
      <PageHero eyebrow="Invest" title="Complete your investment" lead="Four short steps. Your private investor portal is created automatically once your payment is confirmed." />
      <div className="bg-sky-fade"><CheckoutForm /></div>
    </>
  );
}
