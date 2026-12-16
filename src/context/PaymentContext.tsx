import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type {
  PropertyPayment,
  PaymentMethod,
  BillingEntry,
} from '../types';
import { load, save } from '../lib/storage';
import { uid } from '../lib/utils';

/* ================================================================== */
/*  CONTEXT SHAPE                                                      */
/* ================================================================== */

interface PaymentCtx {
  /* data */
  payments: PropertyPayment[];
  billing: BillingEntry[];

  /* property payments */
  addPayment: (
    p: Omit<PropertyPayment, 'id' | 'createdAt' | 'receiptNumber'>
  ) => PropertyPayment;
  updatePayment: (p: PropertyPayment) => void;
  deletePayment: (id: string) => void;
  getPaymentsByProperty: (propertyId: string) => PropertyPayment[];
  isPropertyPaid: (propertyId: string) => boolean;
  getTotalRevenue: () => number;
  getPropertyBalance: (propertyId: string) => number;

  /* billing (host-scoped) */
  addBillingEntry: (
    entry: Omit<BillingEntry, 'id' | 'invoiceNumber' | 'year'>
  ) => BillingEntry;
  topUp: (args: {
    propertyId?: string;
    amount: number;
    method: PaymentMethod;
    reference: string;
    segment?: string;
    notes?: string;
  }) => BillingEntry;
  getBillingByYear: (year: number) => BillingEntry[];
  getBillingYears: () => number[];

  /* billing (admin-scoped) */
  getBillingByHost: (hostId: string) => BillingEntry[];
  getAllHosts: () => { hostId: string; hostName: string; hostEmail: string }[];
  getAdminBilling: (filters?: {
    year?: number;
    hostId?: string;
    direction?: 'in' | 'out' | 'all';
  }) => BillingEntry[];
  getAdminTotalByYear: (year: number) => {
    in: number;
    out: number;
    net: number;
  };
}

/* ================================================================== */
/*  DEFAULT (so undefined is never returned)                           */
/* ================================================================== */

const emptyCtx: PaymentCtx = {
  payments: [],
  billing: [],
  addPayment: () => {
    throw new Error('PaymentProvider missing');
  },
  updatePayment: () => {},
  deletePayment: () => {},
  getPaymentsByProperty: () => [],
  isPropertyPaid: () => false,
  getTotalRevenue: () => 0,
  getPropertyBalance: () => 0,
  addBillingEntry: () => {
    throw new Error('PaymentProvider missing');
  },
  topUp: () => {
    throw new Error('PaymentProvider missing');
  },
  getBillingByYear: () => [],
  getBillingYears: () => [],
  getBillingByHost: () => [],
  getAllHosts: () => [],
  getAdminBilling: () => [],
  getAdminTotalByYear: () => ({ in: 0, out: 0, net: 0 }),
};

const PaymentContext = createContext<PaymentCtx>(emptyCtx);

/* ================================================================== */
/*  DEMO DATA                                                          */
/* ================================================================== */

const demoPayments: PropertyPayment[] = [
  {
    id: 'pay1',
    propertyId: 'h1',
    hostId: 'host1',
    amount: 1800,
    method: 'mpesa',
    reference: 'QK42H8XYZ',
    status: 'paid',
    paidAt: '2024-01-15T10:30:00Z',
    createdAt: '2024-01-15T10:25:00Z',
    receiptNumber: 'TX-PAY-0001',
    period: '2024',
    purpose: 'registration',
  },
  {
    id: 'pay2',
    propertyId: 'h2',
    hostId: 'host1',
    amount: 1800,
    method: 'bank',
    reference: 'CRDB-2024-8877',
    status: 'paid',
    paidAt: '2024-01-20T14:00:00Z',
    createdAt: '2024-01-20T13:55:00Z',
    receiptNumber: 'TX-PAY-0002',
    period: '2024',
    purpose: 'registration',
  },
  {
    id: 'pay3',
    propertyId: 'h3',
    hostId: 'host1',
    amount: 450,
    method: 'cash',
    reference: 'CASH-ARUSHA-001',
    status: 'paid',
    paidAt: '2025-01-05T09:00:00Z',
    createdAt: '2025-01-05T08:55:00Z',
    receiptNumber: 'TX-PAY-0003',
    period: '2025-Q1',
    purpose: 'registration',
  },
];

