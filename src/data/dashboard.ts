export type ItemStatus =
  | 'now'
  | 'upcoming'
  | 'request'
  | 'past'
  | 'cancelled'
  | 'blocked';

export type BookingTab = 'upcoming' | 'now' | 'past' | 'cancelled';

export interface DashboardItem {
  id: string;
  kind: 'booking' | 'blocked';
  status: ItemStatus;
  chipLabel: string;
  initials?: string;
  shortName: string;
  name: string;
  firstName?: string;
  subtitle?: string;
  guests?: string;
  checkInDate: string;
  checkOutDate: string;
  checkInText: string;
  checkOutText: string;
  rangeShort: string;
  nights: number;
  stayPrice?: string;
  youKeep?: string;
  fee?: string;
  youGet?: string;
  payoutDate?: string;
  payoutShort?: string;
  note: string;
  reviewBtn?: boolean;
  hiddenFromCal?: boolean;
  hiddenFromList?: boolean;
}

export interface TodoItem {
  title: string;
  sub: string;
  urgent: boolean;
  requestId?: string;
  done: boolean;
}

export interface MonthlyEarning {
  label: string;
  value: number;
  cur?: boolean;
  fut?: boolean;
}

export interface MessageItem {
  initials: string;
  name: string;
  firstName: string;
  preview: string;
  time: string;
  unread: boolean;
}

export interface ReviewCategory {
  name: string;
  score: string;
  width: number;
}

export interface PerformanceMetric {
  label: string;
  value: string;
  badge?: string;
}

export interface GeoCoords {
  lat: number;
  lng: number;
}

export interface StoredPhotoRef {
  id: string;
  name: string;
  order: number;
}

export interface PropertyPhoto {
  id: string;
  src: string;
  label: string;
  position?: string;
}

export const DEFAULT_PRICING_RULES: Record<string, boolean> = {
  peak: true,
  events: true,
  similar: true,
  weekends: true,
  gaps: true,
  reviews: false,
};

export const SAMPLE_PHOTO_LOOKUP: Record<
  string,
  { src: string; label: string; position?: string }
> = {
  s1: { src: '/images/goa-pool-view.jpg', label: 'Pool view', position: 'center 62%' },
  s2: { src: '/images/host-signin-hero.jpg', label: 'Sunset terrace', position: 'center 55%' },
  s3: { src: '/images/goa-pool-view.jpg', label: 'Archway & sea', position: 'center 25%' },
  s4: { src: '/images/host-signin-hero.jpg', label: 'Infinity deck', position: 'right 75%' },
  s5: { src: '/images/goa-pool-view.jpg', label: 'Garden courtyard', position: 'left 78%' },
  'p1-1': { src: '/images/goa-pool-view.jpg', label: 'Pool view', position: 'center 62%' },
  'p1-2': { src: '/images/host-signin-hero.jpg', label: 'Sunset terrace', position: 'center 55%' },
  'p1-3': { src: '/images/goa-pool-view.jpg', label: 'Archway & sea', position: 'center 25%' },
  'p1-4': { src: '/images/host-signin-hero.jpg', label: 'Infinity deck', position: 'right 75%' },
  'p1-5': { src: '/images/goa-pool-view.jpg', label: 'Garden courtyard', position: 'left 78%' },
  'p2-1': { src: '/images/host-signin-hero.jpg', label: 'River deck', position: 'center 55%' },
  'p2-2': { src: '/images/goa-pool-view.jpg', label: 'Courtyard pool', position: 'center 62%' },
  'p2-3': { src: '/images/host-signin-hero.jpg', label: 'Evening view', position: 'right 75%' },
  'p2-4': { src: '/images/goa-pool-view.jpg', label: 'Veranda', position: 'center 25%' },
  'p2-5': { src: '/images/goa-pool-view.jpg', label: 'Garden lawn', position: 'left 78%' },
};

