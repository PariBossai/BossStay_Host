'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import {
  DEFAULT_HOST_PROFILE,
  DEFAULT_PRICING_RULES,
  IDENTITY_TYPES,
  INITIAL_PROPERTIES,
  SAMPLE_PHOTO_LOOKUP,
  type BlockedDateRange,
  type BookingDecision,
  type BusinessCertificateMeta,
  type GeoCoords,
  type HostPayoutDetails,
  type HostProfile,
  type HostStoreData,
  type IdentityType,
  type PropertyItem,
  type StoredHostProfile,
  type StoredPhotoRef,
  type StoredPropertyItem,
  type WizardDraft,
  type WizardOrigin,
  type WizardStep,
} from '@/data/dashboard';
import {
  clearAllPhotoBlobs,
  countPhotoBlobs,
  deletePhotoBlob,
  getAllPhotoBlobs,
  savePhotoBlob,
} from './photoDb';

export const HOST_STORAGE_KEY = 'bossstays:host:v1';
const LEGACY_PROFILE_KEY = 'bossstays-host-profile';

const VALID_STEPS: WizardStep[] = [
  'type',
  'location',
  'basics',
  'amenities',
  'photos',
  'describe',
  'pricing',
];

const VALID_ORIGINS: WizardOrigin[] = ['onboarding', 'properties', 'dashboard'];

const DEFAULT_BLOCKED_DATES: BlockedDateRange[] = [
  {
    id: 'k1',
    checkInDate: '2027-01-01',
    checkOutDate: '2027-01-03',
    note: 'You blocked these nights for the pool service and deep clean.',
  },
];

export function createDefaultNewListingDraft(
  origin: WizardOrigin = 'onboarding'
): WizardDraft {
  return {
    active: false,
    origin,
    editingPropertyId: null,
    step: 'type',
    placeType: 'Villa',
    spaceType: 'entire',
    street: '',
    area: '',
    stateName: 'Goa',
    pinCode: '',
    coordinates: null,
    guests: 1,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: [],
    photos: [],
    title: '',
    description: '',
    pricing: {
      mode: 'smart',
      basePrice: '16000',
      weekendPrice: '19200',
      minPrice: '12800',
      maxPrice: '25600',
      rules: { ...DEFAULT_PRICING_RULES },
    },
  };
}

function toStoredProfile(profile: HostProfile | StoredHostProfile): StoredHostProfile {
  return {
    fullName: typeof profile.fullName === 'string' ? profile.fullName : DEFAULT_HOST_PROFILE.fullName,
    email: typeof profile.email === 'string' ? profile.email : DEFAULT_HOST_PROFILE.email,
    phone: typeof profile.phone === 'string' ? profile.phone : DEFAULT_HOST_PROFILE.phone,
    residenceAddress:
      typeof profile.residenceAddress === 'string' ? profile.residenceAddress : '',
    bio: typeof profile.bio === 'string' ? profile.bio : DEFAULT_HOST_PROFILE.bio,
    hostingSince:
      typeof profile.hostingSince === 'string'
        ? profile.hostingSince
        : DEFAULT_HOST_PROFILE.hostingSince,
    languages: Array.isArray(profile.languages)
      ? profile.languages.filter((l): l is string => typeof l === 'string')
      : [...DEFAULT_HOST_PROFILE.languages],
    ...(typeof profile.avatarPhotoId === 'string' && profile.avatarPhotoId
      ? { avatarPhotoId: profile.avatarPhotoId }
      : {}),
    verificationType:
      profile.verificationType === 'individual' ? 'individual' : 'business',
    identityType: IDENTITY_TYPES.includes(profile.identityType as IdentityType)
      ? (profile.identityType as IdentityType)
      : 'Aadhaar',
    businessName: typeof profile.businessName === 'string' ? profile.businessName : '',
    gstin: typeof profile.gstin === 'string' ? profile.gstin : '',
    notifications: {
      bookingRequests: Boolean(profile.notifications?.bookingRequests ?? true),
      guestMessages: Boolean(profile.notifications?.guestMessages ?? true),
      reviews: Boolean(profile.notifications?.reviews ?? true),
      payouts: Boolean(profile.notifications?.payouts ?? true),
    },
    notifyChannel:
      typeof profile.notifyChannel === 'string'
        ? profile.notifyChannel
        : DEFAULT_HOST_PROFILE.notifyChannel,
  };
}

function sanitizePhotoRefs(raw: unknown): StoredPhotoRef[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { id: string; name?: unknown; order?: unknown } =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { id?: unknown }).id === 'string'
    )
    .map((item, idx) => ({
      id: item.id,
      name: typeof item.name === 'string' ? item.name : `Photo ${idx + 1}`,
      order: typeof item.order === 'number' && Number.isFinite(item.order) ? item.order : idx,
    }))
    .sort((a, b) => a.order - b.order)
    .map((item, idx) => ({ ...item, order: idx }));
}

function sanitizeCoords(raw: unknown): GeoCoords | null {
  if (!raw || typeof raw !== 'object') return null;
  const lat = (raw as { lat?: unknown }).lat;
  const lng = (raw as { lng?: unknown }).lng;
  if (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng)
  ) {
    return { lat, lng };
  }
  return null;
}

