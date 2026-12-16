import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Itinerary, Booking, User } from '../types';
import { load, save } from '../lib/storage';

interface AppCtx {
  itineraries: Itinerary[];
  addItinerary: (i: Itinerary) => void;
  updateItinerary: (i: Itinerary) => void;
  deleteItinerary: (id: string) => void;
  bookings: Booking[];
  addBooking: (b: Booking) => void;
  updateBooking: (b: Booking) => void;
  currency: string;
  setCurrency: (c: User['currency']) => void;
  language: string;
  setLanguage: (l: string) => void;
}

const AppContext = createContext<AppCtx>({} as AppCtx);

export function AppProvider({ children }: { children: ReactNode }) {
  const [itineraries, setItineraries] = useState<Itinerary[]>(() => load('tx_itineraries', []));
  const [bookings, setBookings] = useState<Booking[]>(() => load('tx_bookings', []));
  const [currency, setCurrencyState] = useState<User['currency']>(() => load('tx_currency', 'USD'));
  const [language, setLanguageState] = useState<string>(() => load('tx_language', 'English'));

  useEffect(() => save('tx_itineraries', itineraries), [itineraries]);
  useEffect(() => save('tx_bookings', bookings), [bookings]);
  useEffect(() => save('tx_currency', currency), [currency]);
  useEffect(() => save('tx_language', language), [language]);

  return (
    <AppContext.Provider
      value={{
        itineraries,
        addItinerary: (i) => setItineraries((p) => [...p, i]),
        updateItinerary: (i) => setItineraries((p) => p.map((x) => (x.id === i.id ? i : x))),
        deleteItinerary: (id) => setItineraries((p) => p.filter((x) => x.id !== id)),
        bookings,
        addBooking: (b) => setBookings((p) => [...p, b]),
        updateBooking: (b) => setBookings((p) => p.map((x) => (x.id === b.id ? b : x))),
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

export const useApp = () => useContext(AppContext);