const demoBilling: BillingEntry[] = [
  {
    id: 'b1',
    propertyId: 'h1',
    hostId: 'host1',
    amount: 1800,
    direction: 'out',
    from: 'Kilimanjaro Hospitality Group',
    forWhat: 'Annual Property Fee 2024',
    method: 'mpesa',
    reference: 'QK42H8XYZ',
    timestamp: '2024-01-15T10:30:00Z',
    status: 'paid',
    invoiceNumber: 'TX-INV-0001',
    year: 2024,
    segment: 'Annual',
  },
  {
    id: 'b2',
    propertyId: 'h2',
    hostId: 'host1',
    amount: 1800,
    direction: 'out',
    from: 'Kilimanjaro Hospitality Group',
    forWhat: 'Annual Property Fee 2024',
    method: 'bank',
    reference: 'CRDB-2024-8877',
    timestamp: '2024-01-20T14:00:00Z',
    status: 'paid',
    invoiceNumber: 'TX-INV-0002',
    year: 2024,
    segment: 'Annual',
  },
  {
    id: 'b3',
    propertyId: 'h3',
    hostId: 'host1',
    amount: 450,
    direction: 'out',
    from: 'Kilimanjaro Hospitality Group',
    forWhat: 'Quarterly Property Fee 2025 Q1',
    method: 'cash',
    reference: 'CASH-ARUSHA-001',
    timestamp: '2025-01-05T09:00:00Z',
    status: 'paid',
    invoiceNumber: 'TX-INV-0003',
    year: 2025,
    segment: 'Q1 2025',
  },
  {
    id: 'b4',
    hostId: 'host1',
    amount: 364.5,
    direction: 'in',
    from: 'Tanzania Explorer Platform',
    forWhat: 'Booking Payout · Jane Smith (Serengeti)',
    method: 'mpesa',
    reference: 'PAYOUT-2025-001',
    timestamp: '2025-01-22T11:15:00Z',
    status: 'paid',
    invoiceNumber: 'TX-INV-0004',
    year: 2025,
    segment: 'Q1 2025',
  },
  {
    id: 'b5',
    hostId: 'host1',
    amount: 135,
    direction: 'in',
    from: 'Tanzania Explorer Platform',
    forWhat: 'Booking Payout · Emma Wilson (Zanzibar)',
    method: 'bank',
    reference: 'PAYOUT-2025-002',
    timestamp: '2025-02-18T16:45:00Z',
    status: 'paid',
    invoiceNumber: 'TX-INV-0005',
    year: 2025,
    segment: 'Q1 2025',
  },
];

/* ================================================================== */
/*  HELPER — pick year from timestamp                                  */
/* ================================================================== */

function yearFromTimestamp(ts: string): number {
  const d = new Date(ts);
  return isNaN(d.getTime()) ? new Date().getFullYear() : d.getFullYear();
}

/* ================================================================== */
/*  PROVIDER                                                           */
/* ================================================================== */