function sanitizeRules(raw: unknown): Record<string, boolean> {
  const out: Record<string, boolean> = { ...DEFAULT_PRICING_RULES };
  if (raw && typeof raw === 'object') {
    for (const key of Object.keys(DEFAULT_PRICING_RULES)) {
      const val = (raw as Record<string, unknown>)[key];
      if (typeof val === 'boolean') out[key] = val;
    }
  }
  return out;
}

function toStoredProperty(prop: PropertyItem | StoredPropertyItem): StoredPropertyItem {
  const photoRefs: StoredPhotoRef[] =
    'photoRefs' in prop && Array.isArray(prop.photoRefs)
      ? sanitizePhotoRefs(prop.photoRefs)
      : Array.isArray(prop.photos)
        ? prop.photos.map((p, idx) => ({
            id: p.id,
            name: 'label' in p ? p.label : p.name,
            order: idx,
          }))
        : [];

  return {
    id: prop.id,
    name: prop.name,
    type: prop.type,
    spaceType: prop.spaceType === 'private' ? 'private' : 'entire',
    location: prop.location,
    street: prop.street ?? '',
    area: prop.area ?? '',
    stateName: prop.stateName ?? 'Goa',
    pinCode: prop.pinCode ?? '',
    coordinates: sanitizeCoords(prop.coordinates),
    pricePerNight: Math.max(500, Number(prop.pricePerNight) || 16000),
    weekendPrice: Math.max(500, Number(prop.weekendPrice) || Number(prop.pricePerNight) || 19200),
    minPrice: Math.max(500, Number(prop.minPrice) || 12800),
    maxPrice: Math.max(500, Number(prop.maxPrice) || 25600),
    smartPricingRules: sanitizeRules(prop.smartPricingRules),
    sleeps: Math.max(1, Number(prop.sleeps) || 1),
    bedrooms: Math.max(1, Number(prop.bedrooms) || 1),
    beds: Math.max(1, Number(prop.beds) || 1),
    bathrooms: Math.max(1, Number(prop.bathrooms) || 1),
    amenities: Array.isArray(prop.amenities)
      ? prop.amenities.filter((a): a is string => typeof a === 'string')
      : [],
    photos: photoRefs,
    description: prop.description ?? '',
    bookings: Math.max(0, Number(prop.bookings) || 0),
    ...(typeof prop.rating === 'number' ? { rating: prop.rating } : {}),
    ...(typeof prop.reviews === 'number' ? { reviews: prop.reviews } : {}),
    status: prop.status === 'unpublished' ? 'unpublished' : 'published',
    smartPricing: prop.smartPricing !== false,
    instantBook: Boolean(prop.instantBook),
    occupancyPct: Math.max(0, Math.min(100, Number(prop.occupancyPct) || 0)),
    ...(typeof prop.nextStay === 'string' ? { nextStay: prop.nextStay } : {}),
    ...(prop.isNew ? { isNew: true } : {}),
  };
}

function sanitizeDraft(raw: unknown, fallback: WizardDraft): WizardDraft {
  if (!raw || typeof raw !== 'object') return fallback;
  const r = raw as Record<string, unknown>;
  const pricingRaw = (r.pricing ?? {}) as Record<string, unknown>;
  return {
    active: Boolean(r.active),
    origin: VALID_ORIGINS.includes(r.origin as WizardOrigin)
      ? (r.origin as WizardOrigin)
      : fallback.origin,
    editingPropertyId:
      typeof r.editingPropertyId === 'string' ? r.editingPropertyId : null,
    step: VALID_STEPS.includes(r.step as WizardStep)
      ? (r.step as WizardStep)
      : fallback.step,
    placeType: typeof r.placeType === 'string' ? r.placeType : fallback.placeType,
    spaceType: r.spaceType === 'private' ? 'private' : 'entire',
    street: typeof r.street === 'string' ? r.street : '',
    area: typeof r.area === 'string' ? r.area : '',
    stateName: typeof r.stateName === 'string' ? r.stateName : 'Goa',
    pinCode: typeof r.pinCode === 'string' ? r.pinCode : '',
    coordinates: sanitizeCoords(r.coordinates),
    guests: typeof r.guests === 'number' && r.guests >= 1 ? r.guests : 1,
    bedrooms: typeof r.bedrooms === 'number' && r.bedrooms >= 1 ? r.bedrooms : 1,
    beds: typeof r.beds === 'number' && r.beds >= 1 ? r.beds : 1,
    bathrooms: typeof r.bathrooms === 'number' && r.bathrooms >= 1 ? r.bathrooms : 1,
    amenities: Array.isArray(r.amenities)
      ? r.amenities.filter((a): a is string => typeof a === 'string')
      : [],
    photos: sanitizePhotoRefs(r.photos),
    title: typeof r.title === 'string' ? r.title : '',
    description: typeof r.description === 'string' ? r.description : '',
    pricing: {
      mode: pricingRaw.mode === 'fixed' ? 'fixed' : 'smart',
      basePrice:
        typeof pricingRaw.basePrice === 'string'
          ? pricingRaw.basePrice
          : fallback.pricing.basePrice,
      weekendPrice:
        typeof pricingRaw.weekendPrice === 'string'
          ? pricingRaw.weekendPrice
          : fallback.pricing.weekendPrice,
      minPrice:
        typeof pricingRaw.minPrice === 'string'
          ? pricingRaw.minPrice
          : fallback.pricing.minPrice,
      maxPrice:
        typeof pricingRaw.maxPrice === 'string'
          ? pricingRaw.maxPrice
          : fallback.pricing.maxPrice,
      rules: sanitizeRules(pricingRaw.rules),
    },
  };
}

