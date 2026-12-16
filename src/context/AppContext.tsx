/* ================================================================== */
/*  APP CONTEXT — itineraries, bookings, currency, language            */
/* ================================================================== */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Itinerary, Booking, User } from '../types';
import { load, save } from '../lib/storage';
import { uid } from '../lib/utils';
import { calculateCommission } from '../lib/commission';

/* ================================================================== */
/*  CONTEXT SHAPE                                                      */
/* ================================================================== */

interface AppCtx {
  /* itineraries */
  itineraries: Itinerary[];
  addItinerary: (i: Itinerary) => void;
  updateItinerary: (i: Itinerary) => void;
  deleteItinerary: (id: string) => void;

  /* bookings — auto-calculates 3% commission */
  bookings: Booking[];
  addBooking: (
    b: Omit<
      Booking,
      'id' | 'commission' | 'netAmount' | 'commissionRate' | 'createdAt'
    >
  ) => Booking;
  updateBooking: (b: Booking) => void;

  /* preferences */
  currency: User['currency'];
  setCurrency: (c: User['currency']) => void;
  language: string;
  setLanguage: (l: string) => void;
}

/* ================================================================== */
/*  SAFE DEFAULT                                                       */
/* ================================================================== */

const emptyCtx: AppCtx = {
  itineraries: [],
  addItinerary: () => {},
  updateItinerary: () => {},
  deleteItinerary: () => {},
  bookings: [],
  addBooking: () => {
    throw new Error(
      'AppProvider is missing — wrap your app with <AppProvider>'
    );
  },
  updateBooking: () => {},
  currency: 'USD',
  setCurrency: () => {},
  language: 'English',
  setLanguage: () => {},
};

const AppContext = createContext<AppCtx>(emptyCtx);

/* ================================================================== */
/*  PROVIDER                                                           */
/* ================================================================== */

export function AppProvider({ children }: { children: ReactNode }) {
  /* ---- state ---- */
  const [itineraries, setItineraries] = useState<Itinerary[]>(() =>
    load<Itinerary[]>('tx_itineraries', [])
  );
  const [bookings, setBookings] = useState<Booking[]>(() =>
    load<Booking[]>('tx_bookings', [])
  );
  const [currency, setCurrencyState] = useState<User['currency']>(() =>
    load<User['currency']>('tx_currency', 'USD')
  );
  const [language, setLanguageState] = useState<string>(() =>
    load<string>('tx_language', 'English')
  );

  /* ---- persist to localStorage ---- */
  useEffect(() => {
    save('tx_itineraries', itineraries);
  }, [itineraries]);

  useEffect(() => {
    save('tx_bookings', bookings);
  }, [bookings]);

  useEffect(() => {
    save('tx_currency', currency);
  }, [currency]);

  useEffect(() => {
    save('tx_language', language);
  }, [language]);

  /* ================================================================ */
  /*  ITINERARY ACTIONS                                               */
  /* ================================================================ */

  const addItinerary = (i: Itinerary) => {
    setItineraries((prev) => [i, ...prev]);
  };

  const updateItinerary = (i: Itinerary) => {
    setItineraries((prev) =>
      prev.map((x) => (x.id === i.id ? i : x))
    );
  };

  const deleteItinerary = (id: string) => {
    setItineraries((prev) => prev.filter((x) => x.id !== id));
  };

  /* ================================================================ */
  /*  BOOKING ACTIONS — auto 3% commission                           */
  /* ================================================================ */

  const addBooking: AppCtx['addBooking'] = (b) => {
    /* Auto-calculate commission (3% of total) */
    const { commission, netAmount, rate } = calculateCommission(b.total);

    const newBooking: Booking = {
      ...b,
      id: uid(),
      commission,
      netAmount,
      commissionRate: rate,
      createdAt: new Date().toISOString(),
    };

    setBookings((prev) => [newBooking, ...prev]);
    return newBooking;
  };

  const updateBooking = (b: Booking) => {
    setBookings((prev) =>
      prev.map((x) => (x.id === b.id ? b : x))
    );
  };

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  return (
    <AppContext.Provider
      value={{
        itineraries,
        addItinerary,
        updateItinerary,
        deleteItinerary,
        bookings,
        addBooking,
        updateBooking,
        currency,
        setCurrency: setCurrencyState,
        language,
        setLanguage: setLanguageState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

/* ================================================================== */
/*  HOOK                                                               */
/* ================================================================== */

export const useApp = () => useContext(AppContext);