export interface PropertyItem {
  id: string;
  name: string;
  type: string;
  spaceType?: 'entire' | 'private';
  location: string;
  street?: string;
  area?: string;
  stateName?: string;
  pinCode?: string;
  coordinates?: GeoCoords | null;
  pricePerNight: number;
  weekendPrice?: number;
  minPrice?: number;
  maxPrice?: number;
  smartPricingRules?: Record<string, boolean>;
  sleeps: number;
  bedrooms: number;
  beds?: number;
  bathrooms: number;
  amenities?: string[];
  photos?: PropertyPhoto[];
  photoRefs?: StoredPhotoRef[];
  description?: string;
  bookings: number;
  rating?: number;
  reviews?: number;
  status: 'published' | 'unpublished';
  image: string;
  smartPricing?: boolean;
  instantBook?: boolean;
  occupancyPct?: number;
  nextStay?: string;
  isNew?: boolean;
}

export type WizardStep =
  | 'type'
  | 'location'
  | 'basics'
  | 'amenities'
  | 'photos'
  | 'describe'
  | 'pricing';

export type WizardOrigin = 'onboarding' | 'properties' | 'dashboard';

export interface WizardPricingState {
  mode: 'smart' | 'fixed';
  basePrice: string;
  weekendPrice: string;
  minPrice: string;
  maxPrice: string;
  rules: Record<string, boolean>;
}

export interface WizardDraft {
  active: boolean;
  origin: WizardOrigin;
  editingPropertyId: string | null;
  step: WizardStep;
  placeType: string;
  spaceType: 'entire' | 'private';
  street: string;
  area: string;
  stateName: string;
  pinCode: string;
  coordinates: GeoCoords | null;
  guests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  photos: StoredPhotoRef[];
  title: string;
  description: string;
  pricing: WizardPricingState;
}

export interface BlockedDateRange {
  id: string;
  checkInDate: string;
  checkOutDate: string;
  note?: string;
}

export interface BookingDecision {
  status: 'upcoming' | 'declined';
  chipLabel: string;
  updatedAt: string;
}

export interface StoredHostProfile {
  fullName: string;
  email: string;
  phone: string;
  residenceAddress: string;
  bio: string;
  hostingSince: string;
  languages: string[];
  avatarPhotoId?: string;
  verificationType: VerificationEntityType;
  identityType: IdentityType;
  businessName: string;
  gstin: string;
  notifications: HostNotifications;
  notifyChannel: string;
}

export interface StoredPropertyItem {
  id: string;
  name: string;
  type: string;
  spaceType: 'entire' | 'private';
  location: string;
  street: string;
  area: string;
  stateName: string;
  pinCode: string;
  coordinates: GeoCoords | null;
  pricePerNight: number;
  weekendPrice: number;
  minPrice: number;
  maxPrice: number;
  smartPricingRules: Record<string, boolean>;
  sleeps: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  photos: StoredPhotoRef[];
  description: string;
  bookings: number;
  rating?: number;
  reviews?: number;
  status: 'published' | 'unpublished';
  smartPricing: boolean;
  instantBook: boolean;
  occupancyPct: number;
  nextStay?: string;
  isNew?: boolean;
}

export interface HostStoreData {
  version: 1;
  updatedAt: string;
  properties: StoredPropertyItem[];
  hostProfile: StoredHostProfile;
  bookingDecisions: Record<string, BookingDecision>;
  blockedDates: BlockedDateRange[];
  newListingDraft: WizardDraft;
  editDraft: WizardDraft | null;
}

export interface HostNotifications {
  bookingRequests: boolean;
  guestMessages: boolean;
  reviews: boolean;
  payouts: boolean;
}

export const IDENTITY_TYPES = [
  'Aadhaar',
  'PAN card',
  'Driving license',
  'Passport',
] as const;

export type IdentityType = (typeof IDENTITY_TYPES)[number];

export type VerificationEntityType = 'individual' | 'business';

export interface BusinessCertificateMeta {
  name: string;
  size: number;
  type: string;
}

