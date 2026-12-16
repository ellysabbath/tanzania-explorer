/* ================================================================== */
/*  HOST CONTEXT — profile, properties, bookings, workers, verification */
/* ================================================================== */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type {
  HostProperty,
  HostBooking,
  HostProfile,
  Worker,
  HostVerification,
} from '../types';
import { load, save } from '../lib/storage';
import {
  demoHostProfile,
  demoHostProperties,
  demoHostBookings,
  demoWorkers,
} from '../data/hostData';

/* ================================================================== */
/*  NORMALIZERS — fill missing fields on old localStorage data         */
/* ================================================================== */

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
    verificationStatus:
      (p.verificationStatus as HostProperty['verificationStatus']) ??
      'incomplete',
  };
}

function normalizeProfile(p: Partial<HostProfile>): HostProfile {
  return {
    userId: p.userId ?? 'host1',
    businessName: p.businessName ?? 'My Business',
    bio: p.bio ?? '',
    phone: p.phone ?? '',
    email: p.email ?? '',
    address: p.address ?? '',
    region: p.region ?? '',
    taxId: p.taxId ?? '',
    licenseNumber: p.licenseNumber ?? '',
    verified: p.verified ?? false,
    joinedAt: p.joinedAt ?? new Date().toISOString(),
    bankName: p.bankName ?? '',
    bankAccount: p.bankAccount ?? '',
    mobileMoney: p.mobileMoney ?? '',
    experienceYears: p.experienceYears ?? 0,
    verification: p.verification,
  };
}

/* ================================================================== */
/*  CONTEXT SHAPE                                                      */
/* ================================================================== */

interface HostCtx {
  /* profile */
  profile: HostProfile;
  updateProfile: (p: Partial<HostProfile>) => void;

  /* verification */
  submitVerification: (v: HostVerification) => void;
  updateVerification: (partial: Partial<HostVerification>) => void;
  isHostVerified: () => boolean;
  isHostPending: () => boolean;

  /* properties */
  properties: HostProperty[];
  addProperty: (p: HostProperty) => void;
  updateProperty: (p: HostProperty) => void;
  deleteProperty: (id: string) => void;

  /* bookings */
  bookings: HostBooking[];
  updateBooking: (b: HostBooking) => void;

  /* workers */
  workers: Worker[];
  addWorker: (w: Worker) => void;
  updateWorker: (w: Worker) => void;
  deleteWorker: (id: string) => void;
}

/* ================================================================== */
/*  SAFE DEFAULT — prevents undefined access                           */
/* ================================================================== */

const emptyCtx: HostCtx = {
  profile: normalizeProfile({}),
  updateProfile: () => {},
  submitVerification: () => {},
  updateVerification: () => {},
  isHostVerified: () => false,
  isHostPending: () => false,
  properties: [],
  addProperty: () => {},
  updateProperty: () => {},
  deleteProperty: () => {},
  bookings: [],
  updateBooking: () => {},
  workers: [],
  addWorker: () => {},
  updateWorker: () => {},
  deleteWorker: () => {},
};

const HostContext = createContext<HostCtx>(emptyCtx);

/* ================================================================== */
/*  PROVIDER                                                           */
/* ================================================================== */

export function HostProvider({ children }: { children: ReactNode }) {
  /* ---- state ---- */
  const [profile, setProfile] = useState<HostProfile>(() =>
    normalizeProfile(load<Partial<HostProfile>>('tx_host_profile', demoHostProfile))
  );

  const [properties, setProperties] = useState<HostProperty[]>(() => {
    const stored = load<Partial<HostProperty>[]>(
      'tx_host_properties',
      demoHostProperties
    );
    return stored.map(normalizeProperty);
  });

  const [bookings, setBookings] = useState<HostBooking[]>(() =>
    load<HostBooking[]>('tx_host_bookings', demoHostBookings)
  );

  const [workers, setWorkers] = useState<Worker[]>(() =>
    load<Worker[]>('tx_host_workers', demoWorkers)
  );

  /* ---- persist ---- */
  useEffect(() => save('tx_host_profile', profile), [profile]);
  useEffect(() => save('tx_host_properties', properties), [properties]);
  useEffect(() => save('tx_host_bookings', bookings), [bookings]);
  useEffect(() => save('tx_host_workers', workers), [workers]);

  /* ================================================================ */
  /*  VERIFICATION ACTIONS                                            */
  /* ================================================================ */

  const submitVerification = (verification: HostVerification) => {
    setProfile((p) => ({
      ...p,
      verification: {
        ...verification,
        verificationStatus: 'submitted',
        submittedAt: new Date().toISOString(),
        verifiedAt: undefined,
        rejectionReason: undefined,
      },
      // sync bio + experience up to profile
      bio: verification.bio || p.bio,
      experienceYears:
        verification.experienceYears ?? p.experienceYears ?? 0,
    }));
  };

  const updateVerification = (partial: Partial<HostVerification>) => {
    setProfile((p) => {
      const current: HostVerification =
        p.verification ?? {
          idType: 'nin',
          idNumber: '',
          idDocument: {
            id: '',
            type: 'nin',
            number: '',
            fileName: '',
            fileData: '',
            fileSize: 0,
            uploadedAt: new Date().toISOString(),
            status: 'pending',
          },
          businessAttachments: [],
          experienceYears: p.experienceYears ?? 0,
          bio: p.bio ?? '',
          verificationStatus: 'incomplete',
        };

      const merged = { ...current, ...partial };

      // sync `verified` flag on profile when verification is approved
      const verified =
        merged.verificationStatus === 'verified' ? true : p.verified;

      return {
        ...p,
        verified,
        verification: merged,
      };
    });
  };

  const isHostVerified = () =>
    profile.verification?.verificationStatus === 'verified';

  const isHostPending = () =>
    profile.verification?.verificationStatus === 'submitted';

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  return (
    <HostContext.Provider
      value={{
        /* profile */
        profile,
        updateProfile: (patch) => setProfile((p) => ({ ...p, ...patch })),

        /* verification */
        submitVerification,
        updateVerification,
        isHostVerified,
        isHostPending,

        /* properties */
        properties,
        addProperty: (p) => setProperties((prev) => [...prev, normalizeProperty(p)]),
        updateProperty: (p) =>
          setProperties((prev) =>
            prev.map((x) => (x.id === p.id ? normalizeProperty(p) : x))
          ),
        deleteProperty: (id) =>
          setProperties((prev) => prev.filter((x) => x.id !== id)),

        /* bookings */
        bookings,
        updateBooking: (b) =>
          setBookings((prev) => prev.map((x) => (x.id === b.id ? b : x))),

        /* workers */
        workers,
        addWorker: (w) => setWorkers((prev) => [...prev, w]),
        updateWorker: (w) =>
          setWorkers((prev) => prev.map((x) => (x.id === w.id ? w : x))),
        deleteWorker: (id) =>
          setWorkers((prev) => prev.filter((x) => x.id !== id)),
      }}
    >
      {children}
    </HostContext.Provider>
  );
}

/* ================================================================== */
/*  HOOK                                                               */
/* ================================================================== */

export const useHost = () => useContext(HostContext);