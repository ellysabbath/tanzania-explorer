import type { GuideProfile, HostProperty, Booking, Review } from '../types';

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

export const demoHostProperties: HostProperty[] = [
  {
    id: 'h1',
    hostId: 'host1',
    name: 'Serengeti Safari Lodge',
    type: 'lodge',
    placeId: 'serengeti',
    pricePerNight: 450,
    amenities: ['WiFi', 'Breakfast', 'Pool', 'Safari'],
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600',
    rating: 4.9,
    status: 'approved',
  },
  {
    id: 'h2',
    hostId: 'host1',
    name: 'Zanzibar Beach Hostel',
    type: 'hostel',
    placeId: 'zanzibar',
    pricePerNight: 25,
    amenities: ['WiFi', 'Pool'],
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600',
    rating: 4.5,
    status: 'approved',
  },
  {
    id: 'h3',
    hostId: 'host1',
    name: 'Materuni Homestay',
    type: 'homestay',
    placeId: 'materuni',
    pricePerNight: 30,
    amenities: ['Breakfast', 'Coffee Farm'],
    image: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600',
    rating: 4.8,
    status: 'pending',
  },
];

// Bookings za demo — zinaonyesha kwenye dashboards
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
    status: 'pending',
    qrCode: 'TX-GHI789',
    createdAt: '2025-01-18T09:15:00Z',
  },
];

export const demoReviews: Review[] = [
  { id: 'r1', placeId: 'serengeti', guideId: 'g1', userName: 'Sarah Johnson', rating: 5, comment: 'Amazing guide! Saw the Big Five.', verified: true, date: '2024-08-15' },
  { id: 'r2', placeId: 'zanzibar', guideId: 'g2', userName: 'Emma Williams', rating: 5, comment: 'Best cultural tour ever.', verified: true, date: '2024-09-01' },
  { id: 'r3', stayId: 'h1', userName: 'Michael Chen', rating: 5, comment: 'Luxury lodge, great service.', verified: true, date: '2024-07-22' },
];