function createDraftFromProperty(
  prop: StoredPropertyItem,
  origin: WizardOrigin
): WizardDraft {
  return {
    active: true,
    origin,
    editingPropertyId: prop.id,
    step: 'type',
    placeType: prop.type,
    spaceType: prop.spaceType,
    street: prop.street,
    area: prop.area,
    stateName: prop.stateName,
    pinCode: prop.pinCode,
    coordinates: prop.coordinates ? { ...prop.coordinates } : null,
    guests: prop.sleeps,
    bedrooms: prop.bedrooms,
    beds: prop.beds,
    bathrooms: prop.bathrooms,
    amenities: [...prop.amenities],
    photos: prop.photos.map((p, idx) => ({ id: p.id, name: p.name, order: idx })),
    title: prop.name,
    description: prop.description,
    pricing: {
      mode: prop.smartPricing ? 'smart' : 'fixed',
      basePrice: String(prop.pricePerNight),
      weekendPrice: String(prop.weekendPrice),
      minPrice: String(prop.minPrice),
      maxPrice: String(prop.maxPrice),
      rules: { ...DEFAULT_PRICING_RULES, ...prop.smartPricingRules },
    },
  };
}

function createDefaultStoreData(): HostStoreData {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    properties: INITIAL_PROPERTIES.map(toStoredProperty),
    hostProfile: toStoredProfile(DEFAULT_HOST_PROFILE),
    bookingDecisions: {},
    blockedDates: DEFAULT_BLOCKED_DATES.map((b) => ({ ...b })),
    newListingDraft: createDefaultNewListingDraft('onboarding'),
    editDraft: null,
  };
}

function sanitizeForStorage(data: HostStoreData): HostStoreData {
  return {
    version: 1,
    updatedAt: data.updatedAt,
    properties: data.properties.map(toStoredProperty),
    hostProfile: toStoredProfile(data.hostProfile),
    bookingDecisions: Object.fromEntries(
      Object.entries(data.bookingDecisions).map(([id, dec]) => [
        id,
        {
          status: dec.status === 'declined' ? 'declined' : 'upcoming',
          chipLabel: dec.chipLabel,
          updatedAt: dec.updatedAt,
        },
      ])
    ),
    blockedDates: data.blockedDates.map((b) => ({
      id: b.id,
      checkInDate: b.checkInDate,
      checkOutDate: b.checkOutDate,
      ...(b.note ? { note: b.note } : {}),
    })),
    newListingDraft: sanitizeDraft(
      data.newListingDraft,
      createDefaultNewListingDraft('onboarding')
    ),
    editDraft: data.editDraft
      ? sanitizeDraft(data.editDraft, createDefaultNewListingDraft('properties'))
      : null,
  };
}

function parseStoredData(raw: string): { data: HostStoreData; warning: string | null } {
  const defaults = createDefaultStoreData();
  try {
    const parsed = JSON.parse(raw) as Partial<HostStoreData>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return {
        data: defaults,
        warning: 'Saved data had an unrecognized format and was reset to defaults.',
      };
    }

    const properties = Array.isArray(parsed.properties)
      ? parsed.properties
          .filter(
            (p): p is StoredPropertyItem =>
              typeof p === 'object' &&
              p !== null &&
              typeof (p as { id?: unknown }).id === 'string' &&
              typeof (p as { name?: unknown }).name === 'string'
          )
          .map(toStoredProperty)
      : defaults.properties;

    const blockedDates = Array.isArray(parsed.blockedDates)
      ? parsed.blockedDates
          .filter(
            (b): b is BlockedDateRange =>
              typeof b === 'object' &&
              b !== null &&
              typeof b.id === 'string' &&
              typeof b.checkInDate === 'string' &&
              typeof b.checkOutDate === 'string' &&
              b.checkOutDate > b.checkInDate
          )
          .map((b) => ({
            id: b.id,
            checkInDate: b.checkInDate,
            checkOutDate: b.checkOutDate,
            ...(typeof b.note === 'string' && b.note.trim() ? { note: b.note } : {}),
          }))
      : defaults.blockedDates;

    const bookingDecisions: Record<string, BookingDecision> = {};
    if (parsed.bookingDecisions && typeof parsed.bookingDecisions === 'object') {
      for (const [id, dec] of Object.entries(parsed.bookingDecisions)) {
        if (dec && typeof dec === 'object') {
          const status = (dec as { status?: unknown }).status;
          if (status === 'upcoming' || status === 'declined') {
            bookingDecisions[id] = {
              status,
              chipLabel:
                typeof (dec as { chipLabel?: unknown }).chipLabel === 'string'
                  ? (dec as { chipLabel: string }).chipLabel
                  : status === 'upcoming'
                    ? 'Upcoming'
                    : 'Declined',
              updatedAt:
                typeof (dec as { updatedAt?: unknown }).updatedAt === 'string'
                  ? (dec as { updatedAt: string }).updatedAt
                  : new Date().toISOString(),
            };
          }
        }
      }
    }

    return {
      data: {
        version: 1,
        updatedAt:
          typeof parsed.updatedAt === 'string'
            ? parsed.updatedAt
            : new Date().toISOString(),
        properties,
        hostProfile: toStoredProfile(
          (parsed.hostProfile as StoredHostProfile) ?? defaults.hostProfile
        ),
        bookingDecisions,
        blockedDates,
        newListingDraft: sanitizeDraft(
          parsed.newListingDraft,
          createDefaultNewListingDraft('onboarding')
        ),
        editDraft: parsed.editDraft
          ? sanitizeDraft(
              parsed.editDraft,
              createDefaultNewListingDraft('properties')
            )
          : null,
      },
      warning: null,
    };
  } catch {
    return {
      data: defaults,
      warning: 'Saved browser data was corrupted and could not be read. Using defaults.',
    };
  }
}

