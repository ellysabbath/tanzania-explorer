import type {
  HostProperty,
  HostBooking,
  HostProfile,
  Worker,
  GovDocument,
} from '../types';

/* ================================================================== */
/*  HELPER — build a demo government document                          */
/* ================================================================== */

const makeDoc = (
  id: string,
  type: GovDocument['type'],
  name: string,
  status: GovDocument['status'] = 'verified'
): GovDocument => ({
  id,
  type,
  name,
  fileName: `${name.toLowerCase().replace(/\s+/g, '-')}.pdf`,
  fileData: '', // demo — no real file data
  fileSize: 0,
  uploadedAt: '2024-01-15T10:00:00Z',
  status,
});

/* ================================================================== */
/*  HOST PROFILE                                                       */
/* ================================================================== */

export const demoHostProfile: HostProfile = {
  userId: 'host1',
  businessName: 'Kilimanjaro Hospitality Group',
  bio: 'Family-run hospitality business since 2015. We operate lodges, hostels and homestays across Northern Tanzania and Zanzibar.',
  phone: '+255 754 123 456',
  email: 'host@tx.com',
  address: 'Moshi Road, Arusha',
  region: 'Arusha',
  taxId: 'TIN-123-456-789',
  licenseNumber: 'TLA/HOSP/2024/0087',
  verified: true,
  joinedAt: '2023-03-15',
  bankName: 'CRDB Bank',
  bankAccount: '0150-XXXX-XXXX-1234',
  mobileMoney: 'M-Pesa: +255 754 123 456',
};

/* ================================================================== */
/*  HOST PROPERTIES                                                    */
/* ================================================================== */

export const demoHostProperties: HostProperty[] = [
  {
    id: 'h1',
    hostId: 'host1',
    name: 'Serengeti Safari Lodge',
    type: 'lodge',
    placeId: 'serengeti',
    description:
      'Luxury lodge overlooking the Serengeti plains with full-board service and guided game drives.',
    pricePerNight: 450,
    rooms: 24,
    maxGuests: 48,
    amenities: [
      'WiFi',
      'Breakfast',
      'Pool',
      'Safari',
      'Restaurant',
      'Bar',
      'Parking',
      'Room Service',
    ],
    features: [
      'Savanna view',
      'Sunset deck',
      'Private guide',
      'Airport transfer',
    ],
    // Real images (demo URL — upload your own when editing)
    image:
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600',
    images: [
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600',
    ],
    rating: 4.9,
    reviews: 234,
    status: 'approved',
    createdAt: '2023-04-01',
    monthlyCosts: {
      staff: 2800,
      utilities: 600,
      maintenance: 400,
      supplies: 900,
      marketing: 300,
      other: 200,
    },
    governmentDocs: [
      makeDoc('d1', 'tin', 'TIN Certificate'),
      makeDoc('d2', 'business-license', 'Business License'),
      makeDoc('d3', 'land-title', 'Land Title Deed'),
      makeDoc('d4', 'fire-safety', 'Fire Safety Certificate'),
    ],
    verificationStatus: 'verified',
  },
  {
    id: 'h2',
    hostId: 'host1',
    name: 'Zanzibar Beach Hostel',
    type: 'hostel',
    placeId: 'zanzibar',
    description:
      'Budget-friendly beach hostel with shared dorms and private rooms steps from the ocean.',
    pricePerNight: 25,
    rooms: 12,
    maxGuests: 36,
    amenities: ['WiFi', 'Pool', 'Breakfast', 'Kitchen'],
    features: ['Beachfront', 'Surf rental', 'Sunset bar'],
    image:
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600',
    images: [
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600',
    ],
    rating: 4.5,
    reviews: 178,
    status: 'approved',
    createdAt: '2023-06-10',
    monthlyCosts: {
      staff: 800,
      utilities: 250,
      maintenance: 150,
      supplies: 300,
      marketing: 100,
      other: 80,
    },
    governmentDocs: [
      makeDoc('d5', 'tin', 'TIN Certificate'),
      makeDoc('d6', 'business-license', 'Business License'),
      makeDoc('d7', 'health-permit', 'Health Permit'),
    ],
    verificationStatus: 'verified',
  },
  {
    id: 'h3',
    hostId: 'host1',
    name: 'Materuni Homestay',
    type: 'homestay',
    placeId: 'materuni',
    description:
      'Authentic Chagga family homestay with coffee farm tours and home-cooked meals.',
    pricePerNight: 30,
    rooms: 4,
    maxGuests: 8,
    amenities: ['Breakfast', 'Coffee Farm', 'Home Cooking'],
    features: ['Waterfall view', 'Cultural experience', 'Farm tour'],
    image:
      'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600',
    images: [
      'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600',
    ],
    rating: 4.8,
    reviews: 56,
    status: 'pending',
    createdAt: '2024-11-20',
    monthlyCosts: {
      staff: 200,
      utilities: 60,
      maintenance: 40,
      supplies: 80,
      marketing: 30,
      other: 20,
    },
    governmentDocs: [
      makeDoc('d8', 'tin', 'TIN Certificate', 'pending'),
    ],
    verificationStatus: 'submitted',
  },
];

