import 'leaflet/dist/leaflet.css';
import '../lib/leafletSetup';

import { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import type L from 'leaflet';
import { tokens } from '../styles/tokens';

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

interface NominatimReverseResult {
  display_name: string;
}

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

// Re-centres the map whenever the selected position changes (center is init-only in react-leaflet)
function MapViewUpdater({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 14, { animate: true });
  }, [lat, lng, map]);
  return null;
}

// Handles clicks on the map tile layer to place / move the pin
function MapClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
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

const DEFAULT_CENTER: [number, number] = [48.8566, 2.3522];

export function LocationPicker({ value, onChange }: LocationPickerProps) {
  const [query, setQuery] = useState(value.location_address || '');
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasPosition = value.latitude !== null && value.longitude !== null;
  const mapCenter: [number, number] = hasPosition
    ? [value.latitude!, value.longitude!]
    : DEFAULT_CENTER;

  // ── Forward search ────────────────────────────────────────────
  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data: NominatimResult[] = await res.json();
      setResults(data);
      setShowDropdown(data.length > 0);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, search]);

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

  // ── Reverse geocode ───────────────────────────────────────────
  const reverseGeocode = useCallback(
    async (lat: number, lng: number) => {
      setGeocoding(true);
      // Optimistically set coordinates immediately so the pin appears
      onChange({
        location: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        location_address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        latitude: lat,
        longitude: lng,
      });
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
          { headers: { 'Accept-Language': 'en' } }
        );
        const data: NominatimReverseResult = await res.json();
        if (data.display_name) {
          const shortName = data.display_name.split(',')[0].trim();
          onChange({
            location: shortName,
            location_address: data.display_name,
            latitude: lat,
            longitude: lng,
          });
          setQuery(data.display_name);
        }
      } catch {
        // Coordinates already set optimistically — leave them
        setQuery(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      } finally {
        setGeocoding(false);
      }
    },
    [onChange]
  );

  // ── Handlers ─────────────────────────────────────────────────
  const pickResult = (result: NominatimResult) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    const shortName = result.display_name.split(',')[0].trim();
    onChange({
      location: shortName,
      location_address: result.display_name,
      latitude: lat,
      longitude: lng,
    });
    setQuery(result.display_name);
    setShowDropdown(false);
    setResults([]);
  };

  const handleMapClick = useCallback(
    (lat: number, lng: number) => {
      setShowDropdown(false);
      reverseGeocode(lat, lng);
    },
    [reverseGeocode]
  );

  const handleDragEnd = useCallback(
    (lat: number, lng: number) => {
      reverseGeocode(lat, lng);
    },
    [reverseGeocode]
  );

  const handleClear = () => {
    onChange({ location: '', location_address: '', latitude: null, longitude: null });
    setQuery('');
    setResults([]);
    setShowDropdown(false);
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Search input — sits in its own stacking context above the map */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <input
          type="text"
          placeholder="Search for a place…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            // If user edits after a pick, don't keep old coordinates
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
        {(searching || geocoding) && (
          <span style={{
            position: 'absolute',
            right: 10,
            top: '50%',
            transform: 'translateY(-50%)',
            color: tokens.ink3,
            fontSize: 12,
            pointerEvents: 'none',
          }}>
            …
          </span>
        )}
        {!searching && !geocoding && query && (
          <button
            onMouseDown={(e) => { e.preventDefault(); handleClear(); }}
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: tokens.ink3,
              fontSize: 18,
              lineHeight: 1,
              padding: '2px 4px',
            }}
          >
            ×
          </button>
        )}
        {showDropdown && results.length > 0 && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 2000,
            background: tokens.surface,
            border: `1px solid ${tokens.rule}`,
            borderTop: 'none',
            borderRadius: '0 0 6px 6px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
            maxHeight: 200,
            overflowY: 'auto',
          }}>
            {results.map((r) => (
              <button
                key={r.place_id}
                onMouseDown={(e) => { e.preventDefault(); pickResult(r); }}
                style={{
                  display: 'block',
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  borderBottom: `1px solid ${tokens.ruleSoft}`,
                  padding: '8px 12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  color: tokens.ink2,
                  fontFamily: tokens.sans,
                  fontSize: 13,
                  lineHeight: 1.4,
                }}
              >
                {r.display_name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Map — zIndex 0 so the search dropdown above it wins */}
      <div style={{
        height: 340,
        borderRadius: 6,
        overflow: 'hidden',
        border: `1px solid ${tokens.ruleSoft}`,
        position: 'relative',
        zIndex: 0,
        cursor: 'crosshair',
      }}>
        {!hasPosition && (
          <div style={{
            position: 'absolute',
            bottom: 10,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            background: 'rgba(0,0,0,0.6)',
            color: '#fff',
            fontFamily: tokens.sans,
            fontSize: 12,
            padding: '4px 10px',
            borderRadius: 20,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}>
            Click the map to place a pin
          </div>
        )}
        <MapContainer
          center={mapCenter}
          zoom={hasPosition ? 14 : 4}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onMapClick={handleMapClick} />
          {hasPosition && (
            <>
              <MapViewUpdater lat={value.latitude!} lng={value.longitude!} />
              <DraggableMarker
                position={[value.latitude!, value.longitude!]}
                onDragEnd={handleDragEnd}
              />
            </>
          )}
        </MapContainer>
      </div>

      {/* Selected location summary */}
      {value.location && !value.location.includes(',') && (
        <div style={{
          padding: '8px 10px',
          background: tokens.paper,
          borderRadius: 6,
          border: `1px solid ${tokens.ruleSoft}`,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 8,
        }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: tokens.sans, fontSize: 13, color: tokens.ink, fontWeight: 500 }}>
              {value.location}
            </div>
            {value.location_address && value.location_address !== value.location && (
              <div style={{
                fontFamily: tokens.sans,
                fontSize: 11,
                color: tokens.ink3,
                marginTop: 2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {value.location_address}
              </div>
            )}
          </div>
          <button
            onMouseDown={(e) => { e.preventDefault(); handleClear(); }}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: tokens.ink3,
              fontSize: 18,
              lineHeight: 1,
              padding: '0 2px',
              flexShrink: 0,
            }}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