interface SensitiveProfileMemory {
  identityNumber: string;
  businessCertificate: BusinessCertificateMeta | null;
  payoutAccount: string;
  payoutDetails: HostPayoutDetails;
}

function summarizePayoutAccount(details: HostPayoutDetails, fallback: string) {
  const digits = details.bankAccountNumber.replace(/\D/g, '');
  if (details.bankName.trim() && digits.length >= 4) {
    return `${details.bankName.trim()} ending ${digits.slice(-4)}`;
  }
  if (details.upiId.trim()) {
    return `UPI · ${details.upiId.trim()}`;
  }
  return fallback;
}

interface HostStoreContextValue {
  hydrated: boolean;
  storageWarning: string | null;
  idbPhotoCount: number;
  store: HostStoreData;
  properties: PropertyItem[];
  hostProfile: HostProfile;
  hostAvatarUrl: string | null;
  saveHostProfile: (next: HostProfile) => void;
  setHostAvatar: (file: File) => Promise<void>;
  removeHostAvatar: () => void;
  saveProperty: (updated: PropertyItem | StoredPropertyItem) => PropertyItem;
  togglePropertyPublish: (id: string) => PropertyItem | null;
  deleteProperty: (id: string) => PropertyItem | null;
  recordBookingDecision: (id: string, status: 'upcoming' | 'declined') => void;
  addBlockedDate: (range: Omit<BlockedDateRange, 'id'>) => BlockedDateRange;
  removeBlockedDate: (id: string) => void;
  openNewListingWizard: (origin: WizardOrigin) => void;
  updateNewListingDraft: (patch: Partial<WizardDraft>) => void;
  closeNewListingWizard: () => void;
  discardNewListingDraft: () => void;
  openEditWizard: (propertyId: string, origin: WizardOrigin) => void;
  updateEditDraft: (patch: Partial<WizardDraft>) => void;
  closeEditWizard: () => void;
  discardEditDraft: () => void;
  completeWizard: (mode: 'new' | 'edit') => PropertyItem | null;
  registerUploadedPhotos: (files: File[]) => Promise<StoredPhotoRef[]>;
  removeDraftPhoto: (mode: 'new' | 'edit', photoId: string) => void;
  resolvePhoto: (photoId: string, fallbackName?: string) => {
    src: string;
    label: string;
    position?: string;
  };
  getLiveJson: () => string;
  clearAllData: () => Promise<void>;
}

const HostStoreContext = createContext<HostStoreContextValue | null>(null);

