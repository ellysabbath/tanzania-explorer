export type BudgetLevel = 'low' | 'mid' | 'high';
export type PlaceCategory = 'safari' | 'beach' | 'mountain' | 'culture' | 'hidden';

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
  howToGetThere: { mode: string; cost: string; time: string }[];
  bestTime: string;
  entryFees: { citizen: number; resident: number; nonResident: number };
  openingHours: string;
  safetyTips: string[];
  whatToWear: string[];
  nearby: string[];
  familyFriendly: boolean;
}


export interface HostProperty {
  id: string;
  hostId: string;         // link kwa user
  name: string;
  type: 'hostel' | 'hotel' | 'lodge' | 'homestay';
  placeId: string;
  pricePerNight: number;
  amenities: string[];
  image: string;
  rating: number;
  status: 'pending' | 'approved' | 'rejected';
}




export interface GuideProfile {
  userId: string;         // link kwa user
  bio: string;
  languages: string[];
  specialties: string[];
  pricePerDay: number;
  experience: number;
  availableDays: string[]; // ['Mon','Tue',...]
}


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
  // NEW
  verified?: boolean;
  idType?: IDType;
  idNumber?: string;
  idDocument?: IdentityDocument;
  licenseAttachment?: IdentityDocument;
  verificationStatus?: 'incomplete' | 'submitted' | 'verified' | 'rejected';
}

/* ================================================================== */
/*  GUIDE BILLING TYPES                                                */
/* ================================================================== */

export interface GuideBillingEntry {
  id: string;
  guideId: string;
  guideName: string;
  bookingId: string;
  touristName: string;
  touristEmail: string;
  placeId?: string;
  placeName?: string;
  date: string;             // trip date
  grossAmount: number;      // what the tourist paid
  commission: number;       // 3% platform commission
  netAmount: number;        // what the guide receives
  direction: 'in' | 'out';  // 'in' = guide receives, 'out' = commission to platform
  description: string;
  reference: string;
  invoiceNumber: string;
  timestamp: string;
  year: number;
  status: PaymentStatus;
  method: PaymentMethod;
  commissionRate: number;   // 0.03
}


export interface Accommodation {
  id: string;
  name: string;
  placeId: string;
  hostId?: string;               // link to host
  type: 'hostel' | 'hotel' | 'lodge' | 'homestay' | 'guesthouse' | 'camp';
  budget: BudgetLevel;
  pricePerNight: number;
  rating: number;
  reviews: number;
  amenities: string[];
  features?: string[];           // NEW
  description?: string;          // NEW
  history?: string;              // NEW
  image: string;
  gallery?: string[];            // NEW — multiple photos
  rooms?: number;                // NEW
  maxGuests?: number;            // NEW
  address?: string;              // NEW
  mapUrl?: string;               // NEW
  checkInTime?: string;          // NEW
  checkOutTime?: string;         // NEW
  rules?: string[];              // NEW
  cancellationPolicy?: string;   // NEW
}

export interface ItineraryItem {
  placeId: string;
  days: number;
}

export interface Itinerary {
  id: string;
  name: string;
  items: ItineraryItem[];
  createdAt: string;
  // NEW
  completed?: boolean;
  completedAt?: string;
  rating?: number;          // 1-5
  review?: string;
  tripPhoto?: string;       // base64 (optional)
}

/* ============ IDENTITY / VERIFICATION TYPES ============ */

export type IDType = 'nin' | 'passport';

export interface IdentityDocument {
  id: string;
  type: IDType;
  number: string;              // NIN or Passport number
  fileName: string;            // uploaded file name
  fileData: string;            // base64 data URL
  fileSize: number;
  uploadedAt: string;
  status: 'pending' | 'verified' | 'rejected';
  notes?: string;
}

export interface HostVerification {
  idType: IDType;                  // 'nin' or 'passport'
  idNumber: string;                // the actual NIN or passport number
  idDocument: IdentityDocument;    // uploaded scan/photo of the ID
  businessAttachments: IdentityDocument[]; // TIN, license, etc.
  experienceYears: number;         // how long they've been hosting
  bio: string;                     // host bio
  previousWork?: string;           // optional: prior experience / properties
  verificationStatus: 'incomplete' | 'submitted' | 'verified' | 'rejected';
  submittedAt?: string;
  verifiedAt?: string;
  rejectionReason?: string;
}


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
  // NEW
  commission: number;        // 3% of total
  netAmount: number;         // total - commission (guide receives this)
  commissionRate: number;    // 0.03
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  qrCode: string;
  createdAt: string;
}

// Add to PaymentMethod — already has 'cash', 'mpesa', etc.
// Add a special direction for commissions:
export type PlatformTransactionType =
  | 'guide_commission'
  | 'stay_commission'
  | 'property_fee'
  | 'topup';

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
}

export interface Review {
  id: string;
  placeId: string;
  userName: string;
 guideId?: string;       // NEW — review ya guide
  stayId?: string;  
  rating: number;
  comment: string;
  verified: boolean;
  date: string;
}

export interface TithePayment {
  id: string;
  type: 'tithe' | 'offering';
  amount: number;
  method: PaymentMethod;
  reference: string;
  paidAt: string;
  year: number;
  week: number;              // ISO week number 1-52
  weekKey: string;           // e.g. "2025-W03"
  receiptNumber: string;
}

