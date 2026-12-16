
import type {
  GuideProfile,
  HostProperty,
  Booking,
  Review,
} from '../types';

/* ================================================================ */
/*  DEMO GUIDE PROFILES                                              */
/* ================================================================ */

export const demoGuideProfiles: GuideProfile[] = [
  {
    userId: 'g1',
    bio: 'Certified safari guide with 12 years experience in Northern Tanzania circuit.',
    languages: ['English', 'Swahili', 'French'],
    specialties: ['Safari', 'Photography Tours', 'Big Five'],
    pricePerDay: 80,
    experience: 12,
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  },
  {
    userId: 'g2',
    bio: 'Zanzibar cultural guide and beach specialist.',
    languages: ['English', 'Swahili', 'Arabic'],
    specialties: ['Culture', 'Beach', 'Food Tours'],
    pricePerDay: 65,
    experience: 8,
    availableDays: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },
  {
    userId: 'g3',
    bio: 'Mount Kilimanjaro mountain guide, 15 years, 200+ successful summits.',
    languages: ['English', 'Swahili', 'German'],
    specialties: ['Mountain', 'Kilimanjaro', 'Trekking'],
    pricePerDay: 120,
    experience: 15,
    availableDays: ['Mon', 'Tue', 'Wed', 'Sat', 'Sun'],
  },
];

/* ================================================================ */
/*  DEMO HOST PROPERTIES                                             */
/* ================================================================ */

export const demoHostProperties: HostProperty[] = [
  {
    id: 'h1',
    hostId: 'host1',
    name: 'Serengeti Safari Lodge',
    type: 'lodge',
    placeId: 'serengeti',

    description:
      'A beautiful safari lodge located near Serengeti National Park, offering comfortable accommodation and unforgettable wildlife experiences.',

    pricePerNight: 450,
    rooms: 25,
    maxGuests: 50,

    amenities: [
      'WiFi',
      'Breakfast',
      'Pool',
      'Safari',
    ],

    features: [
      'Wildlife Viewing',
      'Restaurant',
      'Swimming Pool',
      'Safari Tours',
      'Airport Transfer',
    ],

    image:
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600',

    images: [
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600',
    ],

    rating: 4.9,
    reviews: 120,
    status: 'approved',

    createdAt: '2025-01-05T08:00:00Z',

    monthlyCosts: {
      staff: 1200,
      utilities: 350,
      maintenance: 200,
      supplies: 400,
      marketing: 150,
      other: 100,
    },

    governmentDocs: [],

    verificationStatus: 'verified',
  },

  {
    id: 'h2',
    hostId: 'host1',
    name: 'Zanzibar Beach Hostel',
    type: 'hostel',
    placeId: 'zanzibar',

    description:
      'Affordable beach hostel in Zanzibar, suitable for backpackers and travellers looking for a relaxing beach experience.',

    pricePerNight: 25,
    rooms: 12,
    maxGuests: 30,

    amenities: [
      'WiFi',
      'Pool',
    ],

    features: [
      'Beach Access',
      'Shared Kitchen',
      'Swimming Pool',
      'Tour Booking',
    ],

    image:
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600',

    images: [
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600',
    ],

    rating: 4.5,
    reviews: 85,
    status: 'approved',

    createdAt: '2025-01-08T10:30:00Z',

    monthlyCosts: {
      staff: 500,
      utilities: 150,
      maintenance: 80,
      supplies: 120,
      marketing: 50,
      other: 40,
    },

    governmentDocs: [],

    verificationStatus: 'verified',
  },

  {
    id: 'h3',
    hostId: 'host1',
    name: 'Materuni Homestay',
    type: 'homestay',
    placeId: 'materuni',

    description:
      'A peaceful traditional homestay near Materuni Waterfalls, offering visitors local food, cultural experiences and coffee farm tours.',

    pricePerNight: 30,
    rooms: 5,
    maxGuests: 12,

    amenities: [
      'Breakfast',
      'Coffee Farm',
    ],

    features: [
      'Traditional Food',
      'Coffee Tours',
      'Waterfall Tours',
      'Cultural Experiences',
    ],

    image:
      'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600',

    images: [
      'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600',
      'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=600',
    ],

    rating: 4.8,
    reviews: 42,
    status: 'pending',

    createdAt: '2025-01-12T09:00:00Z',

    monthlyCosts: {
      staff: 250,
      utilities: 70,
      maintenance: 50,
      supplies: 100,
      marketing: 30,
      other: 25,
    },

    governmentDocs: [],

    verificationStatus: 'submitted',
  },
];

/* ================================================================ */
/*  DEMO BOOKINGS                                                    */
/* ================================================================ */

/*
  Commission rate: 10%
  Commission = Total * 10%
  Net amount = Total - Commission
*/

export const demoBookings: Booking[] = [
  {
    id: 'b1',
    guideId: 'g1',

    touristName: 'John Doe',
    touristEmail: 'john@example.com',

    date: '2025-02-15',
    people: 2,
    budget: 'mid',

    total: 160,
    commission: 16,
    netAmount: 144,
    commissionRate: 10,

    status: 'confirmed',

    qrCode: 'TX-ABC123',

    createdAt: '2025-01-10T10:00:00Z',
  },

  {
    id: 'b2',
    stayId: 'h1',

    touristName: 'Jane Smith',
    touristEmail: 'jane@example.com',

    date: '2025-03-01',
    people: 3,
    budget: 'high',

    total: 1350,
    commission: 135,
    netAmount: 1215,
    commissionRate: 10,

    status: 'pending',

    qrCode: 'TX-DEF456',

    createdAt: '2025-01-15T14:30:00Z',
  },

  {
    id: 'b3',
    guideId: 'g1',

    touristName: 'Mike Wilson',
    touristEmail: 'mike@example.com',

    date: '2025-02-20',
    people: 4,
    budget: 'mid',

    total: 320,
    commission: 32,
    netAmount: 288,
    commissionRate: 10,

    status: 'pending',

    qrCode: 'TX-GHI789',

    createdAt: '2025-01-18T09:15:00Z',
  },
];

/* ================================================================ */
/*  DEMO REVIEWS                                                     */
/* ================================================================ */

export const demoReviews: Review[] = [
  {
    id: 'r1',
    placeId: 'serengeti',
    guideId: 'g1',
    userName: 'Sarah Johnson',
    rating: 5,
    comment: 'Amazing guide! Saw the Big Five.',
    verified: true,
    date: '2024-08-15',
  },

  {
    id: 'r2',
    placeId: 'zanzibar',
    guideId: 'g2',
    userName: 'Emma Williams',
    rating: 5,
    comment: 'Best cultural tour ever.',
    verified: true,
    date: '2024-09-01',
  },

  {
    id: 'r3',
    stayId: 'h1',
    userName: 'Michael Chen',
    rating: 5,
    comment: 'Luxury lodge, great service.',
    verified: true,
    date: '2024-07-22',
  },
];
