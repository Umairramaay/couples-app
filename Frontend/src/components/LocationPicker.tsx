import 'leaflet/dist/leaflet.css';
import '../lib/leafletSetup';

import { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import type L from 'leaflet';
import { tokens } from '../styles/tokens';

// ── Nominatim types ───────────────────────────────────────────────────────────

interface NominatimAddress {
  attraction?: string;
  tourism?: string;
  amenity?: string;
  shop?: string;
  leisure?: string;
  building?: string;
  office?: string;
  historic?: string;
  road?: string;
  suburb?: string;
  neighbourhood?: string;
  city?: string;
  town?: string;
  village?: string;
  state?: string;
  country?: string;
  [key: string]: string | undefined;
}

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  address?: NominatimAddress;
  namedetails?: { name?: string; [key: string]: string | undefined };
}

interface NominatimReverseResult {
  display_name: string;
  address?: NominatimAddress;
  namedetails?: { name?: string };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function extractShortName(result: NominatimResult | NominatimReverseResult): string {
  if (result.namedetails?.name) return result.namedetails.name;
  const a = result.address;
  if (a) {
    const specific =
      a.attraction ?? a.tourism ?? a.amenity ?? a.shop ??
      a.leisure ?? a.building ?? a.office ?? a.historic;
    if (specific) return specific;
  }
  return result.display_name.split(',')[0].trim();
}

function extractSubtitle(addr?: NominatimAddress): string {
  if (!addr) return '';
  return [
    addr.road,
    addr.suburb ?? addr.neighbourhood,
    addr.city ?? addr.town ?? addr.village,
    addr.country,
  ]
    .filter(Boolean)
    .join(', ');
}

function boundsStr(map: L.Map): string {
  const b = map.getBounds();
  return `${b.getWest()},${b.getNorth()},${b.getEast()},${b.getSouth()}`;
}

// ── Public types ──────────────────────────────────────────────────────────────

export interface LocationValue {
  location: string;
  location_address: string;
  latitude: number | null;
  longitude: number | null;
}

interface LocationPickerProps {
  value: LocationValue;
  onChange: (value: LocationValue) => void;
}

// ── Map sub-components ────────────────────────────────────────────────────────

function MapViewUpdater({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 15, { animate: true });
  }, [lat, lng, map]);
  return null;
}

