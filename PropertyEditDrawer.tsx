'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  DEFAULT_PRICING_RULES,
  type PropertyItem,
  type StoredPhotoRef,
} from '@/data/dashboard';
import { useHostStore } from '@/lib/hostStore';

interface PropertyEditDrawerProps {
  property: PropertyItem | null;
  onClose: () => void;
  onSave: (updated: PropertyItem) => void;
  onOpenFullMap?: (property: PropertyItem) => void;
}

const PLACE_TYPES = [
  'Villa',
  'Haveli',
  'Apartment',
  'Cottage',
  'Cabin',
  'Chalet',
];

const INDIAN_STATES = [
  'Goa',
  'Maharashtra',
  'Karnataka',
  'Kerala',
  'Rajasthan',
  'Himachal Pradesh',
  'Uttarakhand',
  'Tamil Nadu',
  'Delhi',
  'West Bengal',
  'Gujarat',
  'Telangana',
  'Uttar Pradesh',
  'Jammu and Kashmir',
  'Puducherry',
  'Sikkim',
  'Meghalaya',
  'Assam',
];

const AMENITIES = [
  'Private pool',
  'Wi-Fi',
  'Air conditioning',
  'Kitchen',
  'Cook on request',
  'Free parking',
  'Kid friendly',
  'Pets allowed',
  'Workspace',
  'Garden',
  'Sea view',
  'Power backup',
  'Washing machine',
  'Fireplace',
];

const PRICING_RULE_ITEMS: Array<{ id: string; label: string; delta: string }> = [
  { id: 'peak', label: 'Peak season', delta: '+15%' },
  { id: 'events', label: 'Local events', delta: '+25%' },
  { id: 'similar', label: 'Similar homes', delta: '±8%' },
  { id: 'weekends', label: 'Weekends', delta: '+10%' },
  { id: 'gaps', label: 'Last-minute gaps', delta: '−10%' },
  { id: 'reviews', label: 'Your reviews', delta: '+5%' },
];

