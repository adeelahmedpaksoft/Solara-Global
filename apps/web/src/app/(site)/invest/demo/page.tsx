import type { Metadata } from 'next';
import { Suspense } from 'react';
import { InvestDemo } from '@/components/InvestResult';

export const metadata: Metadata = { title: 'Demo payment' };

export default function DemoPage() {
  return <Suspense><InvestDemo /></Suspense>;
}