// Flies to the user's detected location only when no pin has been placed yet
function GeoDefaultCenterer({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13, { animate: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally fires once on mount
  return null;
}

// Handles both map clicks (place pin) and bounds changes (viewbox bias for search)
function MapInteractions({
  onMapClick,
  onBoundsChange,
}: {
  onMapClick: (lat: number, lng: number) => void;
  onBoundsChange: (viewbox: string) => void;
}) {
  let map: L.Map;
  map = useMapEvents({
    click: (e) => onMapClick(e.latlng.lat, e.latlng.lng),
    moveend: () => onBoundsChange(boundsStr(map)),
    zoomend: () => onBoundsChange(boundsStr(map)),
  });

  useEffect(() => {
    onBoundsChange(boundsStr(map));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}

function DraggableMarker({
  position,
  onDragEnd,
}: {
  position: [number, number];
  onDragEnd: (lat: number, lng: number) => void;
}) {
  const markerRef = useRef<L.Marker>(null);
  return (
    <Marker
      draggable
      position={position}
      ref={markerRef}
      eventHandlers={{
        dragend() {
          const m = markerRef.current;
          if (m) {
            const { lat, lng } = m.getLatLng();
            onDragEnd(lat, lng);
          }
        },
      }}
    />
  );
}

// ── LocationPicker ────────────────────────────────────────────────────────────

const DEFAULT_CENTER: [number, number] = [48.8566, 2.3522];

export function LocationPicker({ value, onChange }: LocationPickerProps) {
  const [query, setQuery] = useState(value.location_address || '');
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [viewbox, setViewbox] = useState<string | null>(null);
  const [geoCenter, setGeoCenter] = useState<[number, number] | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasPosition = value.latitude !== null && value.longitude !== null;
  const mapCenter: [number, number] = hasPosition
    ? [value.latitude!, value.longitude!]
    : DEFAULT_CENTER;

  // Request the user's location once on mount to use as the map default centre
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setGeoCenter([pos.coords.latitude, pos.coords.longitude]),
      () => {}, // silently ignore denied / unavailable
      { timeout: 6000, maximumAge: 300_000 }
    );
  }, []);

  // ── Forward search ──────────────────────────────────────────────────────────
  const search = useCallback(
    async (q: string, vb: string | null) => {
      if (!q.trim()) {
        setResults([]);
        setShowDropdown(false);
        return;
      }
      setSearching(true);
      try {
        // addressdetails + namedetails give richer data for short-name extraction.
        // viewbox biases results toward the current map view (bounded=0 means it's
        // a preference, not a hard filter — global landmarks still findable).
        let url =
          `https://nominatim.openstreetmap.org/search` +
          `?q=${encodeURIComponent(q)}` +
          `&format=json&limit=8&addressdetails=1&namedetails=1`;
        if (vb) url += `&viewbox=${vb}&bounded=0`;

        const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
        const data: NominatimResult[] = await res.json();
        setResults(data);
        setShowDropdown(data.length > 0);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    },
    []
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query, viewbox), 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, viewbox, search]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Reverse geocode ─────────────────────────────────────────────────────────
  const reverseGeocode = useCallback(
    async (lat: number, lng: number) => {
      setGeocoding(true);
      const coordStr = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      onChange({ location: coordStr, location_address: coordStr, latitude: lat, longitude: lng });
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse` +
            `?lat=${lat}&lon=${lng}&format=json&addressdetails=1&namedetails=1`,
          { headers: { 'Accept-Language': 'en' } }
        );
        const data: NominatimReverseResult = await res.json();
        if (data.display_name) {
          const short = extractShortName(data);
          onChange({
            location: short,
            location_address: data.display_name,
            latitude: lat,
            longitude: lng,
          });
          setQuery(data.display_name);
        }
      } catch {
        setQuery(coordStr);
      } finally {
        setGeocoding(false);
      }
    },
    [onChange]
  );

  // ── Handlers ────────────────────────────────────────────────────────────────
  const pickResult = (result: NominatimResult) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    const short = extractShortName(result);
    onChange({
      location: short,
      location_address: result.display_name,
      latitude: lat,
      longitude: lng,
    });
    setQuery(result.display_name);
    setShowDropdown(false);
    setResults([]);
  };

  const handleClear = useCallback(() => {
    onChange({ location: '', location_address: '', latitude: null, longitude: null });
    setQuery('');
    setResults([]);
    setShowDropdown(false);
  }, [onChange]);

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Search input */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <input
          type="text"
          placeholder="Search for a place…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!e.target.value) handleClear();
          }}
          onFocus={() => { if (results.length) setShowDropdown(true); }}
          style={{
            width: '100%',
            background: tokens.paper,
            border: `1px solid ${tokens.ruleSoft}`,
            borderRadius: 6,
            padding: '8px 36px 8px 12px',
            color: tokens.ink,
            fontFamily: tokens.sans,
            fontSize: 14,
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
        {(searching || geocoding) ? (
          <span style={{
            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
            color: tokens.ink3, fontSize: 12, pointerEvents: 'none',
          }}>…</span>
        ) : query ? (
          <button
            onMouseDown={(e) => { e.preventDefault(); handleClear(); }}
            style={{
              position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer',
              color: tokens.ink3, fontSize: 18, lineHeight: 1, padding: '2px 4px',
            }}
          >×</button>
        ) : null}

        {showDropdown && results.length > 0 && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, right: 0,
            zIndex: 2000,
            background: tokens.surface,
            border: `1px solid ${tokens.rule}`,
            borderTop: 'none',
            borderRadius: '0 0 6px 6px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
            maxHeight: 240,
            overflowY: 'auto',
          }}>
            {results.map((r) => {
              const name = extractShortName(r);
              const sub = extractSubtitle(r.address);
              return (
                <button
                  key={r.place_id}
                  onMouseDown={(e) => { e.preventDefault(); pickResult(r); }}
                  style={{
                    display: 'block', width: '100%', background: 'none', border: 'none',
                    borderBottom: `1px solid ${tokens.ruleSoft}`,
                    padding: '8px 12px', textAlign: 'left', cursor: 'pointer',
                  }}
                >
                  <div style={{ fontFamily: tokens.sans, fontSize: 13, color: tokens.ink, fontWeight: 500 }}>
                    {name}
                  </div>
                  {sub && (
                    <div style={{ fontFamily: tokens.sans, fontSize: 11, color: tokens.ink3, marginTop: 2 }}>
                      {sub}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Map */}
      <div style={{
        height: 340, borderRadius: 6, overflow: 'hidden',
        border: `1px solid ${tokens.ruleSoft}`,
        position: 'relative', zIndex: 0, cursor: 'crosshair',
      }}>
        {!hasPosition && (
          <div style={{
            position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)',
            zIndex: 1000, background: 'rgba(0,0,0,0.6)', color: '#fff',
            fontFamily: tokens.sans, fontSize: 12, padding: '4px 10px',
            borderRadius: 20, pointerEvents: 'none', whiteSpace: 'nowrap',
          }}>
            Click the map to place a pin
          </div>
        )}
        <MapContainer
          center={mapCenter}
          zoom={hasPosition ? 15 : 4}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            subdomains="abcd"
          />
          <MapInteractions
            onMapClick={(lat, lng) => { setShowDropdown(false); reverseGeocode(lat, lng); }}
            onBoundsChange={setViewbox}
          />
          {/* Fly to user's location on first open if no pin is set yet */}
          {!hasPosition && geoCenter && <GeoDefaultCenterer center={geoCenter} />}
          {hasPosition && (
            <>
              <MapViewUpdater lat={value.latitude!} lng={value.longitude!} />
              <DraggableMarker
                position={[value.latitude!, value.longitude!]}
                onDragEnd={reverseGeocode}
              />
            </>
          )}
        </MapContainer>
      </div>

      {/* Selected location summary */}
      {value.location && !geocoding && (
        <div style={{
          padding: '8px 10px', background: tokens.paper, borderRadius: 6,
          border: `1px solid ${tokens.ruleSoft}`,
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8,
        }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: tokens.sans, fontSize: 13, color: tokens.ink, fontWeight: 500 }}>
              {value.location}
            </div>
            {value.location_address && value.location_address !== value.location && (
              <div style={{
                fontFamily: tokens.sans, fontSize: 11, color: tokens.ink3, marginTop: 2,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {value.location_address}
              </div>
            )}
          </div>
          <button
            onMouseDown={(e) => { e.preventDefault(); handleClear(); }}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: tokens.ink3, fontSize: 18, lineHeight: 1, padding: '0 2px', flexShrink: 0,
            }}
          >×</button>
        </div>
      )}
    </div>
  );
}
