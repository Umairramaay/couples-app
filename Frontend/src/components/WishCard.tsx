import { useState } from 'react';
import { tokens } from '../styles/tokens';
import { ScopeChip } from './ui/ScopeChip';
import { Btn } from './ui/Btn';
import type { WishlistItem } from '../types/auth';

interface WishCardProps {
  item: WishlistItem;
  compact?: boolean;
  onPlan?: (item: WishlistItem) => void;
  onPromote?: (item: WishlistItem) => void;
  onArchive?: (item: WishlistItem) => void;
}

export function WishCard({ item, compact = false, onPlan, onPromote, onArchive }: WishCardProps) {
  const [hovered, setHovered] = useState(false);
  const isPersonal = item.scope === 'user';
  const borderColor = isPersonal ? tokens.personal : tokens.couple;
  const muted = item.status === 'archived';

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: tokens.surface,
        borderRadius: 8,
        border: `1px solid ${tokens.ruleSoft}`,
        borderLeft: `3px solid ${borderColor}`,
        padding: compact ? '14px 16px' : '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        opacity: muted ? 0.55 : 1,
        transition: 'transform 150ms ease, box-shadow 150ms ease',
        transform: hovered && !muted ? 'translateY(-2px)' : 'none',
        boxShadow: hovered && !muted ? '0 4px 14px rgba(0,0,0,0.18)' : 'none',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontFamily: tokens.serif,
              fontSize: compact ? 19 : 22,
              fontWeight: 500,
              color: tokens.ink,
              lineHeight: 1.15,
              letterSpacing: -0.2,
            }}
          >
            {item.title}
          </div>
          {!compact && item.description && (
            <div
              style={{
                fontFamily: tokens.sans,
                fontSize: 13,
                color: tokens.ink2,
                lineHeight: 1.5,
                marginTop: 6,
              }}
            >
              {item.description}
            </div>
          )}
        </div>
        <div style={{ alignSelf: 'flex-start' }}>
          <ScopeChip scope={item.scope} />
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
{!muted && (
          <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
            {isPersonal && item.status !== 'archived' && onPromote && (
              <Btn variant="ghost" size="sm" icon="heart" onClick={() => onPromote(item)}>
                Share
              </Btn>
            )}
            {item.status !== 'archived' && onArchive && (
              <Btn variant="ghost" size="sm" onClick={() => onArchive(item)}>
                Archive
              </Btn>
            )}
            {item.status !== 'archived' && onPlan && (
              <Btn variant="primary" size="sm" scope={item.scope} icon="cal" onClick={() => onPlan(item)}>
                Plan a date
              </Btn>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