export const PAYOUT_ACCOUNT_TYPES = ['Savings', 'Current'] as const;

export type PayoutAccountType = (typeof PAYOUT_ACCOUNT_TYPES)[number];

export interface HostPayoutDetails {
  accountHolderName: string;
  upiId: string;
  bankAccountNumber: string;
  ifscCode: string;
  bankName: string;
  branchName: string;
  accountType: PayoutAccountType;
}

export interface HostProfile {
  fullName: string;
  email: string;
  phone: string;
  residenceAddress: string;
  bio: string;
  hostingSince: string;
  languages: string[];
  avatarPhotoId?: string;
  verificationType: VerificationEntityType;
  identityType: IdentityType;
  identityNumber: string;
  businessName: string;
  businessCertificate: BusinessCertificateMeta | null;
  gstin: string;
  notifications: HostNotifications;
  notifyChannel: string;
  payoutAccount: string;
  payoutDetails: HostPayoutDetails;
}

export const ALL_LANGUAGES = [
  'English',
  'Hindi',
  'Konkani',
  'Marathi',
  'Portuguese',
  'Kannada',
] as const;

export const NOTIFY_CHANNELS = [
  'App notifications',
  'Email',
  'SMS',
  'WhatsApp',
  'App notifications & email',
] as const;

export const DEFAULT_HOST_PROFILE: HostProfile = {
  fullName: 'Maria Fernandes',
  email: 'maria.fernandes@example.com',
  phone: '+91 98220 41190',
  residenceAddress: '',
  bio: 'Joel and I restored Casa Assagao in 2018. We live ten minutes away and look after every stay ourselves.',
  hostingSince: '2019',
  languages: ['English', 'Hindi', 'Konkani', 'Portuguese'],
  verificationType: 'business',
  identityType: 'Aadhaar',
  identityNumber: '',
  businessName: '',
  businessCertificate: null,
  gstin: '',
  notifications: {
    bookingRequests: true,
    guestMessages: true,
    reviews: true,
    payouts: true,
  },
  notifyChannel: 'App notifications',
  payoutAccount: 'HDFC Bank ending 2291',
  payoutDetails: {
    accountHolderName: 'Maria Fernandes',
    upiId: '',
    bankAccountNumber: '',
    ifscCode: '',
    bankName: 'HDFC Bank',
    branchName: '',
    accountType: 'Savings',
  },
};

