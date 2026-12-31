'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
  type GeoJSONSource,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

export interface Coordinates {
  lng: number;
  lat: number;
}

interface GeocodeFeature {
  id: string;
  place_name: string;
  text: string;
  center: [number, number];
  context?: Array<{ id: string; text: string }>;
}

interface LocationMapPickerProps {
  street: string;
  area: string;
  stateName: string;
  pinCode: string;
  coordinates: Coordinates | null;
  onStreetChange: (val: string) => void;
  onAreaChange: (val: string) => void;
  onStateChange: (val: string) => void;
  onPinChange: (val: string) => void;
  onCoordinatesChange: (next: Coordinates) => void;
  states: string[];
}

const DEFAULT_CENTER: Coordinates = { lng: 73.7689, lat: 15.5919 }; // Assagao, Goa
const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? '';

function getStyleUrl(kind: 'streets' | 'satellite') {
  const styleId = kind === 'streets' ? 'streets-v2' : 'hybrid';
  return `https://api.maptiler.com/maps/${styleId}/style.json?key=${MAPTILER_KEY}`;
}

function createCircleGeoJSON(center: Coordinates, radiusMeters = 350) {
  const steps = 64;
  const coords: Array<[number, number]> = [];
  const earthRadius = 6371000;
  const latRad = (center.lat * Math.PI) / 180;

  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * 2 * Math.PI;
    const dLat = (radiusMeters * Math.sin(angle)) / earthRadius;
    const dLng =
      (radiusMeters * Math.cos(angle)) / (earthRadius * Math.cos(latRad));
    coords.push([
      center.lng + (dLng * 180) / Math.PI,
      center.lat + (dLat * 180) / Math.PI,
    ]);
  }

  return {
    type: 'FeatureCollection' as const,
    features: [
      {
        type: 'Feature' as const,
        properties: {},
        geometry: {
          type: 'Polygon' as const,
          coordinates: [coords],
        },
      },
    ],
  };
}

function formatCoord(val: number, posLabel: string, negLabel: string) {
  return `${Math.abs(val).toFixed(4)}° ${val >= 0 ? posLabel : negLabel}`;
}

function matchIndianState(raw: string | undefined, states: string[]) {
  if (!raw) return null;
  const lower = raw.toLowerCase();
  return (
    states.find((s) => s.toLowerCase() === lower) ??
    states.find((s) => lower.includes(s.toLowerCase())) ??
    null
  );
}

