import 'leaflet/dist/leaflet.css';
import '../lib/leafletSetup';

import { useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { tokens } from '../styles/tokens';
import { ScopeChip } from './ui/ScopeChip';
import { StatusChip } from './ui/StatusChip';
import { Btn } from './ui/Btn';
import { Icon } from './ui/Icon';
import type { PlannedDate } from '../types/auth';

function fmtDatePill(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).toUpperCase() + ' · ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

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
  const title = item.wishlist_item?.title ?? '';
  const hasMap = item.latitude !== null && item.longitude !== null
    && item.latitude !== undefined && item.longitude !== undefined;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: tokens.surface,
        borderRadius: isHero ? 10 : 8,
        border: `1px solid ${tokens.ruleSoft}`,
        borderLeft: `3px solid ${borderColor}`,
        padding: isHero ? '24px 26px' : '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: isHero ? 16 : 10,
        opacity: past ? 0.55 : 1,
        transition: 'transform 150ms ease, box-shadow 150ms ease',
        transform: hovered && !past ? 'translateY(-2px)' : 'none',
        boxShadow: hovered && !past ? '0 4px 14px rgba(0,0,0,0.18)' : 'none',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {item.scheduled_at && (
            <div
              style={{
                fontFamily: tokens.sans,
                fontSize: 12,
                fontWeight: 500,
                color: borderColor,
                letterSpacing: 0.5,
                textTransform: 'uppercase',
                marginBottom: isHero ? 8 : 4,
              }}
            >
              {fmtDatePill(item.scheduled_at)}
            </div>
          )}
          <div
            style={{
              fontFamily: tokens.serif,
              fontSize: isHero ? 32 : 22,
              fontWeight: 500,
              color: tokens.ink,
              lineHeight: 1.1,
              letterSpacing: -0.4,
            }}
          >
            {title}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <ScopeChip scope={item.scope} />
          <StatusChip status={item.status} />
        </div>
      </div>

      {(item.location || item.note) && (
        <div
          style={{
            fontFamily: tokens.sans,
            fontSize: 13,
            color: tokens.ink2,
            lineHeight: 1.5,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          {item.location && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <Icon name="map" size={13} stroke={tokens.ink3} />
              <div>
                <span>{item.location}</span>
                {item.location_address && item.location_address !== item.location && (
                  <div style={{ fontSize: 11, color: tokens.ink3, marginTop: 1 }}>
                    {item.location_address}
                  </div>
                )}
              </div>
            </div>
          )}
          {item.note && (
            <div style={{ color: tokens.ink2, paddingLeft: 21 }}>
              {item.note}
            </div>
          )}
        </div>
      )}

      {hasMap && (
        <div style={{
          height: isHero ? 180 : 140,
          borderRadius: 6,
          overflow: 'hidden',
          border: `1px solid ${tokens.ruleSoft}`,
          pointerEvents: 'none',
        }}>
          <MapContainer
            center={[item.latitude!, item.longitude!]}
            zoom={14}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
            dragging={false}
            scrollWheelZoom={false}
            doubleClickZoom={false}
            touchZoom={false}
            keyboard={false}
            attributionControl={false}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[item.latitude!, item.longitude!]} />
          </MapContainer>
        </div>
      )}

      {!past && (onComplete || onCancel || onEdit) && (
        <div style={{ display: 'flex', gap: 8, marginTop: isHero ? 4 : 0 }}>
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
  );
}