export function PaymentProvider({ children }: { children: ReactNode }) {
  const [payments, setPayments] = useState<PropertyPayment[]>(() =>
    load<PropertyPayment[]>('tx_payments', demoPayments)
  );
  const [billing, setBilling] = useState<BillingEntry[]>(() =>
    load<BillingEntry[]>('tx_billing', demoBilling)
  );

  useEffect(() => {
    save('tx_payments', payments);
  }, [payments]);

  useEffect(() => {
    save('tx_billing', billing);
  }, [billing]);

  /* ---------------------------------------------------------------- */
  /*  PROPERTY PAYMENTS                                                */
  /* ---------------------------------------------------------------- */

  const addPayment: PaymentCtx['addPayment'] = (p) => {
    const num = String(payments.length + 1).padStart(4, '0');
    const newPayment: PropertyPayment = {
      ...p,
      id: uid(),
      createdAt: new Date().toISOString(),
      receiptNumber: `TX-PAY-${num}`,
    };
    setPayments((prev) => [newPayment, ...prev]);
    return newPayment;
  };

  const updatePayment = (p: PropertyPayment) => {
    setPayments((prev) => prev.map((x) => (x.id === p.id ? p : x)));
  };

  const deletePayment = (id: string) => {
    setPayments((prev) => prev.filter((x) => x.id !== id));
  };

  const getPaymentsByProperty = (propertyId: string) =>
    payments
      .filter((p) => p.propertyId === propertyId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const isPropertyPaid = (propertyId: string) => {
    const year = new Date().getFullYear();
    return payments.some(
      (p) =>
        p.propertyId === propertyId &&
        p.status === 'paid' &&
        p.period.startsWith(String(year))
    );
  };

  const getTotalRevenue = () =>
    payments
      .filter((p) => p.status === 'paid')
      .reduce((s, p) => s + p.amount, 0);

  const getPropertyBalance = (propertyId: string) => {
    const year = new Date().getFullYear();
    const annual = 1800; // $150 × 12
    const paidThisYear = payments
      .filter(
        (p) =>
          p.propertyId === propertyId &&
          p.status === 'paid' &&
          p.period.startsWith(String(year))
      )
      .reduce((s, p) => s + p.amount, 0);
    return Math.max(0, annual - paidThisYear);
  };

  /* ---------------------------------------------------------------- */
  /*  BILLING — host-scoped                                            */
  /* ---------------------------------------------------------------- */

  const addBillingEntry: PaymentCtx['addBillingEntry'] = (entry) => {
    const num = String(billing.length + 1).padStart(4, '0');
    const newEntry: BillingEntry = {
      ...entry,
      id: uid(),
      invoiceNumber: `TX-INV-${num}`,
      year: yearFromTimestamp(entry.timestamp),
    };
    setBilling((prev) => [newEntry, ...prev]);
    return newEntry;
  };

  const topUp: PaymentCtx['topUp'] = ({
    propertyId,
    amount,
    method,
    reference,
    segment,
    notes,
  }) => {
    return addBillingEntry({
      propertyId,
      hostId: 'host1',
      amount,
      direction: 'out',
      from: 'Kilimanjaro Hospitality Group',
      forWhat: `Property Fee Top-up${segment ? ` (${segment})` : ''}`,
      method,
      reference,
      timestamp: new Date().toISOString(),
      status: 'paid',
      segment: segment ?? 'Top-up',
      notes,
    });
  };

  const getBillingByYear = (year: number) =>
    billing
      .filter((b) => b.year === year)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const getBillingYears = () => {
    const years = new Set(billing.map((b) => b.year));
    return Array.from(years).sort((a, b) => b - a);
  };

  /* ---------------------------------------------------------------- */
  /*  BILLING — admin-scoped                                           */
  /* ---------------------------------------------------------------- */

  const getBillingByHost = (hostId: string) =>
    billing
      .filter((b) => b.hostId === hostId)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const getAllHosts = () => {
    const seen = new Map<
      string,
      { hostId: string; hostName: string; hostEmail: string }
    >();
    billing.forEach((b) => {
      if (!seen.has(b.hostId)) {
        seen.set(b.hostId, {
          hostId: b.hostId,
          hostName: b.from,
          hostEmail: 'host@tx.com',
        });
      }
    });
    return Array.from(seen.values());
  };

  const getAdminBilling: PaymentCtx['getAdminBilling'] = (filters) => {
    return billing
      .filter((b) => (filters?.year ? b.year === filters.year : true))
      .filter((b) =>
        filters?.hostId ? b.hostId === filters.hostId : true
      )
      .filter((b) =>
        filters?.direction && filters.direction !== 'all'
          ? b.direction === filters.direction
          : true
      )
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  };

  const getAdminTotalByYear = (year: number) => {
    const list = billing.filter((b) => b.year === year && b.status === 'paid');
    const inAmt = list
      .filter((b) => b.direction === 'in')
      .reduce((s, b) => s + b.amount, 0);
    const outAmt = list
      .filter((b) => b.direction === 'out')
      .reduce((s, b) => s + b.amount, 0);
    return { in: inAmt, out: outAmt, net: inAmt - outAmt };
  };

  /* ---------------------------------------------------------------- */
  /*  RENDER                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <PaymentContext.Provider
      value={{
        payments,
        billing,
        addPayment,
        updatePayment,
        deletePayment,
        getPaymentsByProperty,
        isPropertyPaid,
        getTotalRevenue,
        getPropertyBalance,
        addBillingEntry,
        topUp,
        getBillingByYear,
        getBillingYears,
        getBillingByHost,
        getAllHosts,
        getAdminBilling,
        getAdminTotalByYear,
      }}
    >
      {children}
    </PaymentContext.Provider>
  );
}

/* ================================================================== */
/*  HOOK                                                               */
/* ================================================================== */

export const usePayments = () => useContext(PaymentContext);