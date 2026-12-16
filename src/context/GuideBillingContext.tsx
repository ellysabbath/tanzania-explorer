import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { GuideBillingEntry, Booking } from '../types';
import { load, save } from '../lib/storage';
import { uid } from '../lib/utils';
import { guides } from '../data/demoData';
import { useApp } from './AppContext';

interface GuideBillingCtx {
  billing: GuideBillingEntry[];
  myBilling: (guideId: string) => GuideBillingEntry[];
  addBillingFromBooking: (booking: Booking) => GuideBillingEntry | null;
  getYears: (guideId: string) => number[];
  getTotalEarned: (guideId: string) => number;
  getTotalCommissionPaid: (guideId: string) => number;
  getVisitorCount: (guideId: string) => number;
  getPlacesRequested: (guideId: string) => { placeName: string; count: number; visitors: string[] }[];
}

const emptyCtx: GuideBillingCtx = {
  billing: [],
  myBilling: () => [],
  addBillingFromBooking: () => null,
  getYears: () => [],
  getTotalEarned: () => 0,
  getTotalCommissionPaid: () => 0,
  getVisitorCount: () => 0,
  getPlacesRequested: () => [],
};

const GuideBillingContext = createContext<GuideBillingCtx>(emptyCtx);

/* ================================================================== */
/*  PROVIDER                                                           */
/* ================================================================== */

export function GuideBillingProvider({ children }: { children: ReactNode }) {
  const { bookings } = useApp();
  const [billing, setBilling] = useState<GuideBillingEntry[]>(() =>
    load<GuideBillingEntry[]>('tx_guide_billing', [])
  );

  useEffect(() => {
    save('tx_guide_billing', billing);
  }, [billing]);

  /* ---- auto-create billing entries for new bookings ---- */
  useEffect(() => {
    const existingBookingIds = new Set(billing.map((b) => b.bookingId));
    const newEntries: GuideBillingEntry[] = [];

    bookings
      .filter(
        (b) =>
          b.guideId &&
          (b.status === 'confirmed' || b.status === 'completed') &&
          !existingBookingIds.has(b.id)
      )
      .forEach((b) => {
        const guide = guides.find((g) => g.id === b.guideId);
        if (!guide) return;

        const commission = b.commission ?? +(b.total * 0.03).toFixed(2);
        const netAmount = b.netAmount ?? +(b.total - commission).toFixed(2);

        newEntries.push({
          id: uid(),
          guideId: guide.id,
          guideName: guide.name,
          bookingId: b.id,
          touristName: b.touristName || 'Guest',
          touristEmail: b.touristEmail || 'guest@example.com',
          placeId: b.placeId,
          placeName: undefined, // filled below if available
          date: b.date,
          grossAmount: b.total,
          commission,
          netAmount,
          direction: 'in',
          description: `Trip booking · ${guide.name}`,
          reference: `GUIDE-${b.id.slice(0, 8).toUpperCase()}`,
          invoiceNumber: `TX-GB-${String(billing.length + newEntries.length + 1).padStart(4, '0')}`,
          timestamp: b.createdAt || new Date().toISOString(),
          year: new Date(b.createdAt || new Date()).getFullYear(),
          status: 'paid',
          method: 'card',
          commissionRate: b.commissionRate ?? 0.03,
        });
      });

    if (newEntries.length > 0) {
      setBilling((prev) => [...newEntries, ...prev]);
    }
  }, [bookings, billing]);

  /* ---- query helpers ---- */
  const myBilling = (guideId: string) =>
    billing
      .filter((b) => b.guideId === guideId)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const getYears = (guideId: string) => {
    const set = new Set(myBilling(guideId).map((b) => b.year));
    return Array.from(set).sort((a, b) => b - a);
  };

  const getTotalEarned = (guideId: string) =>
    myBilling(guideId)
      .filter((b) => b.status === 'paid')
      .reduce((s, b) => s + b.netAmount, 0);

  const getTotalCommissionPaid = (guideId: string) =>
    myBilling(guideId)
      .filter((b) => b.status === 'paid')
      .reduce((s, b) => s + b.commission, 0);

  const getVisitorCount = (guideId: string) => {
    const emails = new Set(myBilling(guideId).map((b) => b.touristEmail));
    return emails.size;
  };

  const getPlacesRequested = (guideId: string) => {
    const map = new Map<
      string,
      { placeName: string; count: number; visitors: Set<string> }
    >();

    myBilling(guideId).forEach((b) => {
      const placeName = b.placeName || 'General Tour';
      const entry = map.get(placeName) ?? {
        placeName,
        count: 0,
        visitors: new Set<string>(),
      };
      entry.count += 1;
      entry.visitors.add(b.touristEmail);
      map.set(placeName, entry);
    });

    return Array.from(map.values()).map((m) => ({
      placeName: m.placeName,
      count: m.count,
      visitors: Array.from(m.visitors),
    }));
  };

  const addBillingFromBooking = (booking: Booking): GuideBillingEntry | null => {
    if (!booking.guideId) return null;
    const guide = guides.find((g) => g.id === booking.guideId);
    if (!guide) return null;

    const commission = booking.commission ?? +(booking.total * 0.03).toFixed(2);
    const netAmount =
      booking.netAmount ?? +(booking.total - commission).toFixed(2);

    const entry: GuideBillingEntry = {
      id: uid(),
      guideId: guide.id,
      guideName: guide.name,
      bookingId: booking.id,
      touristName: booking.touristName || 'Guest',
      touristEmail: booking.touristEmail || 'guest@example.com',
      placeId: booking.placeId,
      date: booking.date,
      grossAmount: booking.total,
      commission,
      netAmount,
      direction: 'in',
      description: `Trip booking · ${guide.name}`,
      reference: `GUIDE-${booking.id.slice(0, 8).toUpperCase()}`,
      invoiceNumber: `TX-GB-${String(billing.length + 1).padStart(4, '0')}`,
      timestamp: booking.createdAt || new Date().toISOString(),
      year: new Date(booking.createdAt || new Date()).getFullYear(),
      status: 'paid',
      method: 'card',
      commissionRate: booking.commissionRate ?? 0.03,
    };

    setBilling((prev) => [entry, ...prev]);
    return entry;
  };

  return (
    <GuideBillingContext.Provider
      value={{
        billing,
        myBilling,
        addBillingFromBooking,
        getYears,
        getTotalEarned,
        getTotalCommissionPaid,
        getVisitorCount,
        getPlacesRequested,
      }}
    >
      {children}
    </GuideBillingContext.Provider>
  );
}

export const useGuideBilling = () => useContext(GuideBillingContext);