export const INITIAL_PROPERTIES: PropertyItem[] = [
  {
    id: 'p1',
    name: 'Casa Assagao',
    type: 'Villa',
    spaceType: 'entire',
    location: 'Assagao, North Goa',
    street: 'House 142, Badem Road',
    area: 'Assagao',
    stateName: 'Goa',
    pinCode: '403507',
    coordinates: { lat: 15.5919, lng: 73.7689 },
    pricePerNight: 27000,
    weekendPrice: 31000,
    minPrice: 22000,
    maxPrice: 38000,
    smartPricingRules: { ...DEFAULT_PRICING_RULES },
    sleeps: 8,
    bedrooms: 4,
    beds: 4,
    bathrooms: 4,
    amenities: [
      'Private pool',
      'Wi-Fi',
      'Air conditioning',
      'Kitchen',
      'Cook on request',
      'Free parking',
      'Garden',
      'Power backup',
    ],
    photos: [
      { id: 'p1-1', src: '/images/goa-pool-view.jpg', label: 'Pool view', position: 'center 62%' },
      { id: 'p1-2', src: '/images/host-signin-hero.jpg', label: 'Sunset terrace', position: 'center 55%' },
      { id: 'p1-3', src: '/images/goa-pool-view.jpg', label: 'Archway & sea', position: 'center 25%' },
      { id: 'p1-4', src: '/images/host-signin-hero.jpg', label: 'Infinity deck', position: 'right 75%' },
      { id: 'p1-5', src: '/images/goa-pool-view.jpg', label: 'Garden courtyard', position: 'left 78%' },
    ],
    description:
      'Restored Indo-Portuguese villa surrounded by swaying palms in Assagao, with a private pool, open veranda, and chef on request.',
    bookings: 41,
    rating: 4.97,
    reviews: 128,
    status: 'published',
    image: '/images/goa-pool-view.jpg',
    smartPricing: true,
    instantBook: true,
    occupancyPct: 81,
    nextStay: 'Rajiv Menon · 26 Dec',
  },
  {
    id: 'p2',
    name: 'Siolim Riverside Villa',
    type: 'Villa',
    spaceType: 'entire',
    location: 'Siolim, North Goa',
    street: 'Plot 18, Chapora Riverbank',
    area: 'Siolim',
    stateName: 'Goa',
    pinCode: '403517',
    coordinates: { lat: 15.6194, lng: 73.7676 },
    pricePerNight: 21000,
    weekendPrice: 24500,
    minPrice: 17000,
    maxPrice: 30000,
    smartPricingRules: { ...DEFAULT_PRICING_RULES },
    sleeps: 6,
    bedrooms: 3,
    beds: 3,
    bathrooms: 3,
    amenities: ['Private pool', 'Wi-Fi', 'Air conditioning', 'Kitchen', 'Garden', 'Workspace'],
    photos: [
      { id: 'p2-1', src: '/images/host-signin-hero.jpg', label: 'River deck', position: 'center 55%' },
      { id: 'p2-2', src: '/images/goa-pool-view.jpg', label: 'Courtyard pool', position: 'center 62%' },
      { id: 'p2-3', src: '/images/host-signin-hero.jpg', label: 'Evening view', position: 'right 75%' },
      { id: 'p2-4', src: '/images/goa-pool-view.jpg', label: 'Veranda', position: 'center 25%' },
      { id: 'p2-5', src: '/images/goa-pool-view.jpg', label: 'Garden lawn', position: 'left 78%' },
    ],
    description:
      'Quiet riverside retreat overlooking the Chapora backwaters in Siolim, designed for slow mornings and small family stays.',
    bookings: 0,
    status: 'unpublished',
    image: '/images/host-signin-hero.jpg',
    smartPricing: true,
    instantBook: false,
    occupancyPct: 0,
  },
];

