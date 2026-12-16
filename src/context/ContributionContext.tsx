import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useHost } from './HostContext';
import { usePayments } from './PaymentContext';
import { useApp } from './AppContext';
import { guides } from '../data/demoData';
import type { ContributionRecord } from '../types';

interface ContributionCtx {
  totalProfit: number;
  tithe: number;
  offering: number;
  netProfit: number;
  byHost: ContributionRecord[];
  byGuide: ContributionRecord[];
  byTourist: ContributionRecord[];
  bySource: { source: string; amount: number; count: number }[];
  byMonth: { period: string; amount: number }[];
  allRecords: ContributionRecord[];
}

const ContributionContext = createContext<ContributionCtx>({} as ContributionCtx);

const TITHE_RATE = 0.1;
const OFFERING_RATE = 0.1;

export function ContributionProvider({ children }: { children: ReactNode }) {
  const { properties, bookings: hostBookings, profile } = useHost();
  const { payments } = usePayments();
  const { itineraries, bookings: appBookings } = useApp();

  const data = useMemo<ContributionCtx>(() => {
    /* ============ HOSTS ============ */
    const hostMap = new Map<string, ContributionRecord>();

    /* Host property fees */
    payments
      .filter((p) => p.status === 'paid')
      .forEach((p) => {
        const key = `${p.hostId}-${p.period}`;
        const existing = hostMap.get(key);
        if (existing) {
          existing.amount += p.amount;
          existing.count += 1;
        } else {
          hostMap.set(key, {
            id: key,
            role: 'host',
            name: profile.businessName,
            email: profile.email,
            amount: p.amount,
            count: 1,
            period: p.period,
            source: 'property-fee',
          });
        }
      });

    /* Host stay-booking commissions (3%) */
    const hostCommissionByPeriod = new Map<string, { amount: number; count: number }>();
    hostBookings
      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
      .forEach((b) => {
        const period = b.checkIn.slice(0, 7);
        const entry = hostCommissionByPeriod.get(period) ?? { amount: 0, count: 0 };
        entry.amount += b.commission ?? 0;
        entry.count += 1;
        hostCommissionByPeriod.set(period, entry);
      });

    hostCommissionByPeriod.forEach((val, period) => {
      const key = `host1-${period}-commission`;
      const existing = hostMap.get(key);
      if (existing) {
        existing.amount += val.amount;
        existing.count += val.count;
      } else {
        hostMap.set(key, {
          id: key,
          role: 'host',
          name: profile.businessName,
          email: profile.email,
          amount: val.amount,
          count: val.count,
          period,
          source: 'commission',
        });
      }
    });

    const byHost = Array.from(hostMap.values()).sort((a, b) => b.amount - a.amount);

    /* ============ GUIDES ============ */
    const guideMap = new Map<string, ContributionRecord>();
    appBookings
      .filter(
        (b) =>
          b.guideId && (b.status === 'confirmed' || b.status === 'completed')
      )
      .forEach((b) => {
        const guideId = b.guideId!;
        const guideName =
          guides.find((g) => g.id === guideId)?.name ?? 'Unknown Guide';
        const period = b.date.slice(0, 7);
        const key = `${guideId}-${period}`;
        const existing = guideMap.get(key);
        if (existing) {
          existing.amount += b.commission ?? 0;
          existing.count += 1;
        } else {
          guideMap.set(key, {
            id: key,
            role: 'guide',
            name: guideName,
            email: 'guide@tx.com',
            amount: b.commission ?? 0,
            count: 1,
            period,
            source: 'commission',
          });
        }
      });

    const byGuide = Array.from(guideMap.values()).sort(
      (a, b) => b.amount - a.amount
    );

    /* ============ TOURISTS ============ */
    const touristMap = new Map<string, ContributionRecord>();

    /* From host bookings (commission) */
    hostBookings
      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
      .forEach((b) => {
        const key = `${b.touristEmail || 'guest'}-${b.checkIn.slice(0, 7)}`;
        const existing = touristMap.get(key);
        const amount = b.commission ?? 0;
        if (existing) {
          existing.amount += amount;
          existing.count += 1;
        } else {
          touristMap.set(key, {
            id: key,
            role: 'tourist',
            name: b.touristName || 'Guest',
            email: b.touristEmail || 'guest@example.com',
            amount,
            count: 1,
            period: b.checkIn.slice(0, 7),
            source: 'service-fee',
          });
        }
      });

    /* From guide bookings (commission) */
    appBookings
      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
      .forEach((b) => {
        const key = `${b.touristEmail || 'guest'}-${b.date.slice(0, 7)}`;
        const existing = touristMap.get(key);
        const amount = b.commission ?? 0;
        if (existing) {
          existing.amount += amount;
          existing.count += 1;
        } else {
          touristMap.set(key, {
            id: key,
            role: 'tourist',
            name: b.touristName || 'Guest',
            email: b.touristEmail || 'guest@example.com',
            amount,
            count: 1,
            period: b.date.slice(0, 7),
            source: 'service-fee',
          });
        }
      });

    const byTourist = Array.from(touristMap.values()).sort(
      (a, b) => b.amount - a.amount
    );

    /* ============ TOTAL ============ */
    const allRecords = [...byHost, ...byGuide, ...byTourist];
    const totalProfit = allRecords.reduce((s, r) => s + r.amount, 0);

    const tithe = totalProfit * TITHE_RATE;
    const offering = totalProfit * OFFERING_RATE;
    const netProfit = totalProfit - tithe - offering;

    /* ============ BY SOURCE ============ */
    const sourceMap = new Map<string, { amount: number; count: number }>();
    allRecords.forEach((r) => {
      const entry = sourceMap.get(r.source) ?? { amount: 0, count: 0 };
      entry.amount += r.amount;
      entry.count += r.count;
      sourceMap.set(r.source, entry);
    });
    const bySource = Array.from(sourceMap.entries())
      .map(([source, d]) => ({ source, ...d }))
      .sort((a, b) => b.amount - a.amount);

    /* ============ BY MONTH ============ */
    const monthMap = new Map<string, number>();
    allRecords.forEach((r) => {
      monthMap.set(r.period, (monthMap.get(r.period) ?? 0) + r.amount);
    });
    const byMonth = Array.from(monthMap.entries())
      .map(([period, amount]) => ({ period, amount }))
      .sort((a, b) => a.period.localeCompare(b.period));

    return {
      totalProfit,
      tithe,
      offering,
      netProfit,
      byHost,
      byGuide,
      byTourist,
      bySource,
      byMonth,
      allRecords,
    };
  }, [payments, hostBookings, appBookings, properties, profile, itineraries]);

  return (
    <ContributionContext.Provider value={data}>
      {children}
    </ContributionContext.Provider>
  );
}

export const useContributions = () => useContext(ContributionContext);