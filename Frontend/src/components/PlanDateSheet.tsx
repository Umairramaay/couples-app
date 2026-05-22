import { useState, useEffect } from 'react';
import { tokens } from '../styles/tokens';
import { Btn } from './ui/Btn';
import { Icon } from './ui/Icon';
import { LocationPicker } from './LocationPicker';
import type { LocationValue } from './LocationPicker';
import type { WishlistItem, CreatePlannedDateRequest } from '../types/auth';

interface PlanDateSheetProps {
  wishlistItem?: WishlistItem;
  wishlistItems?: WishlistItem[];
  scope: 'user' | 'couple';
  coupleId?: number;
  onClose: () => void;
  onSubmit: (data: CreatePlannedDateRequest) => void;
  isSubmitting?: boolean;
}

const EMPTY_LOCATION: LocationValue = {
  location: '',
  location_address: '',
  latitude: null,
  longitude: null,
};

export function PlanDateSheet({
  wishlistItem,
  wishlistItems = [],
  scope,
  coupleId,
  onClose,
  onSubmit,
  isSubmitting = false,
}: PlanDateSheetProps) {
  const [opened, setOpened] = useState(false);
  const [selectedWishId, setSelectedWishId] = useState<number | null>(wishlistItem?.id ?? null);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [locationValue, setLocationValue] = useState<LocationValue>(EMPTY_LOCATION);
  const [note, setNote] = useState('');

  const selectableItems = wishlistItems.filter((w) => w.status === 'active' || w.status === 'planned');

  useEffect(() => {
    const t = setTimeout(() => setOpened(true), 30);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = () => {
    const scheduled_at = scheduledDate
      ? `${scheduledDate}T${scheduledTime || '00:00'}:00`
      : undefined;
    const data: CreatePlannedDateRequest = {
      scope,
      wishlist_item_id: selectedWishId ?? null,
      scheduled_at,
      note: note || undefined,
      status: 'planned',
    };
    if (locationValue.location) data.location = locationValue.location;
    if (locationValue.location_address) data.location_address = locationValue.location_address;
    if (locationValue.latitude !== null) data.latitude = locationValue.latitude;
    if (locationValue.longitude !== null) data.longitude = locationValue.longitude;
    if (scope === 'couple' && coupleId) data.couple = coupleId;
    onSubmit(data);
  };

  const borderColor = scope === 'user' ? tokens.personal : tokens.couple;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '24px 24px 40px',
        overflowY: 'auto',
        zIndex: 9000,
        opacity: opened ? 1 : 0,
        transition: 'opacity 200ms ease',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        style={{
          background: tokens.surface,
          border: `1px solid ${tokens.ruleSoft}`,
          borderTop: `3px solid ${borderColor}`,
          borderRadius: '8px',
          width: 'min(580px, 96vw)',
          padding: '24px 28px',
          position: 'relative',
          boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
          marginTop: 'auto',
          marginBottom: 'auto',
          transform: opened ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.94)',
          transition: 'transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: tokens.ink3,
            padding: 4,
          }}
        >
          <Icon name="x" size={16} />
        </button>

        <div
          style={{
            fontFamily: tokens.serif,
            fontSize: 22,
            fontWeight: 500,
            color: tokens.ink,
            marginBottom: 4,
          }}
        >
          Plan a date
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 12 }}>
          {selectableItems.length > 0 && (
            <Field label="Based on wishlist idea">
              <select
                value={selectedWishId ?? ''}
                onChange={(e) => setSelectedWishId(e.target.value ? Number(e.target.value) : null)}
                style={{ ...inputStyle(tokens), cursor: 'pointer', colorScheme: 'dark' }}
              >
                <option value="">— none / standalone date —</option>
                {selectableItems.map((w) => (
                  <option key={w.id} value={w.id}>{w.title}</option>
                ))}
              </select>
            </Field>
          )}

          <Field label="When">
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                style={{ ...inputStyle(tokens), flex: 1, colorScheme: 'dark' }}
              />
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                style={{ ...inputStyle(tokens), width: 110, colorScheme: 'dark' }}
              />
            </div>
          </Field>

          <Field label="Where">
            <LocationPicker value={locationValue} onChange={setLocationValue} />
          </Field>

          <Field label="Note">
            <textarea
              placeholder="anything to remember (optional)"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{ ...inputStyle(tokens), resize: 'none', lineHeight: 1.5 }}
            />
          </Field>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
          <Btn variant="ghost" size="sm" onClick={onClose}>Cancel</Btn>
          <Btn
            variant="primary"
            scope={scope}
            size="sm"
            icon="cal"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving…' : 'Plan it'}
          </Btn>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontFamily: tokens.sans, fontSize: 11, fontWeight: 500, color: tokens.ink3, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function inputStyle(t: typeof tokens): React.CSSProperties {
  return {
    width: '100%',
    background: t.paper,
    border: `1px solid ${t.ruleSoft}`,
    borderRadius: 6,
    padding: '8px 12px',
    color: t.ink,
    fontFamily: t.sans,
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box',
  };
}