export default function LocationMapPicker({
  street,
  area,
  stateName,
  pinCode,
  coordinates,
  onStreetChange,
  onAreaChange,
  onStateChange,
  onPinChange,
  onCoordinatesChange,
  states,
}: LocationMapPickerProps) {
  const initialCenter: Coordinates = coordinates ?? DEFAULT_CENTER;
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const onCoordinatesChangeRef = useRef(onCoordinatesChange);
  onCoordinatesChangeRef.current = onCoordinatesChange;

  const [coords, setCoords] = useState<Coordinates>(initialCenter);
  const [pinLabel, setPinLabel] = useState(
    area.trim() ? `${area.trim()}, ${stateName}` : 'Assagao, Goa'
  );
  const [showExact, setShowExact] = useState(false);
  const [mapStyle, setMapStyle] = useState<'streets' | 'satellite'>('streets');
  const [status, setStatus] = useState<'idle' | 'searching' | 'pinned' | 'error'>(
    coordinates ? 'pinned' : 'idle'
  );
  const [mapError, setMapError] = useState('');

  // Autocomplete search state
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodeFeature[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [stateOpen, setStateOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const stateBoxRef = useRef<HTMLDivElement>(null);
  const skipNextAutoGeocodeRef = useRef(Boolean(coordinates));
  const didMountStyleRef = useRef(false);

  const coordsRef = useRef(coords);
  coordsRef.current = coords;
  const showExactRef = useRef(showExact);
  showExactRef.current = showExact;

  const syncCircleLayer = useCallback(
    (map: MapLibreMap, center: Coordinates, exact: boolean) => {
      const sourceId = 'bossstays-privacy-circle';
      const fillId = 'bossstays-privacy-fill';
      const strokeId = 'bossstays-privacy-stroke';

      if (exact) {
        if (map.getLayer(fillId)) map.setLayoutProperty(fillId, 'visibility', 'none');
        if (map.getLayer(strokeId)) map.setLayoutProperty(strokeId, 'visibility', 'none');
        return;
      }

      const data = createCircleGeoJSON(center, 350);
      const existing = map.getSource(sourceId) as GeoJSONSource | undefined;

      if (existing) {
        existing.setData(data);
        if (map.getLayer(fillId)) map.setLayoutProperty(fillId, 'visibility', 'visible');
        if (map.getLayer(strokeId)) map.setLayoutProperty(strokeId, 'visibility', 'visible');
        return;
      }

      map.addSource(sourceId, { type: 'geojson', data });
      map.addLayer({
        id: fillId,
        type: 'fill',
        source: sourceId,
        paint: {
          'fill-color': '#0A2540',
          'fill-opacity': 0.14,
        },
      });
      map.addLayer({
        id: strokeId,
        type: 'line',
        source: sourceId,
        paint: {
          'line-color': '#0A2540',
          'line-width': 1.8,
          'line-opacity': 0.45,
        },
      });
    },
    []
  );

  const reverseGeocode = useCallback(async (lng: number, lat: number) => {
    if (!MAPTILER_KEY) return;
    try {
      const res = await fetch(
        `https://api.maptiler.com/geocoding/${lng},${lat}.json?key=${MAPTILER_KEY}&limit=1`
      );
      if (!res.ok) return;
      const json = (await res.json()) as { features?: GeocodeFeature[] };
      const feat = json.features?.[0];
      if (feat?.place_name) {
        setPinLabel(feat.place_name.replace(/,\s*India$/i, ''));
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  // Initialize MapLibre map once
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (!MAPTILER_KEY) {
      setMapError('Missing MapTiler API key.');
      return;
    }

    setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

    const startPos = coordsRef.current;
    const map = new MapLibreMap({
      container: mapContainerRef.current,
      style: getStyleUrl('streets'),
      center: [startPos.lng, startPos.lat],
      zoom: coordinates ? 15 : 13,
      attributionControl: { compact: true },
    });

    mapRef.current = map;

    // Build custom Airbnb-style BossStays house pin
    const el = document.createElement('div');
    el.className = 'lm-pin';
    el.innerHTML = `
      <span class="lm-pin-ring"></span>
      <span class="lm-pin-core">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"></path>
          <path d="M9 21v-7h6v7"></path>
        </svg>
      </span>
      <span class="lm-pin-tip"></span>
    `;

    const marker = new Marker({
      element: el,
      draggable: true,
      anchor: 'bottom',
    })
      .setLngLat([startPos.lng, startPos.lat])
      .addTo(map);

    markerRef.current = marker;

    marker.on('dragend', () => {
      const pos = marker.getLngLat();
      const next = { lng: pos.lng, lat: pos.lat };
      setCoords(next);
      onCoordinatesChangeRef.current(next);
      setStatus('pinned');
      if (map.isStyleLoaded()) {
        syncCircleLayer(map, next, showExactRef.current);
      }
      reverseGeocode(next.lng, next.lat);
    });

    map.on('load', () => {
      setMapError('');
      syncCircleLayer(map, coordsRef.current, showExactRef.current);
    });

    map.on('style.load', () => {
      setMapError('');
      syncCircleLayer(map, coordsRef.current, showExactRef.current);
    });

    map.on('error', (evt) => {
      // Only show a blocking error if no style ever loaded
      if (!map.isStyleLoaded() && evt?.error) {
        setMapError('Unable to load map tiles right now.');
      }
    });

    return () => {
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reverseGeocode, syncCircleLayer]);

  // If saved coordinates were restored after initial render, move pin to match
  useEffect(() => {
    if (!coordinates) return;
    if (
      Math.abs(coordsRef.current.lat - coordinates.lat) < 0.00001 &&
      Math.abs(coordsRef.current.lng - coordinates.lng) < 0.00001
    ) {
      return;
    }
    skipNextAutoGeocodeRef.current = true;
    setCoords(coordinates);
    setStatus('pinned');
    markerRef.current?.setLngLat([coordinates.lng, coordinates.lat]);
    const map = mapRef.current;
    if (map) {
      map.jumpTo({ center: [coordinates.lng, coordinates.lat], zoom: 15 });
      if (map.isStyleLoaded()) {
        syncCircleLayer(map, coordinates, showExactRef.current);
      }
    }
    void reverseGeocode(coordinates.lng, coordinates.lat);
    // Only run on mount or when coordinates change from outside
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coordinates?.lat, coordinates?.lng]);

  // Keep privacy circle synced with showExact & coords
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    syncCircleLayer(map, coords, showExact);
  }, [coords, showExact, syncCircleLayer]);

  // Switch between Streets and Satellite
  useEffect(() => {
    if (!didMountStyleRef.current) {
      didMountStyleRef.current = true;
      return;
    }
    const map = mapRef.current;
    if (!map) return;
    map.setStyle(getStyleUrl(mapStyle));
  }, [mapStyle]);

  // Fly map & update marker helper
  const flyToCoords = useCallback(
    (next: Coordinates, zoom = 15, label?: string) => {
      setCoords(next);
      onCoordinatesChangeRef.current(next);
      if (label) setPinLabel(label);
      setStatus('pinned');

      const marker = markerRef.current;
      const map = mapRef.current;
      if (marker) {
        marker.setLngLat([next.lng, next.lat]);
      }
      if (map) {
        map.flyTo({
          center: [next.lng, next.lat],
          zoom,
          duration: 900,
          essential: true,
        });
        if (map.isStyleLoaded()) {
          syncCircleLayer(map, next, showExactRef.current);
        }
      }
    },
    [syncCircleLayer]
  );

  // Debounced auto-geocoding as host fills address fields
  useEffect(() => {
    if (skipNextAutoGeocodeRef.current) {
      skipNextAutoGeocodeRef.current = false;
      return;
    }

    const hasStreet = street.trim().length >= 3;
    const hasArea = area.trim().length >= 2;
    const hasPin = pinCode.replace(/\D/g, '').length === 6;

    if (!hasStreet && !hasArea && !hasPin) {
      setStatus('idle');
      return;
    }

    const queries: Array<{ q: string; zoom: number }> = [];
    if (hasStreet && hasArea && hasPin) {
      queries.push({
        q: `${street.trim()}, ${area.trim()}, ${stateName}, ${pinCode}, India`,
        zoom: 16,
      });
    }
    if (hasStreet && hasArea) {
      queries.push({
        q: `${street.trim()}, ${area.trim()}, ${stateName}, India`,
        zoom: 16,
      });
    }
    if (hasArea && hasPin) {
      queries.push({
        q: `${area.trim()}, ${stateName}, ${pinCode}, India`,
        zoom: 14.5,
      });
    }
    if (hasArea) {
      queries.push({
        q: `${area.trim()}, ${stateName}, India`,
        zoom: 14,
      });
    }
    if (hasPin) {
      queries.push({
        q: `${pinCode}, ${stateName}, India`,
        zoom: 13.5,
      });
    }

    let cancelled = false;
    setStatus('searching');

    const timer = setTimeout(async () => {
      for (const candidate of queries) {
        try {
          const url = `https://api.maptiler.com/geocoding/${encodeURIComponent(candidate.q)}.json?key=${MAPTILER_KEY}&country=in&limit=1`;
          const res = await fetch(url);
          if (!res.ok) continue;
          const json = (await res.json()) as { features?: GeocodeFeature[] };
          const feat = json.features?.[0];
          if (feat?.center && !cancelled) {
            const label = feat.place_name.replace(/,\s*India$/i, '');
            flyToCoords(
              { lng: feat.center[0], lat: feat.center[1] },
              candidate.zoom,
              label
            );
            return;
          }
        } catch {
          // try fallback query
        }
      }
      if (!cancelled) {
        setStatus('error');
      }
    }, 650);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [street, area, stateName, pinCode, flyToCoords]);

  // Autocomplete search input
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const url = `https://api.maptiler.com/geocoding/${encodeURIComponent(trimmed)}.json?key=${MAPTILER_KEY}&country=in&limit=5`;
        const res = await fetch(url);
        if (!res.ok) return;
        const json = (await res.json()) as { features?: GeocodeFeature[] };
        if (!cancelled) {
          setSuggestions(json.features ?? []);
        }
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
      if (
        stateBoxRef.current &&
        !stateBoxRef.current.contains(e.target as Node)
      ) {
        setStateOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function handleSelectSuggestion(feat: GeocodeFeature) {
    skipNextAutoGeocodeRef.current = true;
    const cleanLabel = feat.place_name.replace(/,\s*India$/i, '');
    setQuery(cleanLabel);
    setShowSuggestions(false);
    setSuggestions([]);

    // Populate address fields from MapTiler context
    const ctx = feat.context ?? [];
    const postcode = ctx.find((c) => c.id.startsWith('postal_code'))?.text;
    const region = ctx.find((c) => c.id.startsWith('region'))?.text;
    const municipality =
      ctx.find((c) => c.id.startsWith('municipality'))?.text ??
      ctx.find((c) => c.id.startsWith('place'))?.text;

    const parts = cleanLabel.split(',').map((s) => s.trim());
    if (parts.length >= 2) {
      onStreetChange(parts[0]);
      onAreaChange(municipality || parts[1]);
    } else {
      onAreaChange(feat.text || parts[0]);
    }

    const matchedState = matchIndianState(region || cleanLabel, states);
    if (matchedState) onStateChange(matchedState);
    if (postcode) onPinChange(postcode.replace(/\D/g, '').slice(0, 6));

    flyToCoords({ lng: feat.center[0], lat: feat.center[1] }, 16, cleanLabel);
  }

  return (
    <div className="lh-wrap lm-wrap">
      <span className="lh-eyebrow">Step 1 of 3 · Location</span>
      <h1>Where is your place?</h1>
      <p className="lh-sub">
        Your exact address is shared with guests only after they book.
      </p>

      <div className="lm-grid">
        {/* Left: Address Form */}
        <div className="lm-form">
          {/* Quick Search / Autocomplete */}
          <div className="lm-search-box" ref={searchBoxRef}>
            <div className="lm-search">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search address or landmark..."
                aria-label="Search address or landmark"
              />
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <ul className="lm-sugs" role="listbox">
                {suggestions.map((feat) => (
                  <li key={feat.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectSuggestion(feat)}
                    >
                      <b>{feat.text}</b>
                      <small>
                        {feat.place_name.replace(/,\s*India$/i, '')}
                      </small>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lh-fields lm-fields">
            <div className="lh-input">
              <input
                id="lh-street"
                type="text"
                value={street}
                onChange={(e) => onStreetChange(e.target.value)}
                placeholder="House and street"
                aria-label="House and street"
              />
            </div>

            <div className="lh-input">
              <input
                id="lh-area"
                type="text"
                value={area}
                onChange={(e) => onAreaChange(e.target.value)}
                placeholder="Town or city"
                aria-label="Town or city"
              />
            </div>

            <div className="lm-row2">
              <div className="lh-input lh-select-wrap" ref={stateBoxRef}>
                <label htmlFor="lh-state">State</label>
                <button
                  type="button"
                  id="lh-state"
                  className="ps-select lm-state-btn"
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
                    {states.map((st) => (
                      <li key={st} role="option" aria-selected={stateName === st}>
                        <button
                          type="button"
                          className={stateName === st ? 'on' : undefined}
                          onClick={() => {
                            onStateChange(st);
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

              <div className="lh-input">
                <input
                  id="lh-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) =>
                    onPinChange(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="PIN code"
                  aria-label="PIN code"
                />
              </div>
            </div>
          </div>

          {/* Airbnb-style Privacy Toggle */}
          <div className="lm-privacy">
            <div>
              <b>Show exact location</b>
              <small>
                {showExact
                  ? 'Guests see the exact pin right on your home.'
                  : 'Guests only see an approximate area circle until booking.'}
              </small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showExact}
              aria-label="Show exact location"
              className={showExact ? 'ps-toggle on' : 'ps-toggle'}
              onClick={() => setShowExact((prev) => !prev)}
            >
              <i />
            </button>
          </div>

          <div className="lm-coords">
            <span>
              {formatCoord(coords.lat, 'N', 'S')},{' '}
              {formatCoord(coords.lng, 'E', 'W')}
            </span>
            <small>Drag the pin to fine-tune the exact spot.</small>
          </div>
        </div>

        {/* Right: Interactive MapTiler Map */}
        <div className="lm-map-wrap">
          <div ref={mapContainerRef} className="lm-map" />

          {mapError && (
            <div className="lm-error">{mapError}</div>
          )}

          {/* Top-left floating status pill */}
          <div className="lm-badge">
            <i
              className={
                status === 'searching'
                  ? 'busy'
                  : status === 'error'
                    ? 'err'
                    : undefined
              }
            />
            <span>
              {status === 'searching'
                ? 'Finding exact location...'
                : status === 'error'
                  ? 'Could not find address — drag pin manually'
                  : pinLabel}
            </span>
          </div>

          {/* Top-right style toggle */}
          <div className="lm-styles" role="group" aria-label="Map view">
            <button
              type="button"
              className={mapStyle === 'streets' ? 'on' : undefined}
              onClick={() => setMapStyle('streets')}
            >
              Map
            </button>
            <button
              type="button"
              className={mapStyle === 'satellite' ? 'on' : undefined}
              onClick={() => setMapStyle('satellite')}
            >
              Satellite
            </button>
          </div>

          {/* Bottom-right zoom & recenter controls */}
          <div className="lm-ctrls">
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => mapRef.current?.zoomIn()}
            >
              +
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => mapRef.current?.zoomOut()}
            >
              −
            </button>
            <button
              type="button"
              aria-label="Recenter on pin"
              title="Recenter on pin"
              onClick={() =>
                mapRef.current?.flyTo({
                  center: [coords.lng, coords.lat],
                  zoom: 15,
                  duration: 700,
                })
              }
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="7" />
                <circle cx="12" cy="12" r="2" fill="currentColor" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