/* ================================================================== */
/*  HOST BOOKINGS                                                      */
/* ================================================================== */

export const demoHostBookings: HostBooking[] = [
  {
    id: 'hb1',
    propertyId: 'h1',
    touristName: 'Jane Smith',
    touristEmail: 'jane@example.com',
    checkIn: '2025-03-01',
    checkOut: '2025-03-04',
    nights: 3,
    guests: 3,
    total: 4050,
    commission: 405,
    netEarning: 3645,
    status: 'confirmed',
    createdAt: '2025-01-15',
  },
  {
    id: 'hb2',
    propertyId: 'h1',
    touristName: 'Tom Brown',
    touristEmail: 'tom@example.com',
    checkIn: '2025-02-10',
    checkOut: '2025-02-13',
    nights: 3,
    guests: 2,
    total: 2700,
    commission: 270,
    netEarning: 2430,
    status: 'completed',
    createdAt: '2025-01-05',
  },
  {
    id: 'hb3',
    propertyId: 'h2',
    touristName: 'Emma Wilson',
    touristEmail: 'emma@example.com',
    checkIn: '2025-02-20',
    checkOut: '2025-02-23',
    nights: 3,
    guests: 2,
    total: 150,
    commission: 15,
    netEarning: 135,
    status: 'confirmed',
    createdAt: '2025-01-18',
  },
  {
    id: 'hb4',
    propertyId: 'h2',
    touristName: 'Michael Chen',
    touristEmail: 'mike@example.com',
    checkIn: '2025-03-05',
    checkOut: '2025-03-08',
    nights: 3,
    guests: 4,
    total: 300,
    commission: 30,
    netEarning: 270,
    status: 'pending',
    createdAt: '2025-01-20',
  },
  {
    id: 'hb5',
    propertyId: 'h1',
    touristName: 'Sarah Johnson',
    touristEmail: 'sarah@example.com',
    checkIn: '2025-01-10',
    checkOut: '2025-01-14',
    nights: 4,
    guests: 2,
    total: 3600,
    commission: 360,
    netEarning: 3240,
    status: 'completed',
    createdAt: '2024-12-28',
  },
];

/* ================================================================== */
/*  PROPERTY TYPES                                                     */
/* ================================================================== */

export const propertyTypes = [
  { value: 'hostel', label: 'Hostel' },
  { value: 'hotel', label: 'Hotel' },
  { value: 'lodge', label: 'Lodge' },
  { value: 'homestay', label: 'Homestay' },
  { value: 'guesthouse', label: 'Guesthouse' },
  { value: 'camp', label: 'Tented Camp' },
] as const;

/* ================================================================== */
/*  AMENITIES & FEATURES                                               */
/* ================================================================== */

export const amenityOptions = [
  'WiFi',
  'Breakfast',
  'Pool',
  'AC',
  'Restaurant',
  'Bar',
  'Parking',
  'Room Service',
  'Safari',
  'Kitchen',
  'Laundry',
  'Gym',
  'Spa',
  'Airport Transfer',
  'Pet Friendly',
];

