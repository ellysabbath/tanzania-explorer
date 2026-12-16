
/* ================================================================== */
/*  TANZANIA EXPLORER — TYPES                                          */
/* ================================================================== */

/* ================================================================ */
/*  COMMON                                                           */
/* ================================================================ */

export type BudgetLevel = 'low' | 'mid' | 'high';

export type PlaceCategory =
  | 'safari'
  | 'beach'
  | 'mountain'
  | 'culture'
  | 'hidden';

export type PaymentMethod =
  | 'wallet'
  | 'cash'
  | 'mpesa'
  | 'tigopesa'
  | 'airtel'
  | 'halopesa'
  | 'bank'
  | 'card';

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded';

export type PaymentDirection = 'out' | 'in';

export type IDType = 'nin' | 'passport';

export type PlatformTransactionType =
  | 'guide_commission'
  | 'stay_commission'
  | 'property_fee'
  | 'topup';

export type TouristTransactionType =
  | 'topup'
  | 'booking'
  | 'refund'
  | 'fee';

/* ================================================================ */
/*  USER                                                             */
/* ================================================================ */

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'tourist' | 'guide' | 'host' | 'admin';
  language: string;
  currency: 'TZS' | 'USD' | 'EUR';
  budgetType: BudgetLevel;
  interests: string[];
  travelStyle: string;
  avatar?: string;
}

/* ================================================================ */
/*  PLACES                                                           */
/* ================================================================ */

export interface Place {
  id: string;
  name: string;
  region: string;
  category: PlaceCategory;
  rating: number;
  reviews: number;
  budgetTag: BudgetLevel;
  image: string;
  gallery: string[];
  description: string;
  history: string;
  mapUrl: string;
  howToGetThere: {
    mode: string;
    cost: string;
    time: string;
  }[];
  bestTime: string;
  entryFees: {
    citizen: number;
    resident: number;
    nonResident: number;
  };
  openingHours: string;
  safetyTips: string[];
  whatToWear: string[];
  nearby: string[];
  familyFriendly: boolean;
}

/* ================================================================ */
/*  BUDGET PLANNER                                                   */
/* ================================================================ */

export interface BudgetOption {
  level: BudgetLevel;
  label: string;
  accommodation: number;
  food: number;
  transport: number;
  guide: number;
  color: string;
  description: string;
  tips: string[];
}

/* ================================================================ */
/*  VERIFICATION / IDENTITY                                          */
/* ================================================================ */

export interface IdentityDocument {
  id: string;
  type: IDType;
  number: string;
  fileName: string;
  fileData: string;
  fileSize: number;
  uploadedAt: string;
  status: 'pending' | 'verified' | 'rejected';
  notes?: string;
}

export interface HostVerification {
  idType: IDType;
  idNumber: string;
  idDocument: IdentityDocument;
  businessAttachments: IdentityDocument[];
  experienceYears: number;
  bio: string;
  previousWork?: string;
  verificationStatus:
    | 'incomplete'
    | 'submitted'
    | 'verified'
    | 'rejected';
  submittedAt?: string;
  verifiedAt?: string;
  rejectionReason?: string;
}

export interface GovDocument {
  id: string;
  type:
    | 'tin'
    | 'business-license'
    | 'land-title'
    | 'fire-safety'
    | 'health-permit'
    | 'other';
  name: string;
  fileName: string;
  fileData: string;
  fileSize: number;
  uploadedAt: string;
  status: 'pending' | 'verified' | 'rejected';
  notes?: string;
}

/* ================================================================ */
/*  GUIDES                                                           */
/* ================================================================ */

export interface Guide {
  id: string;
  name: string;
  photo: string;
  languages: string[];
  experience: number;
  rating: number;
  reviews: number;
  pricePerDay: number;
  bio: string;
  specialties: string[];
  verified?: boolean;
  idType?: IDType;
  idNumber?: string;
  idDocument?: IdentityDocument;
  licenseAttachment?: IdentityDocument;
  verificationStatus?:
    | 'incomplete'
    | 'submitted'
    | 'verified'
    | 'rejected';
}

