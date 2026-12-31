'use client';

import { useRef, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import type {
  PropertyItem,
  StoredPhotoRef,
  WizardDraft,
  WizardStep,
} from '@/data/dashboard';
import { useHostStore } from '@/lib/hostStore';
import LocationMapPicker from './LocationMapPicker';
import SmartPricingStep from './SmartPricingStep';

type PlaceType = 'Villa' | 'Haveli' | 'Apartment' | 'Cottage' | 'Cabin' | 'Chalet';

interface ListHomeWizardProps {
  mode: 'new' | 'edit';
  draft: WizardDraft;
  onUpdateDraft: (patch: Partial<WizardDraft>) => void;
  onComplete: (saved: PropertyItem, isEdit: boolean) => void;
  onSaveAndExit: () => void;
  onDiscard: () => void;
  onShowToast: (msg: string) => void;
}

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

const SAMPLE_PHOTO_REFS: Array<{ id: string; name: string }> = [
  { id: 's1', name: 'Pool view' },
  { id: 's2', name: 'Sunset terrace' },
  { id: 's3', name: 'Archway & sea' },
  { id: 's4', name: 'Infinity deck' },
  { id: 's5', name: 'Garden courtyard' },
];

const STEP_ORDER: WizardStep[] = [
  'type',
  'location',
  'basics',
  'amenities',
  'photos',
  'describe',
  'pricing',
];

function PlaceIcon({ d }: { d: ReactNode }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {d}
    </svg>
  );
}

const PLACE_TYPES: Array<{ id: PlaceType; desc: string; icon: ReactNode }> = [
  {
    id: 'Villa',
    desc: 'Standalone luxury home',
    icon: (
      <PlaceIcon
        d={
          <>
            <path d="M3 20h18" />
            <path d="M5 20V9l6-4v15" />
            <path d="M11 11h8v9" />
            <path d="M8 12h.01M8 16h.01M14 14h2v6h-2z" />
          </>
        }
      />
    ),
  },
  {
    id: 'Haveli',
    desc: 'Heritage courtyard home',
    icon: (
      <PlaceIcon
        d={
          <>
            <path d="M3 10l9-6 9 6" />
            <path d="M4 20h16" />
            <path d="M6 10v10M10 10v10M14 10v10M18 10v10" />
          </>
        }
      />
    ),
  },
  {
    id: 'Apartment',
    desc: 'Flat or serviced suite',
    icon: (
      <PlaceIcon
        d={
          <>
            <rect x="4" y="3" width="11" height="17" rx="1" />
            <path d="M15 9h4a1 1 0 0 1 1 1v10h-5" />
            <path d="M8 7h.01M11 7h.01M8 11h.01M11 11h.01M8 15h.01M11 15h.01" />
          </>
        }
      />
    ),
  },
  {
    id: 'Cottage',
    desc: 'Cozy countryside stay',
    icon: (
      <PlaceIcon
        d={
          <>
            <path d="M3 11l9-7 9 7" />
            <path d="M5 10v10h14V10" />
            <path d="M10 20v-5h4v5" />
          </>
        }
      />
    ),
  },
  {
    id: 'Cabin',
    desc: 'Wooded or lakeside retreat',
    icon: (
      <PlaceIcon
        d={
          <>
            <path d="M3 11l9-7 9 7" />
            <path d="M5 10v10h14V10" />
            <path d="M5 14h14M5 17h14" />
          </>
        }
      />
    ),
  },
  {
    id: 'Chalet',
    desc: 'Hill or mountain home',
    icon: (
      <PlaceIcon
        d={
          <>
            <path d="M3 13l7-5 7 5" />
            <path d="M5 12v8h10v-8" />
            <path d="M18 4v6M15.4 5.5l5.2 3M20.6 5.5l-5.2 3" />
          </>
        }
      />
    ),
  },
];

function TinyCheckIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

function EntireHomeIcon() {
  return (
    <PlaceIcon
      d={
        <>
          <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
          <path d="M9 21v-7h6v7" />
        </>
      }
    />
  );
}

