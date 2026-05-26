import { useState } from 'react';
import { tokens } from '../styles/tokens';
import { ScopeChip } from './ui/ScopeChip';
import { StatusChip } from './ui/StatusChip';
import { Btn } from './ui/Btn';
import { Icon } from './ui/Icon';
import type { PlannedDate } from '../types/auth';

function fmtDatePill(dateStr: string) {
  const d = new Date(dateStr);
  return (
    d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase() +
    ' · ' +
    d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  );
}

// ── Static tile map ───────────────────────────────────────────────────────────

function latLngToTile(lat: number, lng: number, zoom: number) {
  const n = 2 ** zoom;
  const x = Math.floor(((lng + 180) / 360) * n);
  const y = Math.floor(
    ((1 - Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) / Math.PI) / 2) * n
  );
  return { x, y };
}

function pinPixelInGrid(lat: number, lng: number, zoom: number, cx: number, cy: number) {
  const n = 2 ** zoom;
  const tileX = ((lng + 180) / 360) * n;
  const tileY =
    ((1 - Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) / Math.PI) / 2) * n;
  return {
    x: 256 + (tileX - cx) * 256,
    y: 256 + (tileY - cy) * 256,
  };
}

const SUBS = ['a', 'b', 'c', 'd'] as const;

function StaticTileMap({ lat, lng, height }: { lat: number; lng: number; height: number }) {
  const zoom = 15;
  const { x: cx, y: cy } = latLngToTile(lat, lng, zoom);
  const { x: pinX, y: pinY } = pinPixelInGrid(lat, lng, zoom, cx, cy);

  const tiles: { tx: number; ty: number; sub: string }[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const tx = cx + dx;
      const ty = cy + dy;
      tiles.push({ tx, ty, sub: SUBS[Math.abs((tx + ty) % 3)] });
    }
  }

  return (
    // position:relative + overflow:hidden clips the 768px absolute tile grid
    // width:100% + display:block ensures it never pushes the card wider
    <div style={{
      position: 'relative',
      width: '100%',
      height,
      overflow: 'hidden',
      background: '#1a1a2e',
      display: 'block',
    }}>
      <div
        style={{
          position: 'absolute',
          left: `calc(50% - ${pinX}px)`,
          top: `calc(50% - ${pinY}px)`,
          width: 768,
          height: 768,
          display: 'grid',
          gridTemplateColumns: '256px 256px 256px',
          pointerEvents: 'none',
        }}
      >
        {tiles.map(({ tx, ty, sub }) => (
          <img
            key={`${tx}-${ty}`}
            src={`https://${sub}.basemaps.cartocdn.com/dark_all/${zoom}/${tx}/${ty}.png`}
            alt=""
            loading="lazy"
            // No width/height attributes — let CSS control sizing so no
            // intrinsic-dimension hints leak into the parent's layout
            style={{ display: 'block', width: 256, height: 256, flexShrink: 0 }}
          />
        ))}
      </div>

      {/* Pin */}
      <div style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -100%)',
        zIndex: 2,
        pointerEvents: 'none',
      }}>
        <svg width="22" height="32" viewBox="0 0 22 32" fill="none">
          <path d="M11 0C4.925 0 0 4.925 0 11c0 8.25 11 21 11 21S22 19.25 22 11C22 4.925 17.075 0 11 0z" fill="#e53e3e" />
          <circle cx="11" cy="11" r="4.5" fill="white" />
        </svg>
      </div>

      {/* Attribution */}
      <div style={{
        position: 'absolute',
        bottom: 2,
        right: 4,
        zIndex: 2,
        fontSize: 9,
        color: '#ccc',
        background: 'rgba(0,0,0,0.45)',
        padding: '1px 4px',
        borderRadius: 2,
        pointerEvents: 'none',
        fontFamily: 'sans-serif',
      }}>
        © OSM · © CARTO
      </div>
    </div>
  );
}

// ── DateCard ──────────────────────────────────────────────────────────────────

interface DateCardProps {
  item: PlannedDate;
  variant?: 'default' | 'hero';
  onComplete?: (item: PlannedDate) => void;
  onCancel?: (item: PlannedDate) => void;
  onEdit?: (item: PlannedDate) => void;
}