export interface GuideProfile {
  userId: string;
  bio: string;
  languages: string[];
  specialties: string[];
  pricePerDay: number;
  experience: number;
  availableDays: string[];
}

export interface GuideBillingEntry {
  id: string;
  guideId: string;
  guideName: string;
  bookingId: string;
  touristName: string;
  touristEmail: string;
  placeId?: string;
  placeName?: string;
  date: string;
  grossAmount: number;
  commission: number;
  netAmount: number;
  direction: 'in' | 'out';
  description: string;
  reference: string;
  invoiceNumber: string;
  timestamp: string;
  year: number;
  status: PaymentStatus;
  method: PaymentMethod;
  commissionRate: number;
}

/* ================================================================ */
/*  ACCOMMODATION                                                    */
/* ================================================================ */

export interface Accommodation {
  id: string;
  name: string;
  placeId: string;
  hostId?: string;
  type:
    | 'hostel'
    | 'hotel'
    | 'lodge'
    | 'homestay'
    | 'guesthouse'
    | 'camp';
  budget: BudgetLevel;
  pricePerNight: number;
  rating: number;
  reviews: number;
  amenities: string[];
  features?: string[];
  description?: string;
  history?: string;
  image: string;
  gallery?: string[];
  rooms?: number;
  maxGuests?: number;
  address?: string;
  mapUrl?: string;
  checkInTime?: string;
  checkOutTime?: string;
  rules?: string[];
  cancellationPolicy?: string;
}

/* ================================================================ */
/*  HOST — SINGLE HostProperty DECLARATION                          */
/* ================================================================ */

export interface PropertyCosts {
  staff: number;
  utilities: number;
  maintenance: number;
  supplies: number;
  marketing: number;
  other: number;
}

export interface HostProperty {
  id: string;
  hostId: string;
  name: string;
  type:
    | 'hostel'
    | 'hotel'
    | 'lodge'
    | 'homestay'
    | 'guesthouse'
    | 'camp';
  placeId: string;
  description: string;
  pricePerNight: number;
  rooms: number;
  maxGuests: number;
  amenities: string[];
  features: string[];
  image: string;
  images: string[];
  rating: number;
  reviews: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  monthlyCosts: PropertyCosts;
  governmentDocs: GovDocument[];
  verificationStatus:
    | 'incomplete'
    | 'submitted'
    | 'verified'
    | 'rejected';
}