export const featureOptions = [
  'Ocean view',
  'Mountain view',
  'Savanna view',
  'Lake view',
  'Garden',
  'Beachfront',
  'Waterfall view',
  'Sunset deck',
  'Cultural experience',
  'Farm tour',
  'Private guide',
  'Butterfly garden',
  'Rooftop terrace',
];

/* ================================================================== */
/*  GOVERNMENT DOCUMENT TYPES                                          */
/* ================================================================== */

export const govDocTypes = [
  { value: 'tin', label: 'TIN Certificate', required: true },
  { value: 'business-license', label: 'Business License', required: true },
  { value: 'land-title', label: 'Land Title / Lease', required: true },
  { value: 'fire-safety', label: 'Fire Safety Certificate', required: false },
  { value: 'health-permit', label: 'Health Permit', required: false },
  { value: 'other', label: 'Other Document', required: false },
] as const;

/* ================================================================== */
/*  WORKERS                                                            */
/* ================================================================== */

export const demoWorkers: Worker[] = [
  {
    id: 'w1',
    hostId: 'host1',
    propertyId: 'h1',
    name: 'John Mollel',
    role: 'manager',
    phone: '+255 754 111 222',
    email: 'john@serengetilodge.com',
    photo: 'https://i.pravatar.cc/150?img=15',
    salary: 900,
    shift: 'full-day',
    startDate: '2023-04-01',
    status: 'active',
  },
  {
    id: 'w2',
    hostId: 'host1',
    propertyId: 'h1',
    name: 'Grace Mushi',
    role: 'chef',
    phone: '+255 754 222 333',
    photo: 'https://i.pravatar.cc/150?img=47',
    salary: 600,
    shift: 'morning',
    startDate: '2023-05-15',
    status: 'active',
  },
  {
    id: 'w3',
    hostId: 'host1',
    propertyId: 'h1',
    name: 'Peter Ngoi',
    role: 'security',
    phone: '+255 754 333 444',
    photo: 'https://i.pravatar.cc/150?img=20',
    salary: 350,
    shift: 'night',
    startDate: '2023-06-01',
    status: 'active',
  },
  {
    id: 'w4',
    hostId: 'host1',
    propertyId: 'h2',
    name: 'Amina Said',
    role: 'housekeeper',
    phone: '+255 754 444 555',
    photo: 'https://i.pravatar.cc/150?img=44',
    salary: 250,
    shift: 'morning',
    startDate: '2023-07-10',
    status: 'active',
  },
  {
    id: 'w5',
    hostId: 'host1',
    propertyId: 'h2',
    name: 'Rashid Ali',
    role: 'waiter',
    phone: '+255 754 555 666',
    photo: 'https://i.pravatar.cc/150?img=11',
    salary: 200,
    shift: 'evening',
    startDate: '2023-08-20',
    status: 'on-leave',
    notes: 'Back on 15 Feb',
  },
  {
    id: 'w6',
    hostId: 'host1',
    propertyId: 'h3',
    name: 'Eliya Chagga',
    role: 'guide',
    phone: '+255 754 666 777',
    photo: 'https://i.pravatar.cc/150?img=8',
    salary: 400,
    shift: 'rotating',
    startDate: '2024-01-05',
    status: 'active',
  },
];

/* ================================================================== */
/*  WORKER ROLES & SHIFTS                                              */
/* ================================================================== */

export const workerRoles = [
  { value: 'manager', label: 'Manager' },
  { value: 'chef', label: 'Chef' },
  { value: 'housekeeper', label: 'Housekeeper' },
  { value: 'security', label: 'Security' },
  { value: 'waiter', label: 'Waiter' },
  { value: 'guide', label: 'Tour Guide' },
  { value: 'receptionist', label: 'Receptionist' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'driver', label: 'Driver' },
] as const;

export const shiftOptions = [
  { value: 'morning', label: 'Morning (6 AM – 2 PM)' },
  { value: 'evening', label: 'Evening (2 PM – 10 PM)' },
  { value: 'night', label: 'Night (10 PM – 6 AM)' },
  { value: 'full-day', label: 'Full Day' },
  { value: 'rotating', label: 'Rotating' },
] as const;