export function DateCard({ item, variant = 'default', onComplete, onCancel, onEdit }: DateCardProps) {
  const [hovered, setHovered] = useState(false);
  const isPersonal = item.scope === 'user';
  const borderColor = isPersonal ? tokens.personal : tokens.couple;
  const isHero = variant === 'hero';
  const past = item.status === 'completed' || item.status === 'canceled';
  const title = item.title || item.wishlist_item?.title || '';
  const hasMap = item.latitude != null && item.longitude != null;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: tokens.surface,
        borderRadius: isHero ? 10 : 8,
        border: `1px solid ${tokens.ruleSoft}`,
        borderLeft: `3px solid ${borderColor}`,
        display: 'flex',
        flexDirection: 'column',
        gap: isHero ? 16 : 10,
        opacity: past ? 0.55 : 1,
        transition: 'box-shadow 150ms ease',
        boxShadow: hovered && !past ? '0 4px 14px rgba(0,0,0,0.18)' : 'none',
        // Prevent the card from growing wider than its grid/flex cell
        minWidth: 0,
        overflow: 'hidden',
      }}
    >
      {/* Text section — padded */}
      <div style={{ padding: isHero ? '24px 26px 0' : '18px 20px 0', display: 'flex', flexDirection: 'column', gap: isHero ? 16 : 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {item.scheduled_at && (
              <div style={{
                fontFamily: tokens.sans,
                fontSize: 12,
                fontWeight: 500,
                color: borderColor,
                letterSpacing: 0.5,
                textTransform: 'uppercase',
                marginBottom: isHero ? 8 : 4,
              }}>
                {fmtDatePill(item.scheduled_at)}
              </div>
            )}
            <div style={{
              fontFamily: tokens.serif,
              fontSize: isHero ? 32 : 22,
              fontWeight: 500,
              color: tokens.ink,
              lineHeight: 1.1,
              letterSpacing: -0.4,
            }}>
              {title}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
            <ScopeChip scope={item.scope} />
            <StatusChip status={item.status} />
          </div>
        </div>

        {(item.location || item.note) && (
          <div style={{
            fontFamily: tokens.sans,
            fontSize: 13,
            color: tokens.ink2,
            lineHeight: 1.5,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}>
            {item.location && (() => {
              const mapsUrl = hasMap
                ? `https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`
                : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location_address || item.location || '')}`;
              return (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 8,
                    textDecoration: 'none', color: 'inherit',
                  }}
                >
                  <Icon name="map" size={13} stroke={tokens.ink3} />
                  <div style={{ minWidth: 0 }}>
                    <span style={{
                      borderBottom: `1px dotted ${tokens.ink3}`,
                      cursor: 'pointer',
                    }}>
                      {item.location}
                    </span>
                    {item.location_address && item.location_address !== item.location && (
                      <div style={{ fontSize: 11, color: tokens.ink3, marginTop: 1 }}>
                        {item.location_address}
                      </div>
                    )}
                  </div>
                </a>
              );
            })()}
            {item.note && (
              <div style={{ color: tokens.ink2, paddingLeft: 21 }}>{item.note}</div>
            )}
          </div>
        )}

        {!past && (onComplete || onCancel || onEdit) && (
          <div style={{ display: 'flex', gap: 8, paddingBottom: hasMap ? 0 : (isHero ? 24 : 18) }}>
            {onComplete && (
              <Btn variant="quiet" size="sm" icon="check" onClick={() => onComplete(item)}>
                Mark done
              </Btn>
            )}
            {onEdit && (
              <Btn variant="ghost" size="sm" icon="edit" onClick={() => onEdit(item)}>
                Edit
              </Btn>
            )}
            {onCancel && (
              <Btn variant="ghost" size="sm" icon="x" onClick={() => onCancel(item)}>
                Cancel
              </Btn>
            )}
          </div>
        )}
      </div>

      {/* Map — only in grid cards, not the overview hero */}
      {hasMap && !isHero && (
        <div style={{
          marginLeft: 16,
          marginRight: 16,
          marginBottom: 16,
          borderRadius: 8,
          overflow: 'hidden',
          flexShrink: 0,
        }}>
          <StaticTileMap lat={item.latitude!} lng={item.longitude!} height={140} />
        </div>
      )}
    </div>
  );
}