export function HostStoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<HostStoreData>(() => createDefaultStoreData());
  const [hydrated, setHydrated] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [idbPhotoCount, setIdbPhotoCount] = useState(0);
  const [sensitive, setSensitive] = useState<SensitiveProfileMemory>({
    identityNumber: '',
    businessCertificate: null,
    payoutAccount: DEFAULT_HOST_PROFILE.payoutAccount,
    payoutDetails: { ...DEFAULT_HOST_PROFILE.payoutDetails },
  });

  const photoUrlsRef = useRef<Record<string, string>>({});
  photoUrlsRef.current = photoUrls;

  // Hydrate from localStorage + IndexedDB strictly after mount
  useEffect(() => {
    let active = true;

    try {
      // Remove legacy unprotected profile key so sensitive fields cannot linger
      window.localStorage.removeItem(LEGACY_PROFILE_KEY);

      const raw = window.localStorage.getItem(HOST_STORAGE_KEY);
      if (raw) {
        const { data, warning } = parseStoredData(raw);
        if (active) {
          setStore(data);
          if (warning) setStorageWarning(warning);
        }
      }
    } catch {
      if (active) {
        setStorageWarning(
          'Browser storage is unavailable. Changes will stay in memory for this tab.'
        );
      }
    } finally {
      if (active) setHydrated(true);
    }

    // Load uploaded photo blobs from IndexedDB into in-memory object URLs
    void getAllPhotoBlobs().then((records) => {
      if (!active) return;
      const nextUrls: Record<string, string> = {};
      for (const rec of records) {
        if (rec.blob) {
          nextUrls[rec.id] = URL.createObjectURL(rec.blob);
        }
      }
      setPhotoUrls(nextUrls);
      setIdbPhotoCount(records.length);
    });

    return () => {
      active = false;
      for (const url of Object.values(photoUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  // Persist to localStorage strictly AFTER hydration finishes
  useEffect(() => {
    if (!hydrated) return;
    try {
      const safe = sanitizeForStorage(store);
      const serialized = JSON.stringify(safe);
      window.localStorage.setItem(HOST_STORAGE_KEY, serialized);
      setStorageWarning((prev) =>
        prev && prev.includes('storage is full') ? null : prev
      );
    } catch (err) {
      const isQuota =
        err instanceof DOMException &&
        (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
      setStorageWarning(
        isQuota
          ? 'Browser storage is full. Some latest changes could not be saved locally.'
          : 'Unable to save to browser storage. Changes will stay in memory.'
      );
    }
  }, [store, hydrated]);

  const mutateStore = useCallback(
    (updater: (prev: HostStoreData) => HostStoreData) => {
      setStore((prev) => {
        const next = updater(prev);
        return {
          ...next,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const resolvePhoto = useCallback(
    (photoId: string, fallbackName?: string) => {
      const blobUrl = photoUrls[photoId];
      if (blobUrl) {
        return {
          src: blobUrl,
          label: fallbackName ?? 'Uploaded photo',
        };
      }
      const sample = SAMPLE_PHOTO_LOOKUP[photoId];
      if (sample) {
        return {
          src: sample.src,
          label: fallbackName ?? sample.label,
          position: sample.position,
        };
      }
      return {
        src: '/images/goa-pool-view.jpg',
        label: fallbackName ?? 'Listing photo',
      };
    },
    [photoUrls]
  );

  const properties = useMemo<PropertyItem[]>(() => {
    return store.properties.map((sp) => {
      const resolvedPhotos = sp.photos
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((ref) => {
          const meta = resolvePhoto(ref.id, ref.name);
          return {
            id: ref.id,
            src: meta.src,
            label: meta.label,
            position: meta.position,
          };
        });

      return {
        ...sp,
        photos: resolvedPhotos,
        photoRefs: sp.photos,
        image: resolvedPhotos[0]?.src ?? '/images/goa-pool-view.jpg',
      };
    });
  }, [store.properties, resolvePhoto]);

  const hostProfile = useMemo<HostProfile>(() => {
    return {
      ...store.hostProfile,
      identityNumber: sensitive.identityNumber,
      businessCertificate: sensitive.businessCertificate,
      payoutAccount: sensitive.payoutAccount,
      payoutDetails: sensitive.payoutDetails,
    };
  }, [store.hostProfile, sensitive]);

  const hostAvatarUrl = useMemo(() => {
    const id = store.hostProfile.avatarPhotoId;
    return id ? photoUrls[id] ?? null : null;
  }, [store.hostProfile.avatarPhotoId, photoUrls]);

  const cleanupUnreferencedBlobs = useCallback(
    async (candidateIds: string[], nextStore: HostStoreData) => {
      const referenced = new Set<string>();
      if (nextStore.hostProfile.avatarPhotoId) {
        referenced.add(nextStore.hostProfile.avatarPhotoId);
      }
      for (const prop of nextStore.properties) {
        for (const p of prop.photos) referenced.add(p.id);
      }
      for (const p of nextStore.newListingDraft.photos) referenced.add(p.id);
      if (nextStore.editDraft) {
        for (const p of nextStore.editDraft.photos) referenced.add(p.id);
      }

      const toDelete = candidateIds.filter(
        (id) => !referenced.has(id) && !(id in SAMPLE_PHOTO_LOOKUP)
      );

      for (const id of toDelete) {
        await deletePhotoBlob(id);
        const url = photoUrlsRef.current[id];
        if (url) {
          URL.revokeObjectURL(url);
          setPhotoUrls((prev) => {
            const copy = { ...prev };
            delete copy[id];
            return copy;
          });
        }
      }
      if (toDelete.length > 0) {
        const cnt = await countPhotoBlobs();
        setIdbPhotoCount(cnt);
      }
    },
    []
  );

  const saveHostProfile = useCallback(
    (next: HostProfile) => {
      // Sensitive fields stay in React memory only — never written to localStorage/IndexedDB
      const cleanPayout: HostPayoutDetails = {
        accountHolderName: next.payoutDetails?.accountHolderName.trim() ?? '',
        upiId: next.payoutDetails?.upiId.trim() ?? '',
        bankAccountNumber: next.payoutDetails?.bankAccountNumber.trim() ?? '',
        ifscCode: (next.payoutDetails?.ifscCode ?? '').trim().toUpperCase(),
        bankName: next.payoutDetails?.bankName.trim() ?? '',
        branchName: next.payoutDetails?.branchName.trim() ?? '',
        accountType:
          next.payoutDetails?.accountType === 'Current' ? 'Current' : 'Savings',
      };
      setSensitive({
        identityNumber: next.identityNumber,
        businessCertificate: next.businessCertificate,
        payoutAccount: summarizePayoutAccount(
          cleanPayout,
          next.payoutAccount || DEFAULT_HOST_PROFILE.payoutAccount
        ),
        payoutDetails: cleanPayout,
      });
      mutateStore((prev) => ({
        ...prev,
        hostProfile: toStoredProfile(next),
      }));
    },
    [mutateStore]
  );

  const setHostAvatar = useCallback(
    async (file: File) => {
      const id = `ava-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const ok = await savePhotoBlob(id, file.name, file);
      const url = URL.createObjectURL(file);
      setPhotoUrls((prev) => ({ ...prev, [id]: url }));
      if (!ok) {
        setStorageWarning(
          'IndexedDB is unavailable. Profile photo will stay in memory for this tab only.'
        );
      }
      const cnt = await countPhotoBlobs();
      setIdbPhotoCount(cnt);

      setStore((prev) => {
        const oldId = prev.hostProfile.avatarPhotoId;
        const next: HostStoreData = {
          ...prev,
          updatedAt: new Date().toISOString(),
          hostProfile: {
            ...prev.hostProfile,
            avatarPhotoId: id,
          },
        };
        if (oldId && oldId !== id) {
          void cleanupUnreferencedBlobs([oldId], next);
        }
        return next;
      });
    },
    [cleanupUnreferencedBlobs]
  );

  const removeHostAvatar = useCallback(() => {
    setStore((prev) => {
      const oldId = prev.hostProfile.avatarPhotoId;
      if (!oldId) return prev;
      const nextProfile = { ...prev.hostProfile };
      delete nextProfile.avatarPhotoId;
      const next: HostStoreData = {
        ...prev,
        updatedAt: new Date().toISOString(),
        hostProfile: nextProfile,
      };
      void cleanupUnreferencedBlobs([oldId], next);
      return next;
    });
  }, [cleanupUnreferencedBlobs]);

  const saveProperty = useCallback(
    (updated: PropertyItem | StoredPropertyItem): PropertyItem => {
      const normalized = toStoredProperty(updated);
      setStore((prev) => {
        const existing = prev.properties.find((p) => p.id === normalized.id);
        const prevPhotoIds = existing?.photos.map((p) => p.id) ?? [];
        const next: HostStoreData = {
          ...prev,
          updatedAt: new Date().toISOString(),
          properties: prev.properties.map((p) =>
            p.id === normalized.id ? normalized : p
          ),
        };
        if (prevPhotoIds.length > 0) {
          void cleanupUnreferencedBlobs(prevPhotoIds, next);
        }
        return next;
      });
      const resolvedPhotos = normalized.photos.map((ref) => {
        const meta = resolvePhoto(ref.id, ref.name);
        return {
          id: ref.id,
          src: meta.src,
          label: meta.label,
          position: meta.position,
        };
      });
      return {
        ...normalized,
        photos: resolvedPhotos,
        photoRefs: normalized.photos,
        image: resolvedPhotos[0]?.src ?? '/images/goa-pool-view.jpg',
      };
    },
    [cleanupUnreferencedBlobs, resolvePhoto]
  );

  const togglePropertyPublish = useCallback(
    (id: string): PropertyItem | null => {
      const target = properties.find((p) => p.id === id);
      if (!target) return null;
      const nextStatus =
        target.status === 'published' ? 'unpublished' : 'published';
      mutateStore((prev) => ({
        ...prev,
        properties: prev.properties.map((p) =>
          p.id === id ? { ...p, status: nextStatus } : p
        ),
      }));
      return { ...target, status: nextStatus };
    },
    [properties, mutateStore]
  );

  const deleteProperty = useCallback(
    (id: string): PropertyItem | null => {
      const target = properties.find((p) => p.id === id);
      if (!target) return null;
      const photoIds = target.photoRefs?.map((p) => p.id) ?? [];

      setStore((prev) => {
        const next: HostStoreData = {
          ...prev,
          updatedAt: new Date().toISOString(),
          properties: prev.properties.filter((p) => p.id !== id),
          editDraft:
            prev.editDraft?.editingPropertyId === id ? null : prev.editDraft,
        };
        if (photoIds.length > 0) {
          void cleanupUnreferencedBlobs(photoIds, next);
        }
        return next;
      });
      return target;
    },
    [properties, cleanupUnreferencedBlobs]
  );

  const recordBookingDecision = useCallback(
    (id: string, status: 'upcoming' | 'declined') => {
      mutateStore((prev) => ({
        ...prev,
        bookingDecisions: {
          ...prev.bookingDecisions,
          [id]: {
            status,
            chipLabel: status === 'upcoming' ? 'Upcoming' : 'Declined',
            updatedAt: new Date().toISOString(),
          },
        },
      }));
    },
    [mutateStore]
  );

  const addBlockedDate = useCallback(
    (range: Omit<BlockedDateRange, 'id'>): BlockedDateRange => {
      const created: BlockedDateRange = {
        id: `blk-${Date.now()}`,
        checkInDate: range.checkInDate,
        checkOutDate: range.checkOutDate,
        ...(range.note?.trim() ? { note: range.note.trim() } : {}),
      };
      mutateStore((prev) => ({
        ...prev,
        blockedDates: [...prev.blockedDates, created],
      }));
      return created;
    },
    [mutateStore]
  );

  const removeBlockedDate = useCallback(
    (id: string) => {
      mutateStore((prev) => ({
        ...prev,
        blockedDates: prev.blockedDates.filter((b) => b.id !== id),
      }));
    },
    [mutateStore]
  );

  const openNewListingWizard = useCallback(
    (origin: WizardOrigin) => {
      mutateStore((prev) => ({
        ...prev,
        newListingDraft: {
          ...prev.newListingDraft,
          active: true,
          origin,
          editingPropertyId: null,
        },
        editDraft: prev.editDraft ? { ...prev.editDraft, active: false } : null,
      }));
    },
    [mutateStore]
  );

  const updateNewListingDraft = useCallback(
    (patch: Partial<WizardDraft>) => {
      mutateStore((prev) => ({
        ...prev,
        newListingDraft: {
          ...prev.newListingDraft,
          ...patch,
          editingPropertyId: null,
        },
      }));
    },
    [mutateStore]
  );

  const closeNewListingWizard = useCallback(() => {
    mutateStore((prev) => ({
      ...prev,
      newListingDraft: {
        ...prev.newListingDraft,
        active: false,
      },
    }));
  }, [mutateStore]);

  const discardNewListingDraft = useCallback(() => {
    setStore((prev) => {
      const removedIds = prev.newListingDraft.photos.map((p) => p.id);
      const next: HostStoreData = {
        ...prev,
        updatedAt: new Date().toISOString(),
        newListingDraft: createDefaultNewListingDraft(prev.newListingDraft.origin),
      };
      if (removedIds.length > 0) {
        void cleanupUnreferencedBlobs(removedIds, next);
      }
      return next;
    });
  }, [cleanupUnreferencedBlobs]);

  const openEditWizard = useCallback(
    (propertyId: string, origin: WizardOrigin) => {
      mutateStore((prev) => {
        const target = prev.properties.find((p) => p.id === propertyId);
        if (!target) return prev;
        // Resume existing edit draft if editing the same property; otherwise create fresh editDraft
        const nextEdit =
          prev.editDraft && prev.editDraft.editingPropertyId === propertyId
            ? { ...prev.editDraft, active: true, origin }
            : createDraftFromProperty(target, origin);
        return {
          ...prev,
          // Never touch newListingDraft when editing an existing property
          editDraft: nextEdit,
        };
      });
    },
    [mutateStore]
  );

  const updateEditDraft = useCallback(
    (patch: Partial<WizardDraft>) => {
      mutateStore((prev) => {
        if (!prev.editDraft) return prev;
        return {
          ...prev,
          editDraft: {
            ...prev.editDraft,
            ...patch,
          },
        };
      });
    },
    [mutateStore]
  );

  const closeEditWizard = useCallback(() => {
    mutateStore((prev) => ({
      ...prev,
      editDraft: prev.editDraft ? { ...prev.editDraft, active: false } : null,
    }));
  }, [mutateStore]);

  const discardEditDraft = useCallback(() => {
    setStore((prev) => {
      const removedIds = prev.editDraft?.photos.map((p) => p.id) ?? [];
      const next: HostStoreData = {
        ...prev,
        updatedAt: new Date().toISOString(),
        editDraft: null,
      };
      if (removedIds.length > 0) {
        void cleanupUnreferencedBlobs(removedIds, next);
      }
      return next;
    });
  }, [cleanupUnreferencedBlobs]);

  const completeWizard = useCallback(
    (mode: 'new' | 'edit'): PropertyItem | null => {
      const draft = mode === 'edit' ? store.editDraft : store.newListingDraft;
      if (!draft) return null;

      const cleanBase = Math.max(
        500,
        Number(draft.pricing.basePrice.replace(/\D/g, '')) || 16000
      );
      const cleanWeekend = Math.max(
        500,
        Number(draft.pricing.weekendPrice.replace(/\D/g, '')) || cleanBase
      );
      const cleanMin = Math.max(
        500,
        Number(draft.pricing.minPrice.replace(/\D/g, '')) || 12800
      );
      const cleanMax = Math.max(
        cleanMin,
        Number(draft.pricing.maxPrice.replace(/\D/g, '')) || cleanMin
      );
      const cleanArea = draft.area.trim() || 'North Goa';
      const existing =
        mode === 'edit' && draft.editingPropertyId
          ? store.properties.find((p) => p.id === draft.editingPropertyId)
          : undefined;
      const cleanTitle = draft.title.trim() || existing?.name || 'Untitled property';
      const orderedRefs = draft.photos
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((p, idx) => ({ id: p.id, name: p.name, order: idx }));

      const storedProp: StoredPropertyItem = {
        id: existing?.id ?? `p-${Date.now()}`,
        name: cleanTitle,
        type: draft.placeType,
        spaceType: draft.spaceType,
        location: `${cleanArea}, ${draft.stateName}`,
        street: draft.street.trim(),
        area: cleanArea,
        stateName: draft.stateName,
        pinCode: draft.pinCode.replace(/\D/g, '').slice(0, 6),
        coordinates: draft.coordinates ? { ...draft.coordinates } : null,
        pricePerNight: cleanBase,
        weekendPrice: cleanWeekend,
        minPrice: cleanMin,
        maxPrice: cleanMax,
        smartPricingRules: { ...DEFAULT_PRICING_RULES, ...draft.pricing.rules },
        sleeps: draft.guests,
        bedrooms: draft.bedrooms,
        beds: draft.beds,
        bathrooms: draft.bathrooms,
        amenities: [...draft.amenities],
        photos: orderedRefs,
        description: draft.description.trim(),
        bookings: existing?.bookings ?? 0,
        ...(existing?.rating !== undefined ? { rating: existing.rating } : {}),
        ...(existing?.reviews !== undefined ? { reviews: existing.reviews } : {}),
        status: existing?.status ?? 'published',
        smartPricing: draft.pricing.mode === 'smart',
        instantBook: existing?.instantBook ?? false,
        occupancyPct: existing?.occupancyPct ?? 0,
        ...(existing?.nextStay ? { nextStay: existing.nextStay } : {}),
        ...(mode === 'new' || existing?.isNew ? { isNew: true } : {}),
      };

      setStore((prev) => {
        const prevPhotoIds = existing?.photos.map((p) => p.id) ?? [];
        const nextProps =
          mode === 'edit' && existing
            ? prev.properties.map((p) => (p.id === storedProp.id ? storedProp : p))
            : [storedProp, ...prev.properties];

        const next: HostStoreData = {
          ...prev,
          updatedAt: new Date().toISOString(),
          properties: nextProps,
          newListingDraft:
            mode === 'new'
              ? createDefaultNewListingDraft('onboarding')
              : prev.newListingDraft,
          editDraft: mode === 'edit' ? null : prev.editDraft,
        };

        if (prevPhotoIds.length > 0) {
          void cleanupUnreferencedBlobs(prevPhotoIds, next);
        }
        return next;
      });

      const resolvedPhotos = orderedRefs.map((ref) => {
        const meta = resolvePhoto(ref.id, ref.name);
        return {
          id: ref.id,
          src: meta.src,
          label: meta.label,
          position: meta.position,
        };
      });
      return {
        ...storedProp,
        photos: resolvedPhotos,
        photoRefs: orderedRefs,
        image: resolvedPhotos[0]?.src ?? '/images/goa-pool-view.jpg',
      };
    },
    [store, cleanupUnreferencedBlobs, resolvePhoto]
  );

  const registerUploadedPhotos = useCallback(
    async (files: File[]): Promise<StoredPhotoRef[]> => {
      const refs: StoredPhotoRef[] = [];
      const newUrls: Record<string, string> = {};

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const id = `img-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`;
        const ok = await savePhotoBlob(id, file.name, file);
        const url = URL.createObjectURL(file);
        newUrls[id] = url;
        refs.push({ id, name: file.name, order: i });
        if (!ok) {
          setStorageWarning(
            'IndexedDB is unavailable. Uploaded photos will stay in memory for this tab only.'
          );
        }
      }

      setPhotoUrls((prev) => ({ ...prev, ...newUrls }));
      const cnt = await countPhotoBlobs();
      setIdbPhotoCount(cnt);
      return refs;
    },
    []
  );

  const removeDraftPhoto = useCallback(
    (mode: 'new' | 'edit', photoId: string) => {
      setStore((prev) => {
        const targetDraft = mode === 'edit' ? prev.editDraft : prev.newListingDraft;
        if (!targetDraft) return prev;
        const filtered = targetDraft.photos
          .filter((p) => p.id !== photoId)
          .map((p, idx) => ({ ...p, order: idx }));

        const next: HostStoreData = {
          ...prev,
          updatedAt: new Date().toISOString(),
          newListingDraft:
            mode === 'new'
              ? { ...prev.newListingDraft, photos: filtered }
              : prev.newListingDraft,
          editDraft:
            mode === 'edit' && prev.editDraft
              ? { ...prev.editDraft, photos: filtered }
              : prev.editDraft,
        };
        void cleanupUnreferencedBlobs([photoId], next);
        return next;
      });
    },
    [cleanupUnreferencedBlobs]
  );

  const getLiveJson = useCallback(() => {
    try {
      return JSON.stringify(sanitizeForStorage(store), null, 2);
    } catch {
      return '{}';
    }
  }, [store]);

  const clearAllData = useCallback(async () => {
    try {
      window.localStorage.removeItem(HOST_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_PROFILE_KEY);
    } catch {
      // ignore storage errors
    }

    await clearAllPhotoBlobs();

    for (const url of Object.values(photoUrlsRef.current)) {
      URL.revokeObjectURL(url);
    }
    setPhotoUrls({});
    setIdbPhotoCount(0);
    setStorageWarning(null);
    setSensitive({
      identityNumber: '',
      businessCertificate: null,
      payoutAccount: DEFAULT_HOST_PROFILE.payoutAccount,
      payoutDetails: { ...DEFAULT_HOST_PROFILE.payoutDetails },
    });
    setStore(createDefaultStoreData());
  }, []);

  const value = useMemo<HostStoreContextValue>(
    () => ({
      hydrated,
      storageWarning,
      idbPhotoCount,
      store,
      properties,
      hostProfile,
      hostAvatarUrl,
      saveHostProfile,
      setHostAvatar,
      removeHostAvatar,
      saveProperty,
      togglePropertyPublish,
      deleteProperty,
      recordBookingDecision,
      addBlockedDate,
      removeBlockedDate,
      openNewListingWizard,
      updateNewListingDraft,
      closeNewListingWizard,
      discardNewListingDraft,
      openEditWizard,
      updateEditDraft,
      closeEditWizard,
      discardEditDraft,
      completeWizard,
      registerUploadedPhotos,
      removeDraftPhoto,
      resolvePhoto,
      getLiveJson,
      clearAllData,
    }),
    [
      hydrated,
      storageWarning,
      idbPhotoCount,
      store,
      properties,
      hostProfile,
      hostAvatarUrl,
      saveHostProfile,
      setHostAvatar,
      removeHostAvatar,
      saveProperty,
      togglePropertyPublish,
      deleteProperty,
      recordBookingDecision,
      addBlockedDate,
      removeBlockedDate,
      openNewListingWizard,
      updateNewListingDraft,
      closeNewListingWizard,
      discardNewListingDraft,
      openEditWizard,
      updateEditDraft,
      closeEditWizard,
      discardEditDraft,
      completeWizard,
      registerUploadedPhotos,
      removeDraftPhoto,
      resolvePhoto,
      getLiveJson,
      clearAllData,
    ]
  );

  return (
    <HostStoreContext.Provider value={value}>
      {children}
    </HostStoreContext.Provider>
  );
}

export function useHostStore() {
  const ctx = useContext(HostStoreContext);
  if (!ctx) {
    throw new Error('useHostStore must be used inside HostStoreProvider');
  }
  return ctx;
}