function PrivateRoomIcon() {
  return (
    <PlaceIcon
      d={
        <>
          <path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17" />
          <path d="M3 21h18" />
          <circle cx="14" cy="12" r="0.8" fill="currentColor" />
        </>
      }
    />
  );
}

function MinusIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function PhotoPlusIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="16" height="14" rx="2" />
      <path d="M3 15l4-4 4 4 3-3 5 5" />
      <path d="M17 3v4M15 5h4" />
    </svg>
  );
}

export default function ListHomeWizard({
  mode,
  draft,
  onUpdateDraft,
  onComplete,
  onSaveAndExit,
  onDiscard,
  onShowToast,
}: ListHomeWizardProps) {
  const {
    registerUploadedPhotos,
    removeDraftPhoto,
    resolvePhoto,
    completeWizard,
  } = useHostStore();

  const isEdit = mode === 'edit';
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    step,
    placeType,
    spaceType,
    street,
    area,
    stateName,
    pinCode,
    coordinates,
    guests,
    bedrooms,
    beds,
    bathrooms,
    amenities: selectedAmenities,
    photos,
    title,
    description,
    pricing,
  } = draft;

  const locationValid =
    street.trim().length > 0 &&
    area.trim().length > 0 &&
    pinCode.replace(/\D/g, '').length === 6;

  const photosValid = photos.length >= 5;
  const describeValid =
    title.trim().length > 0 && description.trim().length >= 30;

  const progressMap: Record<WizardStep, number> = {
    type: 14.3,
    location: 28.6,
    basics: 42.9,
    amenities: 57.1,
    photos: 71.4,
    describe: 85.7,
    pricing: 100,
  };

  const progressPct = progressMap[step];

  const stepFooterLabel =
    step === 'pricing'
      ? 'Step 3 · Price and publish'
      : step === 'photos' || step === 'describe'
        ? 'Step 2 · Make it stand out'
        : 'Step 1 · Tell us about your place';

  function goBack() {
    const idx = STEP_ORDER.indexOf(step);
    if (idx > 0) {
      onUpdateDraft({ step: STEP_ORDER[idx - 1] });
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      // Going back never clears the draft
      onSaveAndExit();
    }
  }

  function goNext() {
    if (step === 'location' && !locationValid) return;
    if (step === 'photos' && !photosValid) return;
    if (step === 'describe' && !describeValid) return;

    const idx = STEP_ORDER.indexOf(step);
    if (idx < STEP_ORDER.length - 1) {
      onUpdateDraft({ step: STEP_ORDER[idx + 1] });
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      const saved = completeWizard(mode);
      if (saved) {
        onComplete(saved, isEdit);
      }
    }
  }

  const nextDisabled =
    (step === 'location' && !locationValid) ||
    (step === 'photos' && !photosValid) ||
    (step === 'describe' && !describeValid);

  function toggleAmenity(label: string) {
    const next = selectedAmenities.includes(label)
      ? selectedAmenities.filter((item) => item !== label)
      : [...selectedAmenities, label];
    onUpdateDraft({ amenities: next });
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const uploadedRefs = await registerUploadedPhotos(files);
    const startOrder = photos.length;
    const added: StoredPhotoRef[] = uploadedRefs.map((ref, idx) => ({
      ...ref,
      order: startOrder + idx,
    }));
    onUpdateDraft({
      photos: [...photos, ...added].map((p, idx) => ({ ...p, order: idx })),
    });
  }

  function handleUseSamples() {
    const existingIds = new Set(photos.map((p) => p.id));
    const toAdd = SAMPLE_PHOTO_REFS.filter((p) => !existingIds.has(p.id));
    if (toAdd.length === 0) return;
    const merged: StoredPhotoRef[] = [
      ...photos,
      ...toAdd.map((item, idx) => ({
        id: item.id,
        name: item.name,
        order: photos.length + idx,
      })),
    ].map((p, idx) => ({ ...p, order: idx }));
    onUpdateDraft({ photos: merged });
  }

  function handleSwapPhotos(fromIdx: number, toIdx: number) {
    if (fromIdx === toIdx) return;
    if (
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= photos.length ||
      toIdx >= photos.length
    ) {
      return;
    }
    const next = [...photos];
    const temp = next[fromIdx];
    next[fromIdx] = next[toIdx];
    next[toIdx] = temp;
    onUpdateDraft({
      photos: next.map((p, idx) => ({ ...p, order: idx })),
    });
  }

  const basicsRows = [
    {
      label: 'Guests',
      value: guests,
      min: 1,
      max: 24,
      set: (val: number) => onUpdateDraft({ guests: val }),
    },
    {
      label: 'Bedrooms',
      value: bedrooms,
      min: 1,
      max: 16,
      set: (val: number) => onUpdateDraft({ bedrooms: val }),
    },
    {
      label: 'Beds',
      value: beds,
      min: 1,
      max: 24,
      set: (val: number) => onUpdateDraft({ beds: val }),
    },
    {
      label: 'Bathrooms',
      value: bathrooms,
      min: 1,
      max: 16,
      set: (val: number) => onUpdateDraft({ bathrooms: val }),
    },
  ];

  return (
    <div className="lh">
      {/* Top Header */}
      <header className="lh-top">
        <a
          className="lh-brand"
          href="#x"
          onClick={(e) => {
            e.preventDefault();
            onSaveAndExit();
          }}
        >
          BossStays<small>HOST</small>
        </a>

        <div className="lh-actions">
          {confirmDiscard ? (
            <div className="lh-discard-confirm">
              <span>Discard this {isEdit ? 'edit' : 'draft'}?</span>
              <button
                type="button"
                className="lh-discard-yes"
                onClick={() => {
                  setConfirmDiscard(false);
                  onDiscard();
                }}
              >
                Discard
              </button>
              <button
                type="button"
                className="lh-discard-cancel"
                onClick={() => setConfirmDiscard(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="lh-discard-btn"
              onClick={() => setConfirmDiscard(true)}
            >
              Discard draft
            </button>
          )}
          <button
            type="button"
            className="lh-save"
            onClick={() => {
              onShowToast('Your draft is saved. You can resume anytime.');
              onSaveAndExit();
            }}
          >
            Save and exit
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="lh-main">
        {step === 'type' && (
          <div className="lh-wrap lh-type-page">
            <span className="lh-eyebrow">Step 1 of 3 · Property type</span>
            <h1>Which best describes your place?</h1>
            <p className="lh-sub">
              Guests filter by type, so pick the closest match.
            </p>

            <div className="lh-grid" role="radiogroup" aria-label="Property type">
              {PLACE_TYPES.map((pt) => {
                const selected = placeType === pt.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={selected ? 'lh-type on' : 'lh-type'}
                    onClick={() => onUpdateDraft({ placeType: pt.id })}
                  >
                    <span className="lh-tcheck" aria-hidden="true">
                      {selected && <TinyCheckIcon />}
                    </span>
                    <span className="lh-tico">{pt.icon}</span>
                    <b>{pt.id}</b>
                    <small>{pt.desc}</small>
                  </button>
                );
              })}
            </div>

            <div className="lh-sec-head">
              <h2>What kind of space will guests have?</h2>
            </div>

            <div
              className="lh-radios"
              role="radiogroup"
              aria-label="Space offered"
            >
              <button
                type="button"
                role="radio"
                aria-checked={spaceType === 'entire'}
                className={spaceType === 'entire' ? 'lh-radio on' : 'lh-radio'}
                onClick={() => onUpdateDraft({ spaceType: 'entire' })}
              >
                <span className="lh-rlead">
                  <span className="lh-rico">
                    <EntireHomeIcon />
                  </span>
                  <span>
                    <b>An entire home</b>
                    <small>Guests have the whole place to themselves.</small>
                  </span>
                </span>
                <span className="lh-dot" aria-hidden="true" />
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={spaceType === 'private'}
                className={spaceType === 'private' ? 'lh-radio on' : 'lh-radio'}
                onClick={() => onUpdateDraft({ spaceType: 'private' })}
              >
                <span className="lh-rlead">
                  <span className="lh-rico">
                    <PrivateRoomIcon />
                  </span>
                  <span>
                    <b>A private room</b>
                    <small>
                      Guests have their own room and share some spaces.
                    </small>
                  </span>
                </span>
                <span className="lh-dot" aria-hidden="true" />
              </button>
            </div>

            <div className="lh-summary-note">
              <span>
                Selected: <b>{placeType}</b> ·{' '}
                <b>
                  {spaceType === 'entire' ? 'An entire home' : 'A private room'}
                </b>
              </span>
              <small>Saved automatically as you type.</small>
            </div>
          </div>
        )}

        {step === 'location' && (
          <LocationMapPicker
            street={street}
            area={area}
            stateName={stateName}
            pinCode={pinCode}
            coordinates={coordinates}
            onStreetChange={(val) => onUpdateDraft({ street: val })}
            onAreaChange={(val) => onUpdateDraft({ area: val })}
            onStateChange={(val) => onUpdateDraft({ stateName: val })}
            onPinChange={(val) => onUpdateDraft({ pinCode: val })}
            onCoordinatesChange={(next) => onUpdateDraft({ coordinates: next })}
            states={INDIAN_STATES}
          />
        )}

        {step === 'basics' && (
          <div className="lh-wrap">
            <h1>Share some basics</h1>
            <p className="lh-sub">You can add more details later.</p>

            <div className="lh-counters">
              {basicsRows.map((row) => (
                <div className="lh-crow" key={row.label}>
                  <span>{row.label}</span>
                  <div className="lh-stepper">
                    <button
                      type="button"
                      aria-label={`Decrease ${row.label}`}
                      disabled={row.value <= row.min}
                      onClick={() => row.set(Math.max(row.min, row.value - 1))}
                    >
                      <MinusIcon />
                    </button>
                    <b>{row.value}</b>
                    <button
                      type="button"
                      aria-label={`Increase ${row.label}`}
                      disabled={row.value >= row.max}
                      onClick={() => row.set(Math.min(row.max, row.value + 1))}
                    >
                      <PlusIcon />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 'amenities' && (
          <div className="lh-wrap">
            <h1>What does your place offer?</h1>
            <p className="lh-sub">
              Guests search for these. Pick everything that&apos;s true.
            </p>

            <div
              className="lh-pills"
              role="group"
              aria-label="Property amenities"
            >
              {AMENITIES.map((item) => {
                const on = selectedAmenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={on}
                    className={on ? 'lh-pill on' : 'lh-pill'}
                    onClick={() => toggleAmenity(item)}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 'photos' && (
          <div className="lh-wrap">
            <h1>Add some photos</h1>
            <p className="lh-sub">
              At least 5. Put the pool or the best view first: it becomes the
              cover.
            </p>

            <div className="lh-photo-acts">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={(e) => void handleFileChange(e)}
              />
              <button
                type="button"
                className="lh-choose"
                onClick={() => fileInputRef.current?.click()}
              >
                <PhotoPlusIcon />
                Choose photos
              </button>
              <button
                type="button"
                className="lh-demo-link"
                onClick={handleUseSamples}
              >
                Use sample photos (demo)
              </button>
            </div>

            <p className={photosValid ? 'lh-photo-count ok' : 'lh-photo-count'}>
              {photosValid
                ? `${photos.length} photos added · Drag any photo to swap or reorder`
                : `${photos.length} of at least 5`}
            </p>

            {photos.length > 0 && (
              <div className="lh-pgrid">
                {photos.map((photoRef, idx) => {
                  const meta = resolvePhoto(photoRef.id, photoRef.name);
                  const isDragging = dragIdx === idx;
                  const isDragOver =
                    dragOverIdx === idx && dragIdx !== null && dragIdx !== idx;
                  const cardClass = [
                    'lh-pcard',
                    photosValid ? 'is-draggable' : '',
                    isDragging ? 'is-dragging' : '',
                    isDragOver ? 'is-over' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <div
                      className={cardClass}
                      key={photoRef.id}
                      draggable={photosValid}
                      title={
                        photosValid
                          ? 'Drag to swap with another photo'
                          : undefined
                      }
                      onDragStart={(e) => {
                        if (!photosValid) return;
                        setDragIdx(idx);
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', String(idx));
                      }}
                      onDragOver={(e) => {
                        if (!photosValid || dragIdx === null) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        if (dragOverIdx !== idx) setDragOverIdx(idx);
                      }}
                      onDragLeave={(e) => {
                        if (
                          !e.currentTarget.contains(e.relatedTarget as Node) &&
                          dragOverIdx === idx
                        ) {
                          setDragOverIdx(null);
                        }
                      }}
                      onDrop={(e) => {
                        if (!photosValid) return;
                        e.preventDefault();
                        const fromRaw = e.dataTransfer.getData('text/plain');
                        const fromIdx =
                          dragIdx !== null ? dragIdx : Number(fromRaw);
                        if (!Number.isNaN(fromIdx)) {
                          handleSwapPhotos(fromIdx, idx);
                        }
                        setDragIdx(null);
                        setDragOverIdx(null);
                      }}
                      onDragEnd={() => {
                        setDragIdx(null);
                        setDragOverIdx(null);
                      }}
                    >
                      <img
                        src={meta.src}
                        alt={meta.label}
                        draggable={false}
                        style={
                          meta.position
                            ? { objectPosition: meta.position }
                            : undefined
                        }
                      />
                      {idx === 0 && <span className="lh-cover">Cover</span>}
                      {photosValid && !isDragOver && (
                        <span className="lh-drag-badge" aria-hidden="true">
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <circle cx="8" cy="6" r="1.8" />
                            <circle cx="16" cy="6" r="1.8" />
                            <circle cx="8" cy="12" r="1.8" />
                            <circle cx="16" cy="12" r="1.8" />
                            <circle cx="8" cy="18" r="1.8" />
                            <circle cx="16" cy="18" r="1.8" />
                          </svg>
                        </span>
                      )}
                      {isDragOver && (
                        <span className="lh-drop-hint">Drop to swap</span>
                      )}
                      <button
                        type="button"
                        className="lh-prem"
                        draggable={false}
                        aria-label={`Remove ${meta.label}`}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={() => removeDraftPhoto(mode, photoRef.id)}
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {step === 'describe' && (
          <div className="lh-wrap">
            <h1>Name and describe your place</h1>
            <p className="lh-sub">Short and specific works best.</p>

            <div className="lh-fields">
              <div className="lh-desc-field">
                <div className="lh-input lh-float-active">
                  <label htmlFor="lh-title">Title</label>
                  <input
                    id="lh-title"
                    type="text"
                    maxLength={50}
                    value={title}
                    onChange={(e) => onUpdateDraft({ title: e.target.value })}
                    placeholder="For example: Siolim Riverside Villa"
                  />
                </div>
                <div className="lh-count-row">
                  <span />
                  <small>{title.length}/50</small>
                </div>
              </div>

              <div className="lh-desc-field">
                <textarea
                  id="lh-description"
                  maxLength={500}
                  value={description}
                  onChange={(e) =>
                    onUpdateDraft({ description: e.target.value })
                  }
                  placeholder="Description"
                  aria-label="Description"
                />
                <div className="lh-count-row">
                  <small
                    className={
                      description.trim().length >= 30 ? 'ok' : undefined
                    }
                  >
                    At least 30 characters.
                  </small>
                  <small>{description.length}/500</small>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'pricing' && (
          <SmartPricingStep
            value={pricing}
            onChange={(patch) =>
              onUpdateDraft({ pricing: { ...pricing, ...patch } })
            }
          />
        )}
      </main>

      {/* Fixed Bottom Footer */}
      <footer className="lh-foot">
        <div className="lh-prog" aria-hidden="true">
          <i style={{ width: `${progressPct}%` }} />
        </div>
        <div className="lh-foot-in">
          <div>
            <button type="button" className="lh-back" onClick={goBack}>
              Back
            </button>
          </div>

          <div className="lh-step-label">
            {isEdit
              ? `Editing ${draft.title || 'listing'} · ${stepFooterLabel}`
              : stepFooterLabel}
          </div>

          <div>
            <button
              type="button"
              className="lh-next"
              disabled={nextDisabled}
              onClick={goNext}
            >
              {step === 'pricing'
                ? isEdit
                  ? 'Save changes'
                  : 'Publish listing'
                : 'Next'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