export default function PropertyEditDrawer({
  property,
  onClose,
  onSave,
  onOpenFullMap,
}: PropertyEditDrawerProps) {
  const { registerUploadedPhotos, resolvePhoto } = useHostStore();

  const [name, setName] = useState('');
  const [placeType, setPlaceType] = useState('Villa');
  const [spaceType, setSpaceType] = useState<'entire' | 'private'>('entire');
  const [description, setDescription] = useState('');
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [stateName, setStateName] = useState('Goa');
  const [pinCode, setPinCode] = useState('');
  const [sleeps, setSleeps] = useState(1);
  const [bedrooms, setBedrooms] = useState(1);
  const [beds, setBeds] = useState(1);
  const [bathrooms, setBathrooms] = useState(1);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [photos, setPhotos] = useState<StoredPhotoRef[]>([]);
  const [smartPricing, setSmartPricing] = useState(true);
  const [basePrice, setBasePrice] = useState('16000');
  const [weekendPrice, setWeekendPrice] = useState('19200');
  const [minPrice, setMinPrice] = useState('12800');
  const [maxPrice, setMaxPrice] = useState('25600');
  const [rules, setRules] = useState<Record<string, boolean>>({
    ...DEFAULT_PRICING_RULES,
  });
  const [instantBook, setInstantBook] = useState(false);
  const [status, setStatus] = useState<'published' | 'unpublished'>('published');

  const [stateOpen, setStateOpen] = useState(false);
  const stateRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!property) return;
    const locParts = property.location.split(',').map((s) => s.trim());
    const areaVal = property.area ?? locParts[0] ?? '';
    const stateCandidate = property.stateName ?? locParts[1] ?? 'Goa';
    const matchedState =
      INDIAN_STATES.find((s) =>
        stateCandidate.toLowerCase().includes(s.toLowerCase())
      ) ?? 'Goa';

    const existingRefs: StoredPhotoRef[] =
      property.photoRefs && property.photoRefs.length > 0
        ? property.photoRefs
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((r, i) => ({ id: r.id, name: r.name, order: i }))
        : (property.photos ?? []).map((p, i) => ({
            id: p.id,
            name: p.label,
            order: i,
          }));

    setName(property.name);
    setPlaceType(property.type || 'Villa');
    setSpaceType(property.spaceType === 'private' ? 'private' : 'entire');
    setDescription(property.description ?? '');
    setStreet(property.street ?? '');
    setArea(areaVal);
    setStateName(matchedState);
    setPinCode(property.pinCode ?? '');
    setSleeps(property.sleeps);
    setBedrooms(property.bedrooms);
    setBeds(property.beds ?? 1);
    setBathrooms(property.bathrooms);
    setAmenities(property.amenities ?? []);
    setPhotos(existingRefs);
    setSmartPricing(property.smartPricing !== false);
    setBasePrice(String(property.pricePerNight));
    setWeekendPrice(
      String(property.weekendPrice ?? Math.round(property.pricePerNight * 1.2))
    );
    setMinPrice(
      String(property.minPrice ?? Math.round(property.pricePerNight * 0.8))
    );
    setMaxPrice(
      String(property.maxPrice ?? Math.round(property.pricePerNight * 1.6))
    );
    setRules({ ...DEFAULT_PRICING_RULES, ...(property.smartPricingRules ?? {}) });
    setInstantBook(Boolean(property.instantBook));
    setStatus(property.status);
    setStateOpen(false);
  }, [property]);

  useEffect(() => {
    if (!stateOpen) return;
    function handleOutside(e: MouseEvent) {
      if (stateRef.current && !stateRef.current.contains(e.target as Node)) {
        setStateOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [stateOpen]);

  useEffect(() => {
    if (!property) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [property, onClose]);

  if (!property) return null;

  function toggleAmenity(label: string) {
    setAmenities((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label]
    );
  }

  async function handleAddPhotos(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    const refs = await registerUploadedPhotos(files);
    setPhotos((prev) =>
      [...prev, ...refs].map((p, idx) => ({ ...p, order: idx }))
    );
  }

  function movePhoto(idx: number, delta: -1 | 1) {
    const target = idx + delta;
    if (target < 0 || target >= photos.length) return;
    setPhotos((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next.map((p, i) => ({ ...p, order: i }));
    });
  }

  function removePhoto(id: string) {
    setPhotos((prev) =>
      prev.filter((p) => p.id !== id).map((p, i) => ({ ...p, order: i }))
    );
  }

  function handleSave() {
    if (!property) return;
    const cleanBase = Math.max(500, Number(basePrice.replace(/\D/g, '')) || 16000);
    const cleanWeekend = Math.max(
      500,
      Number(weekendPrice.replace(/\D/g, '')) || cleanBase
    );
    const cleanMin = Math.max(500, Number(minPrice.replace(/\D/g, '')) || 12800);
    const cleanMax = Math.max(
      cleanMin,
      Number(maxPrice.replace(/\D/g, '')) || cleanMin
    );
    const cleanArea = area.trim() || 'North Goa';
    const orderedRefs = photos.map((p, idx) => ({ ...p, order: idx }));
    const resolvedPhotos = orderedRefs.map((ref) => {
      const meta = resolvePhoto(ref.id, ref.name);
      return {
        id: ref.id,
        src: meta.src,
        label: meta.label,
        position: meta.position,
      };
    });

    onSave({
      ...property,
      name: name.trim() || property.name,
      type: placeType,
      spaceType,
      description: description.trim(),
      street: street.trim(),
      area: cleanArea,
      stateName,
      location: `${cleanArea}, ${stateName}`,
      pinCode: pinCode.replace(/\D/g, '').slice(0, 6),
      sleeps,
      bedrooms,
      beds,
      bathrooms,
      amenities,
      photoRefs: orderedRefs,
      photos: resolvedPhotos,
      image: resolvedPhotos[0]?.src ?? property.image,
      smartPricing,
      pricePerNight: cleanBase,
      weekendPrice: cleanWeekend,
      minPrice: cleanMin,
      maxPrice: cleanMax,
      smartPricingRules: { ...rules },
      instantBook,
      status,
    });
    onClose();
  }

  const counterRows = [
    { label: 'Guests', value: sleeps, min: 1, max: 24, set: setSleeps },
    { label: 'Bedrooms', value: bedrooms, min: 1, max: 16, set: setBedrooms },
    { label: 'Beds', value: beds, min: 1, max: 24, set: setBeds },
    { label: 'Bathrooms', value: bathrooms, min: 1, max: 16, set: setBathrooms },
  ];

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside
        className="drawer ped-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`Edit ${property.name}`}
      >
        <div className="dh">
          <div className="ped-dh-left">
            <span
              className={
                status === 'published' ? 'chip st-now' : 'chip st-upcoming'
              }
            >
              {status === 'published' ? 'Listed' : 'Paused'}
            </span>
            <span className="ped-dh-title">Edit listing</span>
          </div>
          <button type="button" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="db ped-body">
          {/* Section 1: Title, Type & Status */}
          <section className="ped-sec">
            <h4>Property &amp; details</h4>

            <div className="ps-field">
              <label htmlFor="ped-name">Title</label>
              <input
                id="ped-name"
                type="text"
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <span className="ped-count">{name.length}/50</span>
            </div>

            <div className="ps-field">
              <span className="ps-label">Property type</span>
              <div className="ped-pills">
                {PLACE_TYPES.map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    aria-pressed={placeType === pt}
                    className={placeType === pt ? 'ped-pill on' : 'ped-pill'}
                    onClick={() => setPlaceType(pt)}
                  >
                    {pt}
                  </button>
                ))}
              </div>
            </div>

            <div className="ps-field">
              <span className="ps-label">Space guests get</span>
              <div className="ped-seg">
                <button
                  type="button"
                  aria-pressed={spaceType === 'entire'}
                  className={spaceType === 'entire' ? 'on' : undefined}
                  onClick={() => setSpaceType('entire')}
                >
                  Entire home
                </button>
                <button
                  type="button"
                  aria-pressed={spaceType === 'private'}
                  className={spaceType === 'private' ? 'on' : undefined}
                  onClick={() => setSpaceType('private')}
                >
                  Private room
                </button>
              </div>
            </div>

            <div className="ps-field">
              <label htmlFor="ped-desc">Description</label>
              <textarea
                id="ped-desc"
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what makes your place special..."
              />
              <span className="ped-count">{description.length}/500</span>
            </div>

            <div className="ped-toggles">
              <div className="ps-nrow">
                <span>Listing live for guests</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={status === 'published'}
                  className={status === 'published' ? 'ps-toggle on' : 'ps-toggle'}
                  onClick={() =>
                    setStatus((prev) =>
                      prev === 'published' ? 'unpublished' : 'published'
                    )
                  }
                >
                  <i />
                </button>
              </div>
              <div className="ps-nrow">
                <span>Instant Book</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={instantBook}
                  className={instantBook ? 'ps-toggle on' : 'ps-toggle'}
                  onClick={() => setInstantBook((prev) => !prev)}
                >
                  <i />
                </button>
              </div>
            </div>
          </section>

          {/* Section 2: Location */}
          <section className="ped-sec">
            <div className="ped-shead">
              <h4>Location</h4>
              {onOpenFullMap && (
                <button
                  type="button"
                  className="ped-link"
                  onClick={() => onOpenFullMap(property)}
                >
                  Adjust pin on map →
                </button>
              )}
            </div>

            <div className="ps-field">
              <label htmlFor="ped-street">House and street</label>
              <input
                id="ped-street"
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
            </div>

            <div className="ped-grid2">
              <div className="ps-field">
                <label htmlFor="ped-area">Town or city</label>
                <input
                  id="ped-area"
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>

              <div className="ps-field">
                <label htmlFor="ped-pin">PIN code</label>
                <input
                  id="ped-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) =>
                    setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                />
              </div>
            </div>

            <div className="ps-field">
              <span className="ps-label">State</span>
              <div className="ps-dd" ref={stateRef}>
                <button
                  type="button"
                  id="ped-state"
                  className="ps-select"
                  aria-haspopup="listbox"
                  aria-expanded={stateOpen}
                  onClick={() => setStateOpen((prev) => !prev)}
                >
                  <span>{stateName}</span>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#5A6472"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {stateOpen && (
                  <ul className="ps-menu lm-state-menu" role="listbox" aria-label="State">
                    {INDIAN_STATES.map((st) => (
                      <li key={st} role="option" aria-selected={stateName === st}>
                        <button
                          type="button"
                          className={stateName === st ? 'on' : undefined}
                          onClick={() => {
                            setStateName(st);
                            setStateOpen(false);
                          }}
                        >
                          {st}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {property.coordinates && (
              <p className="ps-hint">
                Saved pin: {Math.abs(property.coordinates.lat).toFixed(4)}°{' '}
                {property.coordinates.lat >= 0 ? 'N' : 'S'},{' '}
                {Math.abs(property.coordinates.lng).toFixed(4)}°{' '}
                {property.coordinates.lng >= 0 ? 'E' : 'W'}
              </p>
            )}
          </section>

          {/* Section 3: Basics */}
          <section className="ped-sec">
            <h4>Guests &amp; rooms</h4>
            <div className="ped-counters">
              {counterRows.map((row) => (
                <div className="ped-crow" key={row.label}>
                  <span>{row.label}</span>
                  <div className="ped-step">
                    <button
                      type="button"
                      aria-label={`Decrease ${row.label}`}
                      disabled={row.value <= row.min}
                      onClick={() => row.set(Math.max(row.min, row.value - 1))}
                    >
                      −
                    </button>
                    <b>{row.value}</b>
                    <button
                      type="button"
                      aria-label={`Increase ${row.label}`}
                      disabled={row.value >= row.max}
                      onClick={() => row.set(Math.min(row.max, row.value + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: Amenities */}
          <section className="ped-sec">
            <h4>Amenities ({amenities.length})</h4>
            <div className="ped-pills">
              {AMENITIES.map((item) => {
                const on = amenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={on}
                    className={on ? 'ped-pill on' : 'ped-pill'}
                    onClick={() => toggleAmenity(item)}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 5: Photos */}
          <section className="ped-sec">
            <div className="ped-shead">
              <h4>Photos ({photos.length})</h4>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={(e) => void handleAddPhotos(e)}
              />
              <button
                type="button"
                className="ped-link"
                onClick={() => fileRef.current?.click()}
              >
                + Add photos
              </button>
            </div>

            {photos.length > 0 && (
              <div className="ped-pgrid">
                {photos.map((ref, idx) => {
                  const meta = resolvePhoto(ref.id, ref.name);
                  return (
                    <div className="ped-pcard" key={ref.id}>
                      <img
                        src={meta.src}
                        alt={meta.label}
                        style={
                          meta.position
                            ? { objectPosition: meta.position }
                            : undefined
                        }
                      />
                      {idx === 0 && <span className="ped-cover">Cover</span>}
                      <button
                        type="button"
                        className="ped-prem"
                        aria-label={`Remove ${meta.label}`}
                        onClick={() => removePhoto(ref.id)}
                      >
                        ✕
                      </button>
                      <div className="ped-pmove">
                        <button
                          type="button"
                          aria-label="Move photo left"
                          disabled={idx === 0}
                          onClick={() => movePhoto(idx, -1)}
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          aria-label="Move photo right"
                          disabled={idx === photos.length - 1}
                          onClick={() => movePhoto(idx, 1)}
                        >
                          ›
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 6: Pricing */}
          <section className="ped-sec">
            <h4>Pricing</h4>

            <div className="ped-seg">
              <button
                type="button"
                aria-pressed={smartPricing}
                className={smartPricing ? 'on' : undefined}
                onClick={() => setSmartPricing(true)}
              >
                Smart Pricing
              </button>
              <button
                type="button"
                aria-pressed={!smartPricing}
                className={!smartPricing ? 'on' : undefined}
                onClick={() => setSmartPricing(false)}
              >
                Fixed price
              </button>
            </div>

            <div className="ped-grid2">
              <div className="ps-field">
                <label htmlFor="ped-base">
                  {smartPricing ? 'Base price (₹)' : 'Weekday price (₹)'}
                </label>
                <input
                  id="ped-base"
                  type="text"
                  inputMode="numeric"
                  value={basePrice}
                  onChange={(e) =>
                    setBasePrice(e.target.value.replace(/\D/g, '').slice(0, 7))
                  }
                />
              </div>

              {!smartPricing ? (
                <div className="ps-field">
                  <label htmlFor="ped-wknd">Weekend price (₹)</label>
                  <input
                    id="ped-wknd"
                    type="text"
                    inputMode="numeric"
                    value={weekendPrice}
                    onChange={(e) =>
                      setWeekendPrice(
                        e.target.value.replace(/\D/g, '').slice(0, 7)
                      )
                    }
                  />
                </div>
              ) : (
                <div className="ps-field">
                  <label htmlFor="ped-min">Lowest a night (₹)</label>
                  <input
                    id="ped-min"
                    type="text"
                    inputMode="numeric"
                    value={minPrice}
                    onChange={(e) =>
                      setMinPrice(e.target.value.replace(/\D/g, '').slice(0, 7))
                    }
                  />
                </div>
              )}
            </div>

            {smartPricing && (
              <>
                <div className="ps-field">
                  <label htmlFor="ped-max">Highest a night (₹)</label>
                  <input
                    id="ped-max"
                    type="text"
                    inputMode="numeric"
                    value={maxPrice}
                    onChange={(e) =>
                      setMaxPrice(e.target.value.replace(/\D/g, '').slice(0, 7))
                    }
                  />
                </div>

                <div className="ps-field">
                  <span className="ps-label">What Boss watches</span>
                  <div className="ped-rules">
                    {PRICING_RULE_ITEMS.map((item) => {
                      const on = Boolean(rules[item.id]);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={on}
                          className={on ? 'ped-rule on' : 'ped-rule'}
                          onClick={() =>
                            setRules((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                        >
                          <span>{item.label}</span>
                          <small>{item.delta}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </section>
        </div>

        <div className="df ped-foot">
          <button type="button" className="btn" onClick={handleSave}>
            Save changes
          </button>
          <button type="button" className="btn o" onClick={onClose}>
            Cancel
          </button>
        </div>
      </aside>
    </>
  );
}
