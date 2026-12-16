import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { HostProperty, HostBooking, HostProfile, Worker, GovDocument } from '../types';
import { load, save } from '../lib/storage';
import {
  demoHostProfile,
  demoHostProperties,
  demoHostBookings,
  demoWorkers,
} from '../data/hostData';

/* ---- Normalize a property — fill in missing fields ---- */
function normalizeProperty(p: Partial<HostProperty>): HostProperty {
  return {
    id: p.id ?? '',
    hostId: p.hostId ?? 'host1',
    name: p.name ?? '',
    type: (p.type as HostProperty['type']) ?? 'lodge',
    placeId: p.placeId ?? '',
    description: p.description ?? '',
    pricePerNight: p.pricePerNight ?? 0,
    rooms: p.rooms ?? 1,
    maxGuests: p.maxGuests ?? 2,
    amenities: Array.isArray(p.amenities) ? p.amenities : [],
    features: Array.isArray(p.features) ? p.features : [],
    image: p.image ?? '',
    images: Array.isArray(p.images) ? p.images : [],
    rating: p.rating ?? 0,
    reviews: p.reviews ?? 0,
    status: (p.status as HostProperty['status']) ?? 'pending',
    createdAt: p.createdAt ?? new Date().toISOString(),
    monthlyCosts: {
      staff: p.monthlyCosts?.staff ?? 0,
      utilities: p.monthlyCosts?.utilities ?? 0,
      maintenance: p.monthlyCosts?.maintenance ?? 0,
      supplies: p.monthlyCosts?.supplies ?? 0,
      marketing: p.monthlyCosts?.marketing ?? 0,
      other: p.monthlyCosts?.other ?? 0,
    },
    governmentDocs: Array.isArray(p.governmentDocs) ? p.governmentDocs : [],
    verificationStatus: (p.verificationStatus as HostProperty['verificationStatus']) ?? 'incomplete',
  };
}

interface HostCtx {
  profile: HostProfile;
  updateProfile: (p: Partial<HostProfile>) => void;
  properties: HostProperty[];
  addProperty: (p: HostProperty) => void;
  updateProperty: (p: HostProperty) => void;
  deleteProperty: (id: string) => void;
  bookings: HostBooking[];
  updateBooking: (b: HostBooking) => void;
  workers: Worker[];
  addWorker: (w: Worker) => void;
  updateWorker: (w: Worker) => void;
  deleteWorker: (id: string) => void;
}

const HostContext = createContext<HostCtx>({} as HostCtx);

export function HostProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<HostProfile>(() =>
    load('tx_host_profile', demoHostProfile)
  );

  // ✅ NORMALIZE on load — old data gets new fields
  const [properties, setProperties] = useState<HostProperty[]>(() => {
    const stored = load<Partial<HostProperty>[]>('tx_host_properties', demoHostProperties);
    return stored.map(normalizeProperty);
  });

  const [bookings, setBookings] = useState<HostBooking[]>(() =>
    load('tx_host_bookings', demoHostBookings)
  );

  const [workers, setWorkers] = useState<Worker[]>(() =>
    load('tx_host_workers', demoWorkers)
  );

  useEffect(() => save('tx_host_profile', profile), [profile]);
  useEffect(() => save('tx_host_properties', properties), [properties]);
  useEffect(() => save('tx_host_bookings', bookings), [bookings]);
  useEffect(() => save('tx_host_workers', workers), [workers]);

  return (
    <HostContext.Provider
      value={{
        profile,
        updateProfile: (patch) => setProfile((p) => ({ ...p, ...patch })),
        properties,
        addProperty: (p) => setProperties((prev) => [...prev, normalizeProperty(p)]),
        updateProperty: (p) =>
          setProperties((prev) =>
            prev.map((x) => (x.id === p.id ? normalizeProperty(p) : x))
          ),
        deleteProperty: (id) =>
          setProperties((prev) => prev.filter((x) => x.id !== id)),
        bookings,
        updateBooking: (b) =>
          setBookings((prev) => prev.map((x) => (x.id === b.id ? b : x))),
        workers,
        addWorker: (w) => setWorkers((prev) => [...prev, w]),
        updateWorker: (w) =>
          setWorkers((prev) => prev.map((x) => (x.id === w.id ? w : x))),
        deleteWorker: (id) => setWorkers((prev) => prev.filter((x) => x.id !== id)),
      }}
    >
      {children}
    </HostContext.Provider>
  );
}

export const useHost = () => useContext(HostContext);