'use client';
import { api } from '@/lib/api';
import { money } from '@/lib/format';
import { useEffect, useState } from 'react';

/** Reads the minimum investment from the API so it is only ever defined in one place (apps/api/.env). */
export function MinInvestment() {
  const [text, setText] = useState('…');
  useEffect(() => {
    api<{ minInvestment: number; currency: string }>('/checkout/config')
      .then((c) => setText(money(c.minInvestment, c.currency)))
      .catch(() => setText('See checkout'));
  }, []);
  return <>{text}</>;
}