export const TODAY = '2026-12-21';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const INITIAL_ITEMS: DashboardItem[] = [
  {
    id: 'b1',
    kind: 'booking',
    status: 'past',
    chipLabel: 'Completed',
    initials: 'SF',
    shortName: 'Sharma',
    name: 'Sharma family',
    firstName: 'Sharma',
    guests: '4 guests',
    checkInDate: '2026-12-01',
    checkOutDate: '2026-12-05',
    checkInText: 'Tue 1 Dec, 2 pm',
    checkOutText: 'Sat 5 Dec, 11 am',
    rangeShort: 'Tue 1 Dec – Sat 5 Dec',
    nights: 4,
    stayPrice: '₹1,04,000',
    fee: '−₹3,120',
    youGet: '₹1,00,880',
    payoutDate: 'Wed 2 Dec',
    payoutShort: 'Paid Wed 2 Dec',
    note: 'Left a 5-star review.',
    reviewBtn: true,
  },
  {
    id: 'b2',
    kind: 'booking',
    status: 'past',
    chipLabel: 'Completed',
    initials: 'LA',
    shortName: 'Leena',
    name: 'Leena and Arjun',
    firstName: 'Leena',
    guests: '2 guests',
    checkInDate: '2026-12-07',
    checkOutDate: '2026-12-10',
    checkInText: 'Mon 7 Dec, 2 pm',
    checkOutText: 'Thu 10 Dec, 11 am',
    rangeShort: 'Mon 7 Dec – Thu 10 Dec',
    nights: 3,
    stayPrice: '₹78,000',
    fee: '−₹2,340',
    youGet: '₹75,660',
    payoutDate: 'Tue 8 Dec',
    payoutShort: 'Paid Tue 8 Dec',
    note: 'Anniversary trip. Review pending from you.',
    reviewBtn: true,
  },
  {
    id: 'b3',
    kind: 'booking',
    status: 'past',
    chipLabel: 'Completed',
    initials: 'TB',
    shortName: 'Thomas',
    name: 'Thomas Becker',
    firstName: 'Thomas',
    guests: '3 guests',
    checkInDate: '2026-12-11',
    checkOutDate: '2026-12-16',
    checkInText: 'Fri 11 Dec, 2 pm',
    checkOutText: 'Wed 16 Dec, 11 am',
    rangeShort: 'Fri 11 Dec – Wed 16 Dec',
    nights: 5,
    stayPrice: '₹1,35,000',
    fee: '−₹4,050',
    youGet: '₹1,30,950',
    payoutDate: 'Sat 12 Dec',
    payoutShort: 'Paid Sat 12 Dec',
    note: 'Left a 5-star review.',
    reviewBtn: true,
  },
  {
    id: 'b4',
    kind: 'booking',
    status: 'cancelled',
    chipLabel: 'Cancelled',
    initials: 'RV',
    shortName: 'Rohit',
    name: 'Rohit Verma',
    firstName: 'Rohit',
    guests: '2 guests',
    checkInDate: '2026-12-16',
    checkOutDate: '2026-12-18',
    checkInText: 'Wed 16 Dec, 2 pm',
    checkOutText: 'Fri 18 Dec, 11 am',
    rangeShort: 'Wed 16 Dec – Fri 18 Dec',
    nights: 2,
    stayPrice: '₹54,000',
    youKeep: '₹27,000',
    fee: '−₹810',
    youGet: '₹26,190',
    payoutDate: 'Thu 17 Dec',
    payoutShort: 'Paid · 50% kept',
    note: 'Guest cancelled 5 days before. Under your moderate policy you keep 50%: ₹27,000.',
  },
  {
    id: 'b5',
    kind: 'booking',
    status: 'now',
    chipLabel: 'Staying now',
    initials: 'AK',
    shortName: 'Ananya',
    name: 'Ananya Kapoor',
    firstName: 'Ananya',
    guests: '2 adults, 2 children',
    checkInDate: '2026-12-18',
    checkOutDate: '2026-12-25',
    checkInText: 'Fri 18 Dec, 2 pm',
    checkOutText: 'Fri 25 Dec, 11 am',
    rangeShort: 'Fri 18 Dec – Fri 25 Dec',
    nights: 7,
    stayPrice: '₹1,89,000',
    fee: '−₹5,670',
    youGet: '₹1,83,330',
    payoutDate: 'Sat 19 Dec',
    payoutShort: 'Paid Sat 19 Dec',
    note: 'Rohan is vegetarian. Lourdes is cooking dinner on 24 Dec. Quiet room requested.',
  },
  {
    id: 'b6',
    kind: 'booking',
    status: 'upcoming',
    chipLabel: 'Upcoming',
    initials: 'RM',
    shortName: 'Rajiv',
    name: 'Rajiv Menon',
    firstName: 'Rajiv',
    guests: '6 guests',
    checkInDate: '2026-12-26',
    checkOutDate: '2027-01-01',
    checkInText: 'Sat 26 Dec, 2 pm',
    checkOutText: 'Fri 1 Jan, 11 am',
    rangeShort: 'Sat 26 Dec – Fri 1 Jan',
    nights: 6,
    stayPrice: '₹2,28,000',
    fee: '−₹6,840',
    youGet: '₹2,21,160',
    payoutDate: 'Sun 27 Dec',
    payoutShort: 'Paid Sun 27 Dec',
    note: 'New Year group. Asked about early check-in; they land at 11 am.',
  },
  {
    id: 'b7',
    kind: 'booking',
    status: 'upcoming',
    chipLabel: 'Upcoming',
    initials: 'SL',
    shortName: 'Sophie',
    name: 'Sophie Laurent',
    firstName: 'Sophie',
    guests: '2 guests',
    checkInDate: '2027-01-05',
    checkOutDate: '2027-01-09',
    checkInText: 'Tue 5 Jan, 2 pm',
    checkOutText: 'Sat 9 Jan, 11 am',
    rangeShort: 'Tue 5 Jan – Sat 9 Jan',
    nights: 4,
    stayPrice: '₹96,000',
    fee: '−₹2,880',
    youGet: '₹93,120',
    payoutDate: 'Wed 6 Jan',
    payoutShort: 'Paid Wed 6 Jan',
    note: 'First time in India. Asked for a taxi from the airport.',
  },
  {
    id: 'b8',
    kind: 'booking',
    status: 'request',
    chipLabel: 'Request',
    initials: 'KM',
    shortName: 'Kabir',
    name: 'Kabir Malhotra',
    firstName: 'Kabir',
    guests: '4 guests',
    checkInDate: '2027-01-14',
    checkOutDate: '2027-01-17',
    checkInText: 'Thu 14 Jan, 2 pm',
    checkOutText: 'Sun 17 Jan, 11 am',
    rangeShort: 'Thu 14 Jan – Sun 17 Jan',
    nights: 3,
    stayPrice: '₹72,000',
    fee: '−₹2,160',
    youGet: '₹69,840',
    payoutDate: 'After you accept',
    payoutShort: 'If you accept',
    note: 'Request to book. Reply within 18 hours or it expires. 6 past stays, rated 4.9 by hosts.',
  },
  {
    id: 'b9',
    kind: 'booking',
    status: 'upcoming',
    chipLabel: 'Upcoming',
    initials: 'NJ',
    shortName: 'Neha',
    name: 'Neha Joshi',
    firstName: 'Neha',
    guests: '5 guests',
    checkInDate: '2027-01-22',
    checkOutDate: '2027-01-26',
    checkInText: 'Fri 22 Jan, 2 pm',
    checkOutText: 'Tue 26 Jan, 11 am',
    rangeShort: 'Fri 22 Jan – Tue 26 Jan',
    nights: 4,
    stayPrice: '₹96,000',
    fee: '−₹2,880',
    youGet: '₹93,120',
    payoutDate: 'Sat 23 Jan',
    payoutShort: 'Paid Sat 23 Jan',
    note: 'Family trip with grandparents. Ground floor room requested.',
  },
  {
    id: 'k1',
    kind: 'blocked',
    status: 'blocked',
    chipLabel: 'Blocked',
    shortName: 'Blocked',
    name: 'Blocked · deep clean',
    subtitle: 'Casa Assagao',
    checkInDate: '2027-01-01',
    checkOutDate: '2027-01-03',
    checkInText: 'Fri 1 Jan',
    checkOutText: 'Sun 3 Jan',
    rangeShort: 'Fri 1 Jan – Sun 3 Jan',
    nights: 2,
    note: 'You blocked these nights for the pool service and deep clean.',
  },
];

