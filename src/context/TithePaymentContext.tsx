import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { TithePayment, PaymentMethod } from '../types';
import { load, save } from '../lib/storage';
import { uid } from '../lib/utils';

/* ---- ISO week helper ---- */
function getWeekInfo(date: Date): { year: number; week: number; weekKey: string } {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  const year = d.getUTCFullYear();
  const weekKey = `${year}-W${String(week).padStart(2, '0')}`;
  return { year, week, weekKey };
}

interface TithePaymentCtx {
  payments: TithePayment[];

  addPayment: (args: {
    type: 'tithe' | 'offering';
    amount: number;
    method: PaymentMethod;
    reference: string;
  }) => TithePayment;

  /** paid for the current week (Mon–Sun)? */
  isPaidThisWeek: (type: 'tithe' | 'offering') => boolean;

  /** paid for a specific week key like "2025-W03"? */
  isPaidForWeek: (type: 'tithe' | 'offering', weekKey: string) => boolean;

  getByWeek: (weekKey: string) => TithePayment[];
  getByYear: (year: number) => TithePayment[];
  getYears: () => number[];
  getWeekKey: (date?: Date) => string;
  getWeekRange: (weekKey: string) => { start: Date; end: Date } | null;
}

const emptyCtx: TithePaymentCtx = {
  payments: [],
  addPayment: () => {
    throw new Error('TithePaymentProvider missing');
  },
  isPaidThisWeek: () => false,
  isPaidForWeek: () => false,
  getByWeek: () => [],
  getByYear: () => [],
  getYears: () => [],
  getWeekKey: () => '',
  getWeekRange: () => null,
};

const TithePaymentContext = createContext<TithePaymentCtx>(emptyCtx);

export function TithePaymentProvider({ children }: { children: ReactNode }) {
  const [payments, setPayments] = useState<TithePayment[]>(() =>
    load<TithePayment[]>('tx_tithe_payments', [])
  );

  useEffect(() => save('tx_tithe_payments', payments), [payments]);

  const getWeekKey = (date: Date = new Date()) => getWeekInfo(date).weekKey;

  const getWeekRange = (weekKey: string): { start: Date; end: Date } | null => {
    const m = /^(\d{4})-W(\d{2})$/.exec(weekKey);
    if (!m) return null;
    const year = Number(m[1]);
    const week = Number(m[2]);

    // ISO week 1 contains Jan 4
    const jan4 = new Date(Date.UTC(year, 0, 4));
    const jan4Day = jan4.getUTCDay() || 7;
    const week1Monday = new Date(jan4);
    week1Monday.setUTCDate(jan4.getUTCDate() - jan4Day + 1);

    const start = new Date(week1Monday);
    start.setUTCDate(week1Monday.getUTCDate() + (week - 1) * 7);

    const end = new Date(start);
    end.setUTCDate(start.getUTCDate() + 6);
    end.setUTCHours(23, 59, 59, 999);

    return { start, end };
  };

  const addPayment: TithePaymentCtx['addPayment'] = ({
    type,
    amount,
    method,
    reference,
  }) => {
    const now = new Date();
    const { year, week, weekKey } = getWeekInfo(now);
    const num = String(payments.length + 1).padStart(4, '0');

    const newPayment: TithePayment = {
      id: uid(),
      type,
      amount,
      method,
      reference,
      paidAt: now.toISOString(),
      year,
      week,
      weekKey,
      receiptNumber: `TX-${type === 'tithe' ? 'TITHE' : 'OFF'}-${num}`,
    };

    setPayments((prev) => [newPayment, ...prev]);
    return newPayment;
  };

  const isPaidThisWeek = (type: 'tithe' | 'offering') => {
    const currentKey = getWeekKey();
    return payments.some((p) => p.type === type && p.weekKey === currentKey);
  };

  const isPaidForWeek = (type: 'tithe' | 'offering', weekKey: string) =>
    payments.some((p) => p.type === type && p.weekKey === weekKey);

  const getByWeek = (weekKey: string) =>
    payments
      .filter((p) => p.weekKey === weekKey)
      .sort((a, b) => b.paidAt.localeCompare(a.paidAt));

  const getByYear = (year: number) =>
    payments
      .filter((p) => p.year === year)
      .sort((a, b) => b.paidAt.localeCompare(a.paidAt));

  const getYears = () => {
    const set = new Set(payments.map((p) => p.year));
    return Array.from(set).sort((a, b) => b - a);
  };

  return (
    <TithePaymentContext.Provider
      value={{
        payments,
        addPayment,
        isPaidThisWeek,
        isPaidForWeek,
        getByWeek,
        getByYear,
        getYears,
        getWeekKey,
        getWeekRange,
      }}
    >
      {children}
    </TithePaymentContext.Provider>
  );
}

export const useTithePayments = () => useContext(TithePaymentContext);