export interface UserDevice {
  id: string;
  userId: string;
  name: string;              // e.g. "Chrome on Windows"
  type: 'desktop' | 'mobile' | 'tablet' | 'other';
  os: string;                // e.g. "Windows 11", "iOS 17"
  browser: string;           // e.g. "Chrome 120"
  ip: string;                // e.g. "41.59.xxx.xxx"
  location: string;          // e.g. "Arusha, Tanzania"
  firstSeen: string;         // ISO
  lastSeen: string;          // ISO
  isCurrent?: boolean;
  deviceId: string;          // fingerprint
}

export type TouristTransactionType =
  | 'topup'          // money in
  | 'booking'        // money out (tour booking)
  | 'refund'         // money in (refund)
  | 'fee';           // money out (service fee)

export interface TouristTransaction {
  id: string;
  touristId: string;
  touristName: string;
  touristEmail: string;
  type: TouristTransactionType;
  amount: number;               // positive USD
  direction: 'in' | 'out';
  method: PaymentMethod;
  reference: string;
  invoiceNumber: string;
  timestamp: string;            // ISO
  year: number;
  status: PaymentStatus;
  description: string;          // e.g. "Tour booking · Serengeti Safari"
  relatedId?: string;           // booking/guide/stay ID
  notes?: string;
}

export type PaymentDirection = 'out' | 'in';

export interface GovDocument {
  id: string;
  type: 'tin' | 'business-license' | 'land-title' | 'fire-safety' | 'health-permit' | 'other';
  name: string;              // display name
  fileName: string;          // original file name
  fileData: string;          // base64 data URL
  fileSize: number;          // bytes
  uploadedAt: string;        // ISO
  status: 'pending' | 'verified' | 'rejected';
  notes?: string;
}


export type PaymentMethod =
  | 'cash'
  | 'mpesa'
  | 'tigopesa'
  | 'airtel'
  | 'halopesa'
  | 'bank'
  | 'card';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface PropertyPayment {
  id: string;
  propertyId: string;
  hostId: string;
  amount: number;            // USD
  method: PaymentMethod;
  reference: string;         // e.g. M-Pesa code, bank ref
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
  notes?: string;
  receiptNumber: string;
  period: string;            // e.g. "2025-01" (month) or "2025" (year)
  purpose: 'registration' | 'renewal' | 'verification';
}

export interface ContributionRecord {
  id: string;
  role: 'host' | 'guide' | 'tourist';
  name: string;
  email: string;
  amount: number;          // USD contributed to platform profit
  count: number;           // # of transactions
  period: string;          // e.g. "2025-01"
  source: string;          // "commission" | "property-fee" | "booking" | "service-fee"
}
export interface BillingEntry {
  id: string;
  propertyId?: string;
  hostId: string;
  amount: number;             // USD (positive)
  direction: PaymentDirection; // 'out' = host paid platform, 'in' = platform paid host
  from: string;               // payer (host name or platform)
  forWhat: string;            // e.g. "Property Fee", "Booking Payout", "Top-up"
  method: PaymentMethod;
  reference: string;
  timestamp: string;          // ISO
  status: PaymentStatus;
  invoiceNumber: string;      // TX-INV-0001
  year: number;               // 2024, 2025, ...
  segment?: string;           // e.g. "Q1 2025", "Jan 2025", "Annual"
  notes?: string;
}

export interface HostProperty {
  id: string;
  hostId: string;
  name: string;
  type: 'hostel' | 'hotel' | 'lodge' | 'homestay' | 'guesthouse' | 'camp';
  placeId: string;
  description: string;
  pricePerNight: number;
  rooms: number;
  maxGuests: number;
  amenities: string[];
  features: string[];
  image: string;             // data URL (uploaded) OR url fallback
  images: string[];          // gallery
  rating: number;
  reviews: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  monthlyCosts: PropertyCosts;
  governmentDocs: GovDocument[];   // ⭐ NEW — gov attachments
  verificationStatus: 'incomplete' | 'submitted' | 'verified' | 'rejected';  // ⭐ NEW
}
export interface PropertyCosts {
  staff: number;           // monthly USD
  utilities: number;       // water, electricity
  maintenance: number;
  supplies: number;        // food, linens
  marketing: number;
  other: number;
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
  commission: number;      // platform fee (e.g. 10%)
  netEarning: number;      // total - commission
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

// Update HostProfile:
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
  // NEW
  experienceYears?: number;
  verification?: HostVerification;
}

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
  title: string;           // e.g. "Viewed Serengeti National Park"
  description?: string;    // e.g. "Safari · Mara region"
  icon?: string;           // lucide icon name (optional)
  link?: string;           // e.g. "/place/serengeti"
  meta?: Record<string, string | number>; // e.g. { total: 160 }
  createdAt: string;       // ISO
  userId: string;          // who did it
}

export interface Worker {
  id: string;
  hostId: string;
  propertyId: string;         // which property they work at
  name: string;
  role: 'manager' | 'chef' | 'housekeeper' | 'security' | 'waiter' | 'guide' | 'receptionist' | 'maintenance' | 'driver';
  phone: string;
  email?: string;
  photo?: string;
  salary: number;             // monthly USD
  shift: 'morning' | 'evening' | 'night' | 'full-day' | 'rotating';
  startDate: string;
  status: 'active' | 'on-leave' | 'terminated';
  notes?: string;
}