export interface HostBooking {
  id: string;
  propertyId: string;
  touristName: string;
  touristEmail: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  total: number;
  commission: number;
  netEarning: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface HostProfile {
  userId: string;
  businessName: string;
  bio: string;
  phone: string;
  email: string;
  address: string;
  region: string;
  taxId: string;
  licenseNumber: string;
  verified: boolean;
  joinedAt: string;
  bankName: string;
  bankAccount: string;
  mobileMoney: string;
  experienceYears?: number;
  verification?: HostVerification;
}

export interface Worker {
  id: string;
  hostId: string;
  propertyId: string;
  name: string;
  role:
    | 'manager'
    | 'chef'
    | 'housekeeper'
    | 'security'
    | 'waiter'
    | 'guide'
    | 'receptionist'
    | 'maintenance'
    | 'driver';
  phone: string;
  email?: string;
  photo?: string;
  salary: number;
  shift: 'morning' | 'evening' | 'night' | 'full-day' | 'rotating';
  startDate: string;
  status: 'active' | 'on-leave' | 'terminated';
  notes?: string;
}

/* ================================================================ */
/*  ITINERARY                                                        */
/* ================================================================ */

export interface ItineraryItem {
  placeId: string;
  days: number;
}

export interface Itinerary {
  id: string;
  name: string;
  items: ItineraryItem[];
  createdAt: string;
  completed?: boolean;
  completedAt?: string;
  rating?: number;
  review?: string;
  tripPhoto?: string;
}

/* ================================================================ */
/*  BOOKINGS                                                         */
/* ================================================================ */

export interface Booking {
  id: string;
  guideId?: string;
  stayId?: string;
  placeId?: string;
  touristName: string;
  touristEmail: string;
  date: string;
  people: number;
  budget: BudgetLevel;
  total: number;
  commission: number;
  netAmount: number;
  commissionRate: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  qrCode: string;
  createdAt: string;
}

/* ================================================================ */
/*  REVIEWS                                                          */
/* ================================================================ */

export interface Review {
  id: string;
  placeId?: string;
  guideId?: string;
  stayId?: string;
  userName: string;
  rating: number;
  comment: string;
  verified: boolean;
  date: string;
}

/* ================================================================ */
/*  PAYMENTS — PROPERTY                                              */
/* ================================================================ */

export interface PropertyPayment {
  id: string;
  propertyId: string;
  hostId: string;
  amount: number;
  method: PaymentMethod;
  reference: string;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
  notes?: string;
  receiptNumber: string;
  period: string;
  purpose: 'registration' | 'renewal' | 'verification';
}

/* ================================================================ */
/*  BILLING                                                          */
/* ================================================================ */

export interface BillingEntry {
  id: string;
  propertyId?: string;
  hostId: string;
  amount: number;
  direction: PaymentDirection;
  from: string;
  forWhat: string;
  method: PaymentMethod;
  reference: string;
  timestamp: string;
  status: PaymentStatus;
  invoiceNumber: string;
  year: number;
  segment?: string;
  notes?: string;
}

/* ================================================================ */
/*  TITHE PAYMENTS                                                   */
/* ================================================================ */

export interface TithePayment {
  id: string;
  type: 'tithe' | 'offering';
  amount: number;
  method: PaymentMethod;
  reference: string;
  paidAt: string;
  year: number;
  week: number;
  weekKey: string;
  receiptNumber: string;
}

/* ================================================================ */
/*  TOURIST TRANSACTIONS                                             */
/* ================================================================ */

export interface TouristTransaction {
  id: string;
  touristId: string;
  touristName: string;
  touristEmail: string;
  type: TouristTransactionType;
  amount: number;
  direction: 'in' | 'out';
  method: PaymentMethod;
  reference: string;
  invoiceNumber: string;
  timestamp: string;
  year: number;
  status: PaymentStatus;
  description: string;
  relatedId?: string;
  notes?: string;
}

/* ================================================================ */
/*  CONTRIBUTIONS                                                    */
/* ================================================================ */

export interface ContributionRecord {
  id: string;
  role: 'host' | 'guide' | 'tourist';
  name: string;
  email: string;
  amount: number;
  count: number;
  period: string;
  source: string;
}

/* ================================================================ */
/*  DEVICES                                                          */
/* ================================================================ */

export interface UserDevice {
  id: string;
  userId: string;
  name: string;
  type: 'desktop' | 'mobile' | 'tablet' | 'other';
  os: string;
  browser: string;
  ip: string;
  location: string;
  firstSeen: string;
  lastSeen: string;
  isCurrent?: boolean;
  deviceId: string;
}

/* ================================================================ */
/*  ACTIVITY                                                         */
/* ================================================================ */

export type ActivityType =
  | 'place_view'
  | 'guide_view'
  | 'stay_view'
  | 'booking_created'
  | 'booking_cancelled'
  | 'review_posted'
  | 'itinerary_created'
  | 'itinerary_updated'
  | 'itinerary_deleted'
  | 'wishlist_added'
  | 'wishlist_removed'
  | 'budget_calculated'
  | 'profile_updated'
  | 'login'
  | 'logout';

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description?: string;
  icon?: string;
  link?: string;
  meta?: Record<string, string | number>;
  createdAt: string;
  userId: string;
}
