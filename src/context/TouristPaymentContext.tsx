import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  TouristTransaction,
  TouristTransactionType,
  PaymentMethod,
} from '../types';
import { load, save } from '../lib/storage';
import { uid } from '../lib/utils';
import { useAuth } from './AuthContext';

interface TouristPaymentCtx {
  transactions: TouristTransaction[];
  myTransactions: TouristTransaction[];
  balance: number;

  /** Add money to wallet */
  topUp: (args: {
    amount: number;
    method: PaymentMethod;
    reference: string;
  }) => TouristTransaction;

  /** Pay from wallet */
  spend: (args: {
    amount: number;
    description: string;
    method?: PaymentMethod;
    reference?: string;
    relatedId?: string;
  }) => TouristTransaction;

  /** Refund to wallet */
  refund: (args: {
    amount: number;
    description: string;
    relatedId?: string;
    method?: PaymentMethod;
  }) => TouristTransaction;

  /** Queries */
  getByYear: (year: number) => TouristTransaction[];
  getYears: () => number[];
  getTotalSpent: () => number;
  getTotalToppedUp: () => number;
}

const emptyCtx: TouristPaymentCtx = {
  transactions: [],
  myTransactions: [],
  balance: 0,
  topUp: () => {
    throw new Error('TouristPaymentProvider missing');
  },
  spend: () => {
    throw new Error('TouristPaymentProvider missing');
  },
  refund: () => {
    throw new Error('TouristPaymentProvider missing');
  },
  getByYear: () => [],
  getYears: () => [],
  getTotalSpent: () => 0,
  getTotalToppedUp: () => 0,
};

const TouristPaymentContext = createContext<TouristPaymentCtx>(emptyCtx);

/* ================================================================== */
/*  HELPERS                                                            */
/* ================================================================== */

function yearFromTimestamp(ts: string): number {
  const d = new Date(ts);
  return isNaN(d.getTime()) ? new Date().getFullYear() : d.getFullYear();
}

function generateInvoiceNumber(prefix: string, count: number): string {
  return `TX-${prefix}-${String(count + 1).padStart(4, '0')}`;
}

/* ================================================================== */
/*  PROVIDER                                                           */
/* ================================================================== */

export function TouristPaymentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<TouristTransaction[]>(() =>
    load<TouristTransaction[]>('tx_tourist_payments', [])
  );

  useEffect(() => {
    save('tx_tourist_payments', transactions);
  }, [transactions]);

  const myTransactions = useMemo(() => {
    if (!user) return [];
    return transactions
      .filter((t) => t.touristId === user.id || t.touristEmail === user.email)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [transactions, user]);

  const balance = useMemo(() => {
    return myTransactions
      .filter((t) => t.status === 'paid')
      .reduce((sum, t) => {
        return t.direction === 'in' ? sum + t.amount : sum - t.amount;
      }, 0);
  }, [myTransactions]);

  /* ---------------------------------------------------------------- */
  /*  ACTIONS                                                          */
  /* ---------------------------------------------------------------- */

  const addTx = (
    type: TouristTransactionType,
    direction: 'in' | 'out',
    amount: number,
    method: PaymentMethod,
    reference: string,
    description: string,
    relatedId?: string,
    notes?: string
  ): TouristTransaction => {
    if (!user) throw new Error('Must be logged in');

    const now = new Date();
    const prefix =
      type === 'topup'
        ? 'TOPUP'
        : type === 'booking'
        ? 'BOOK'
        : type === 'refund'
        ? 'REFUND'
        : 'FEE';

    const newTx: TouristTransaction = {
      id: uid(),
      touristId: user.id,
      touristName: user.name,
      touristEmail: user.email,
      type,
      amount,
      direction,
      method,
      reference,
      invoiceNumber: generateInvoiceNumber(prefix, transactions.length),
      timestamp: now.toISOString(),
      year: yearFromTimestamp(now.toISOString()),
      status: 'paid',
      description,
      relatedId,
      notes,
    };

    setTransactions((prev) => [newTx, ...prev]);
    return newTx;
  };

  const topUp: TouristPaymentCtx['topUp'] = ({ amount, method, reference }) => {
    return addTx(
      'topup',
      'in',
      amount,
      method,
      reference,
      `Wallet top-up via ${method}`,
      undefined,
      `Added ${amount} to your wallet`
    );
  };

  const spend: TouristPaymentCtx['spend'] = ({
    amount,
    description,
    method = 'card',
    reference,
    relatedId,
  }) => {
    return addTx(
      'booking',
      'out',
      amount,
      method,
      reference || `WALLET-${Date.now().toString(36).toUpperCase().slice(0, 6)}`,
      description,
      relatedId
    );
  };

  const refund: TouristPaymentCtx['refund'] = ({
    amount,
    description,
    relatedId,
    method = 'card',
  }) => {
    return addTx(
      'refund',
      'in',
      amount,
      method,
      `REFUND-${Date.now().toString(36).toUpperCase().slice(0, 6)}`,
      description,
      relatedId,
      'Refunded to your wallet'
    );
  };

  /* ---------------------------------------------------------------- */
  /*  QUERIES                                                          */
  /* ---------------------------------------------------------------- */

  const getByYear = (year: number) =>
    myTransactions.filter((t) => t.year === year);

  const getYears = () => {
    const set = new Set(myTransactions.map((t) => t.year));
    return Array.from(set).sort((a, b) => b - a);
  };

  const getTotalSpent = () =>
    myTransactions
      .filter((t) => t.direction === 'out' && t.status === 'paid')
      .reduce((s, t) => s + t.amount, 0);

  const getTotalToppedUp = () =>
    myTransactions
      .filter((t) => t.type === 'topup' && t.status === 'paid')
      .reduce((s, t) => s + t.amount, 0);

  return (
    <TouristPaymentContext.Provider
      value={{
        transactions,
        myTransactions,
        balance,
        topUp,
        spend,
        refund,
        getByYear,
        getYears,
        getTotalSpent,
        getTotalToppedUp,
      }}
    >
      {children}
    </TouristPaymentContext.Provider>
  );
}

export const useTouristPayments = () => useContext(TouristPaymentContext);