export const INITIAL_TODOS: TodoItem[] = [
  {
    title: "Reply to Kabir's request",
    sub: 'Expires in 18 hours · 14–17 Jan',
    urgent: true,
    requestId: 'b8',
    done: false,
  },
  {
    title: 'Confirm cleaning for Fri 25 Dec',
    sub: 'Between Ananya out (11 am) and Rajiv in (2 pm)',
    urgent: false,
    done: false,
  },
  {
    title: 'Review Leena and Arjun',
    sub: '4 days left to leave a review',
    urgent: false,
    done: false,
  },
];

export const MONTHLY_EARNINGS: MonthlyEarning[] = [
  { label: '₹5.2L', value: 520000 },
  { label: '₹4.6L', value: 460000 },
  { label: '₹3.9L', value: 390000 },
  { label: '₹3.1L', value: 310000 },
  { label: '₹2.4L', value: 240000 },
  { label: '₹1.6L', value: 160000 },
  { label: '₹1.8L', value: 180000 },
  { label: '₹2.1L', value: 210000 },
  { label: '₹2.7L', value: 270000 },
  { label: '₹4.3L', value: 430000 },
  { label: '₹5.4L', value: 540000 },
  { label: '₹7.6L', value: 761000, cur: true },
  { label: '₹2.6L', value: 264000, fut: true },
];

export const MESSAGES: MessageItem[] = [
  {
    initials: 'AK',
    name: 'Ananya Kapoor',
    firstName: 'Ananya',
    preview: 'Is the pool heated in the evening? The kids want a night swim.',
    time: '2h',
    unread: true,
  },
  {
    initials: 'RM',
    name: 'Rajiv Menon',
    firstName: 'Rajiv',
    preview: 'We land at 11 am on the 26th. Any chance of early check-in?',
    time: '5h',
    unread: true,
  },
  {
    initials: 'SL',
    name: 'Sophie Laurent',
    firstName: 'Sophie',
    preview: 'Thank you, the taxi number is perfect!',
    time: 'Sat',
    unread: false,
  },
];

export const REVIEW_CATEGORIES: ReviewCategory[] = [
  { name: 'Cleanliness', score: '4.9', width: 90 },
  { name: 'Accuracy', score: '5.0', width: 100 },
  { name: 'Check-in', score: '4.9', width: 90 },
  { name: 'Communication', score: '5.0', width: 100 },
  { name: 'Location', score: '4.8', width: 80 },
  { name: 'Value', score: '4.8', width: 80 },
];

export interface ChatEntry {
  id: string;
  sender: 'guest' | 'host' | 'system';
  text: string;
  time: string;
  dateLabel?: string;
}

export interface ConversationItem {
  id: string;
  bookingId: string;
  guestName: string;
  firstName: string;
  initials: string;
  status: 'now' | 'upcoming' | 'request' | 'past';
  statusLabel: string;
  dates: string;
  guests: string;
  unread: boolean;
  lastTime: string;
  hostNote: string;
  messages: ChatEntry[];
}

export const INITIAL_CONVERSATIONS: ConversationItem[] = [
  {
    id: 'c-ananya',
    bookingId: 'b5',
    guestName: 'Ananya Kapoor',
    firstName: 'Ananya',
    initials: 'AK',
    status: 'now',
    statusLabel: 'Staying now',
    dates: 'Fri 18 Dec – Fri 25 Dec',
    guests: '2 adults, 2 children',
    unread: true,
    lastTime: '2h',
    hostNote: 'Rohan is vegetarian. Lourdes is cooking dinner on 24 Dec.',
    messages: [
      {
        id: 'm1',
        sender: 'host',
        dateLabel: 'Friday, 18 Dec',
        text: 'Welcome to Casa Assagao, Ananya! The keys are in the brass lockbox (code 4418). Let me know once you settle in.',
        time: '1:45 pm',
      },
      {
        id: 'm2',
        sender: 'guest',
        text: 'Thank you Maria! We just arrived — the house and pool look even better in person.',
        time: '2:20 pm',
      },
      {
        id: 'm3',
        sender: 'system',
        dateLabel: 'Today',
        text: 'Reminder: Lourdes is scheduled to cook vegetarian dinner on Thu 24 Dec at 7:30 pm.',
        time: '9:00 am',
      },
      {
        id: 'm4',
        sender: 'guest',
        text: 'Is the pool heated in the evening? The kids want a night swim.',
        time: '10:30 am',
      },
    ],
  },
  {
    id: 'c-rajiv',
    bookingId: 'b6',
    guestName: 'Rajiv Menon',
    firstName: 'Rajiv',
    initials: 'RM',
    status: 'upcoming',
    statusLabel: 'Arriving next',
    dates: 'Sat 26 Dec – Fri 1 Jan',
    guests: '6 guests',
    unread: true,
    lastTime: '5h',
    hostNote: 'New Year group. Asked about early check-in; they land at 11 am.',
    messages: [
      {
        id: 'm1',
        sender: 'host',
        dateLabel: 'Yesterday',
        text: 'Hi Rajiv, looking forward to hosting your group for New Year week! Standard check-in is 2 pm.',
        time: '4:10 pm',
      },
      {
        id: 'm2',
        sender: 'guest',
        dateLabel: 'Today',
        text: 'We land at 11 am on the 26th. Any chance of early check-in?',
        time: '7:40 am',
      },
    ],
  },
  {
    id: 'c-kabir',
    bookingId: 'b8',
    guestName: 'Kabir Malhotra',
    firstName: 'Kabir',
    initials: 'KM',
    status: 'request',
    statusLabel: 'Request',
    dates: 'Thu 14 Jan – Sun 17 Jan',
    guests: '4 guests',
    unread: false,
    lastTime: '1d',
    hostNote: 'Request to book · expires in 18 hours. Rated 4.9 by past hosts.',
    messages: [
      {
        id: 'm1',
        sender: 'system',
        dateLabel: 'Yesterday',
        text: 'Reservation request sent for 14–17 Jan · 4 guests · You get ₹69,840.',
        time: '2:15 pm',
      },
      {
        id: 'm2',
        sender: 'guest',
        text: 'Hi Maria! Would love to book Casa Assagao for a quiet family weekend in January. No parties, just good food and pool time.',
        time: '2:16 pm',
      },
    ],
  },
  {
    id: 'c-sophie',
    bookingId: 'b7',
    guestName: 'Sophie Laurent',
    firstName: 'Sophie',
    initials: 'SL',
    status: 'upcoming',
    statusLabel: 'Upcoming',
    dates: 'Tue 5 Jan – Sat 9 Jan',
    guests: '2 guests',
    unread: false,
    lastTime: 'Sat',
    hostNote: 'First time in India. Asked for a reliable airport taxi contact.',
    messages: [
      {
        id: 'm1',
        sender: 'guest',
        dateLabel: 'Saturday',
        text: 'Bonjour Maria! Could you recommend a reliable driver from Dabolim airport?',
        time: '11:05 am',
      },
      {
        id: 'm2',
        sender: 'host',
        text: 'Hi Sophie! You can call Ramesh at +91 98230 11245 — he knows the villa well and charges a fair fixed fare.',
        time: '11:18 am',
      },
      {
        id: 'm3',
        sender: 'guest',
        text: 'Thank you, the taxi number is perfect!',
        time: '11:32 am',
      },
    ],
  },
  {
    id: 'c-thomas',
    bookingId: 'b3',
    guestName: 'Thomas Becker',
    firstName: 'Thomas',
    initials: 'TB',
    status: 'past',
    statusLabel: 'Completed',
    dates: 'Fri 11 Dec – Wed 16 Dec',
    guests: '3 guests',
    unread: false,
    lastTime: '17 Dec',
    hostNote: 'Left a 5-star review praising the spotless pool and beach shack list.',
    messages: [
      {
        id: 'm1',
        sender: 'guest',
        dateLabel: '17 Dec',
        text: 'Thanks again for an unforgettable stay! Just left a 5-star review.',
        time: '6:12 pm',
      },
      {
        id: 'm2',
        sender: 'host',
        text: 'Thank you so much, Thomas! You are welcome back anytime.',
        time: '6:40 pm',
      },
    ],
  },
];

export const PERFORMANCE_METRICS: PerformanceMetric[] = [
  { label: 'Response rate', value: '100%', badge: 'Great' },
  { label: 'Average reply time', value: '12 min', badge: 'Great' },
  { label: 'Cancelled by you', value: '0', badge: 'Great' },
  { label: 'Nights booked in 2026', value: '68%' },
  { label: 'Repeat guests', value: '9' },
];
