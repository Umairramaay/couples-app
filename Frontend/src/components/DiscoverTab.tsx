import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { tokens, categoryColors } from '../styles/tokens';
import { Icon } from './ui/Icon';
import { Btn } from './ui/Btn';
import { Empty } from './ui/Empty';
import {
  useActivities,
  useActivityCategories,
  useActivityAreas,
  useActivityTags,
  useSaveActivityToWishlist,
  usePlanDateFromActivity,
} from '../hooks/useActivity';
import { useToast } from '../context/ToastContext';
import type { Activity, ActivityCategorySlug, ActivityListQuery, ActivityPriceBand, ActivityTimeOfDay } from '../types/activity';

type Scope = 'user' | 'couple';

interface DiscoverTabProps {
  scope: Scope;
  coupleId?: number;
  userId?: number;
}

// ─── Tile map (shared with DateCard) ─────────────────────────
const SUBS = ['a', 'b', 'c', 'd'] as const;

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
  return { x: 256 + (tileX - cx) * 256, y: 256 + (tileY - cy) * 256 };
}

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
    <div style={{ position: 'relative', width: '100%', height, overflow: 'hidden', background: '#1a1a2e', display: 'block' }}>
      <div style={{
        position: 'absolute',
        left: `calc(50% - ${pinX}px)`,
        top: `calc(50% - ${pinY}px)`,
        width: 768, height: 768,
        display: 'grid', gridTemplateColumns: '256px 256px 256px',
        pointerEvents: 'none',
      }}>
        {tiles.map(({ tx, ty, sub }) => (
          <img key={`${tx}-${ty}`}
            src={`https://${sub}.basemaps.cartocdn.com/dark_all/${zoom}/${tx}/${ty}.png`}
            alt="" loading="lazy"
            style={{ display: 'block', width: 256, height: 256, flexShrink: 0 }}
          />
        ))}
      </div>
      <div style={{
        position: 'absolute', left: '50%', top: '50%',
        transform: 'translate(-50%, -100%)', zIndex: 2, pointerEvents: 'none',
      }}>
        <svg width="22" height="32" viewBox="0 0 22 32" fill="none">
          <path d="M11 0C4.925 0 0 4.925 0 11c0 8.25 11 21 11 21S22 19.25 22 11C22 4.925 17.075 0 11 0z" fill={tokens.couple} />
          <circle cx="11" cy="11" r="4.5" fill="white" />
        </svg>
      </div>
      <div style={{
        position: 'absolute', bottom: 2, right: 4, zIndex: 2,
        fontSize: 9, color: '#ccc', background: 'rgba(0,0,0,0.45)',
        padding: '1px 4px', borderRadius: 2, pointerEvents: 'none', fontFamily: 'sans-serif',
      }}>© OSM · © CARTO</div>
    </div>
  );
}

function filterTags(tags: string[], activity_type: string, categoryLabel: string): string[] {
  const normalize = (s: string) => s.toLowerCase().replace(/s$/, '');
  const skip = [activity_type, categoryLabel].map(normalize);
  return tags.filter(t => !skip.includes(normalize(t)));
}

// ─── Category chip ────────────────────────────────────────────
function CategoryChip({ slug }: { slug: string }) {
  const color = categoryColors[slug as ActivityCategorySlug] ?? tokens.ink3;
  const label = slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' ');
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      fontFamily: tokens.sans, fontSize: 11, fontWeight: 500,
      color: tokens.ink2, letterSpacing: 0.3, textTransform: 'uppercase',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: 999, background: color, flexShrink: 0 }} />
      {label}
    </span>
  );
}

// ─── Filter chip ─────────────────────────────────────────────
function FilterChip({
  active, onClick, children, removable,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  removable?: boolean;
}) {
  return (
    <button onClick={onClick} style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '6px 11px',
      background: active ? tokens.ink : tokens.surface,
      color: active ? tokens.paper : tokens.ink2,
      border: `1px solid ${active ? tokens.ink : tokens.rule}`,
      borderRadius: 999,
      fontFamily: tokens.sans, fontSize: 12, fontWeight: 500,
      cursor: 'pointer', whiteSpace: 'nowrap',
      transition: 'all 120ms ease',
    }}>
      {children}
      {removable && active && <Icon name="x" size={11} stroke={tokens.paper} />}
    </button>
  );
}

// ─── Map preview (real tile map or faux SVG fallback) ─────────
function MapPreview({ activity, height = 180 }: { activity: Activity; height?: number }) {
  const lat = activity.latitude ? parseFloat(activity.latitude) : null;
  const lng = activity.longitude ? parseFloat(activity.longitude) : null;
  const hasCoords = lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng);

  return (
    <div style={{
      position: 'relative', height,
      background: tokens.paper,
      borderRadius: 8, overflow: 'hidden',
      border: `1px solid ${tokens.ruleSoft}`,
    }}>
      {hasCoords ? (
        <StaticTileMap lat={lat!} lng={lng!} height={height} />
      ) : (
        <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.45 }}>
          <defs>
            <pattern id="streets" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M0 30 L60 30 M30 0 L30 60" stroke={tokens.ink4} strokeWidth="0.6" />
              <path d="M0 0 L60 60" stroke={tokens.ink4} strokeWidth="0.3" opacity="0.4" />
            </pattern>
          </defs>
          <rect width="400" height="200" fill="url(#streets)" />
          <path d="M-10 130 Q 120 110 220 140 T 410 130" fill="none" stroke={tokens.ink3} strokeWidth="1.4" opacity="0.6" />
          <rect x="140" y="50" width="80" height="50" fill={tokens.ink4} opacity="0.18" />
          <rect x="240" y="60" width="60" height="40" fill={tokens.ink4} opacity="0.18" />
        </svg>
      )}

      {!hasCoords && (
        <div style={{ position: 'absolute', left: '50%', top: '46%', transform: 'translate(-50%, -100%)' }}>
          <svg width="32" height="44" viewBox="0 0 32 44" fill="none">
            <path d="M16 0c-8.8 0-16 7-16 15.7 0 11.7 16 28.3 16 28.3s16-16.6 16-28.3C32 7 24.8 0 16 0Z" fill={tokens.couple} />
            <circle cx="16" cy="15.5" r="5.5" fill={tokens.paper} />
          </svg>
        </div>
      )}

      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        padding: '10px 14px',
        background: `linear-gradient(180deg, transparent, ${hasCoords ? 'rgba(0,0,0,0.75)' : tokens.paper} 70%)`,
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
        gap: 12,
      }}>
        <div>
          <div style={{
            fontFamily: tokens.sans, fontSize: 10, letterSpacing: 1.4,
            textTransform: 'uppercase', color: hasCoords ? 'rgba(255,255,255,0.6)' : tokens.ink3,
          }}>Where</div>
          <div style={{
            fontFamily: tokens.serif, fontSize: 18, fontWeight: 500,
            color: hasCoords ? tokens.paper : tokens.ink, marginTop: 1,
          }}>{activity.location_name ?? activity.area}</div>
        </div>
        <a href={activity.gmaps_url} target="_blank" rel="noopener noreferrer" style={{
          fontFamily: tokens.sans, fontSize: 12, fontWeight: 500,
          color: hasCoords ? tokens.paper : tokens.ink, textDecoration: 'none',
          background: hasCoords ? 'rgba(255,255,255,0.15)' : tokens.surface,
          padding: '6px 12px', borderRadius: 999,
          border: `1px solid ${hasCoords ? 'rgba(255,255,255,0.3)' : tokens.rule}`,
          display: 'inline-flex', alignItems: 'center', gap: 5,
          flexShrink: 0,
        }}>
          Open in Maps
          <Icon name="arrRight" size={11} stroke={hasCoords ? tokens.paper : tokens.ink} />
        </a>
      </div>
    </div>
  );
}

// ─── Scope option card ────────────────────────────────────────
function ScopeOptionCard({
  scope, active, onClick, title, subtitle,
}: {
  scope: Scope; active: boolean; onClick: () => void; title: string; subtitle: string;
}) {
  const color = scope === 'user' ? tokens.personal : tokens.couple;
  return (
    <button onClick={onClick} style={{
      flex: 1, textAlign: 'left',
      background: active ? tokens.surfaceAlt : tokens.surface,
      border: `1px solid ${active ? color : tokens.ruleSoft}`,
      borderLeft: `3px solid ${color}`,
      borderRadius: 6, padding: '10px 12px', cursor: 'pointer',
      display: 'flex', flexDirection: 'column', gap: 2,
      transition: 'all 120ms ease',
    }}>
      <div style={{
        fontFamily: tokens.serif, fontSize: 16, fontWeight: 500,
        color: tokens.ink, display: 'flex', alignItems: 'center', gap: 8,
      }}>
        {title}
        {active && <Icon name="check" size={14} stroke={color} strokeWidth={2} />}
      </div>
      <div style={{ fontFamily: tokens.sans, fontSize: 11, color: tokens.ink3 }}>{subtitle}</div>
    </button>
  );
}

const inputFieldStyle: React.CSSProperties = {
  flex: 1,
  background: tokens.paper,
  border: `1px solid ${tokens.ruleSoft}`,
  borderRadius: 6,
  padding: '8px 12px',
  color: tokens.ink,
  fontFamily: tokens.sans,
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
  colorScheme: 'dark' as React.CSSProperties['colorScheme'],
};

// ─── Activity detail modal ────────────────────────────────────
function ActivityDetailModal({
  activity, onClose, onSave, onPlan, defaultScope,
}: {
  activity: Activity;
  onClose: () => void;
  onSave: (a: Activity, s: Scope) => void;
  onPlan: (a: Activity, s: Scope, scheduled_at?: string) => void;
  defaultScope: Scope;
}) {
  const [saveScope, setSaveScope] = useState<Scope>(defaultScope);
  const [opened, setOpened] = useState(false);
  const [planMode, setPlanMode] = useState(false);
  const [planDate, setPlanDate] = useState('');
  const [planTime, setPlanTime] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setOpened(true), 30);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      opacity: opened ? 1 : 0, transition: 'opacity 200ms ease',
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: tokens.surface, color: tokens.ink,
        width: 'min(580px, 100vw)',
        maxHeight: '92vh', overflow: 'auto',
        borderTopLeftRadius: 14, borderTopRightRadius: 14,
        boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
        transform: opened ? 'translateY(0)' : 'translateY(40px)',
        transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
        position: 'relative',
      }}>
        <button onClick={onClose} style={{
          position: 'absolute', top: 12, right: 12,
          background: tokens.paper, border: `1px solid ${tokens.rule}`, cursor: 'pointer',
          color: tokens.ink2, padding: 7, borderRadius: 999,
          display: 'inline-flex', zIndex: 2,
        }}>
          <Icon name="x" size={15} stroke={tokens.ink2} />
        </button>

        <div style={{ padding: '22px 20px 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <CategoryChip slug={activity.category.slug} />

          <h2 style={{
            margin: '-4px 0 0', paddingRight: 40,
            fontFamily: tokens.serif, fontSize: 26, fontWeight: 500,
            lineHeight: 1.1, color: tokens.ink, letterSpacing: -0.4,
          }}>{activity.title}</h2>

          <div style={{
            fontFamily: tokens.sans, fontSize: 13, color: tokens.ink3,
            display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center',
            marginTop: -6,
          }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: tokens.ink2 }}>
              <Icon name="pin" size={12} stroke={tokens.ink2} />
              {activity.location_name ?? activity.area}
            </span>
            <span style={{ color: tokens.ink4 }}>·</span>
            <span>{activity.activity_type}</span>
            <span style={{ color: tokens.ink4 }}>·</span>
            <span>{activity.price_band}</span>
            <span style={{ color: tokens.ink4 }}>·</span>
            <span>{activity.time_of_day}</span>
          </div>

          {activity.description_short && (
            <p style={{ margin: 0, fontFamily: tokens.sans, fontSize: 14, color: tokens.ink2, lineHeight: 1.65 }}>
              {activity.description_short}
            </p>
          )}

          {(() => {
              const filtered = filterTags(activity.tags, activity.activity_type, activity.category.label);
              return filtered.length > 0 ? (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {filtered.map(t => (
                    <span key={t} style={{
                      fontFamily: tokens.sans, fontSize: 11, fontWeight: 500,
                      color: tokens.ink2, background: tokens.surfaceAlt,
                      padding: '4px 9px', borderRadius: 4,
                      border: `1px solid ${tokens.ruleSoft}`,
                    }}>{t}</span>
                  ))}
                </div>
              ) : null;
            })()}

          <MapPreview activity={activity} height={160} />

          <div style={{ height: 1, background: tokens.ruleSoft }} />

          <div>
            <div style={{
              fontFamily: tokens.serif, fontSize: 16, fontStyle: 'italic',
              color: tokens.ink2, marginBottom: 10, fontWeight: 500,
            }}>Save this idea to…</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <ScopeOptionCard scope="user" active={saveScope === 'user'}
                onClick={() => setSaveScope('user')} title="Just me" subtitle="Personal · private" />
              <ScopeOptionCard scope="couple" active={saveScope === 'couple'}
                onClick={() => setSaveScope('couple')} title="Us" subtitle="Together · shared" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
            <Btn variant="outline" scope={saveScope} size="lg" icon="heart"
              onClick={() => onSave(activity, saveScope)}
              style={{ justifyContent: 'center' }}>
              {activity.saved_scope === saveScope ? 'Saved' : 'Save to wishlist'}
            </Btn>

            {!planMode ? (
              <Btn variant="primary" scope={saveScope} size="lg" icon="cal"
                onClick={() => setPlanMode(true)}
                style={{ justifyContent: 'center' }}>
                Plan a date here
              </Btn>
            ) : (
              <div style={{
                background: tokens.surfaceAlt, border: `1px solid ${tokens.ruleSoft}`,
                borderRadius: 8, padding: '14px 16px',
                display: 'flex', flexDirection: 'column', gap: 12,
              }}>
                <div style={{ fontFamily: tokens.serif, fontSize: 15, fontWeight: 500, color: tokens.ink2 }}>
                  When are you going?
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="date"
                    value={planDate}
                    onChange={e => setPlanDate(e.target.value)}
                    style={inputFieldStyle}
                  />
                  <input
                    type="time"
                    value={planTime}
                    onChange={e => setPlanTime(e.target.value)}
                    style={{ ...inputFieldStyle, flex: 'none', width: 110 }}
                  />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Btn variant="ghost" size="sm" onClick={() => setPlanMode(false)}>
                    Back
                  </Btn>
                  <Btn variant="primary" scope={saveScope} size="sm" icon="cal"
                    onClick={() => {
                      const scheduled_at = planDate
                        ? `${planDate}T${planTime || '00:00'}:00`
                        : undefined;
                      onPlan(activity, saveScope, scheduled_at);
                      onClose();
                    }}
                    style={{ flex: 1, justifyContent: 'center' }}>
                    Confirm date
                  </Btn>
                </div>
              </div>
            )}
          </div>

          <div style={{
            fontFamily: tokens.sans, fontSize: 11, color: tokens.ink4,
            textAlign: 'center', marginTop: -4,
          }}>
            {activity.source_type === 'partner' ? 'Verified partner' : 'Editorial pick'}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Filter strip ─────────────────────────────────────────────
const PRICE_OPTIONS: ActivityPriceBand[] = ['Free', '€', '€€', '€€€'];
const TIME_OPTIONS: ActivityTimeOfDay[] = ['Morning', 'Afternoon', 'Evening', 'Flexible'];

function FilterStrip({
  search, setSearch,
  category, setCategory,
  areas, toggleArea, setAreas,
  vibes, toggleVibe, setVibes,
  prices, togglePrice, setPrices,
  times, toggleTime, setTimes,
  categories, allAreas, allVibes,
  resultCount,
}: {
  search: string; setSearch: (v: string) => void;
  category: ActivityCategorySlug | null; setCategory: (v: ActivityCategorySlug | null) => void;
  areas: string[]; toggleArea: (a: string) => void; setAreas: (v: string[]) => void;
  vibes: string[]; toggleVibe: (v: string) => void; setVibes: (v: string[]) => void;
  prices: ActivityPriceBand[]; togglePrice: (p: ActivityPriceBand) => void; setPrices: (v: ActivityPriceBand[]) => void;
  times: ActivityTimeOfDay[]; toggleTime: (t: ActivityTimeOfDay) => void; setTimes: (v: ActivityTimeOfDay[]) => void;
  categories: { slug: string; label: string }[];
  allAreas: string[];
  allVibes: string[];
  resultCount: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const advancedCount = areas.length + vibes.length + prices.length + times.length;
  const totalActive = (category ? 1 : 0) + advancedCount;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 12px',
          background: tokens.surface, border: `1px solid ${tokens.rule}`, borderRadius: 6,
        }}>
          <Icon name="pin" size={15} stroke={tokens.ink3} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search ideas, areas, vibes…"
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              fontFamily: tokens.sans, fontSize: 14, color: tokens.ink,
            }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              display: 'inline-flex', padding: 0,
            }}>
              <Icon name="x" size={14} stroke={tokens.ink3} />
            </button>
          )}
        </div>
        <button onClick={() => setExpanded(v => !v)} style={{
          background: expanded ? tokens.ink : tokens.surface,
          color: expanded ? tokens.paper : tokens.ink2,
          border: `1px solid ${expanded ? tokens.ink : tokens.rule}`,
          borderRadius: 6, padding: '8px 14px', cursor: 'pointer',
          fontFamily: tokens.sans, fontSize: 13, fontWeight: 500,
          display: 'inline-flex', alignItems: 'center', gap: 7,
          whiteSpace: 'nowrap', transition: 'all 120ms ease',
        }}>
          Filters
          {advancedCount > 0 && (
            <span style={{
              background: expanded ? tokens.paper : tokens.couple,
              color: expanded ? tokens.ink : tokens.paper,
              borderRadius: 999, padding: '0 6px',
              fontSize: 10, fontWeight: 700, minWidth: 18, textAlign: 'center',
            }}>{advancedCount}</span>
          )}
          <Icon name={expanded ? 'chevDown' : 'chev'} size={11}
            stroke={expanded ? tokens.paper : tokens.ink3} strokeWidth={2} />
        </button>
      </div>

      {/* Category chips — clip overflow, no scroll */}
      <div style={{ display: 'flex', gap: 6, overflow: 'hidden', flexWrap: 'nowrap' }}>
        <FilterChip active={!category} onClick={() => setCategory(null)}>All</FilterChip>
        {categories.map(c => (
          <FilterChip key={c.slug} active={category === c.slug}
            onClick={() => setCategory(category === c.slug ? null : c.slug as ActivityCategorySlug)}>
            {c.label}
          </FilterChip>
        ))}
      </div>

      {expanded && (
        <div style={{
          background: tokens.surface, border: `1px solid ${tokens.ruleSoft}`,
          borderRadius: 8, padding: 14,
          display: 'flex', flexDirection: 'column', gap: 16,
        }}>
          {/* Price */}
          <div>
            <div style={groupLabelStyle}>Price</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {PRICE_OPTIONS.map(p => (
                <FilterChip key={p} active={prices.includes(p)}
                  onClick={() => togglePrice(p)} removable>{p}</FilterChip>
              ))}
            </div>
          </div>

          {/* Time of day */}
          <div>
            <div style={groupLabelStyle}>Time of day</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {TIME_OPTIONS.map(t => (
                <FilterChip key={t} active={times.includes(t)}
                  onClick={() => toggleTime(t)} removable>{t}</FilterChip>
              ))}
            </div>
          </div>

          {/* Area */}
          {allAreas.length > 0 && (
            <div>
              <div style={groupLabelStyle}>Area</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {allAreas.map(a => (
                  <FilterChip key={a} active={areas.includes(a)}
                    onClick={() => toggleArea(a)} removable>{a}</FilterChip>
                ))}
              </div>
            </div>
          )}

          {/* Vibe / tags */}
          {allVibes.length > 0 && (
            <div>
              <div style={groupLabelStyle}>Vibe</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {allVibes.map(v => (
                  <FilterChip key={v} active={vibes.includes(v)}
                    onClick={() => toggleVibe(v)} removable>{v}</FilterChip>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: tokens.sans, fontSize: 12, color: tokens.ink3 }}>
          {resultCount} {resultCount === 1 ? 'idea' : 'ideas'}
          {totalActive > 0 && ` · ${totalActive} filter${totalActive > 1 ? 's' : ''} active`}
        </div>
        {totalActive > 0 && (
          <button onClick={() => {
            setCategory(null); setAreas([]); setVibes([]);
            setPrices([]); setTimes([]);
          }} style={{
            background: 'transparent', border: 'none', cursor: 'pointer',
            fontFamily: tokens.sans, fontSize: 12, color: tokens.couple,
            textDecoration: 'underline', textUnderlineOffset: 2,
          }}>
            Clear all
          </button>
        )}
      </div>
    </div>
  );
}

const groupLabelStyle: React.CSSProperties = {
  fontFamily: tokens.serif, fontSize: 14, fontStyle: 'italic',
  color: tokens.ink2, marginBottom: 8, fontWeight: 500,
};

// ─── Activity card ────────────────────────────────────────────
function ActivityCard({
  activity, scope, onOpen, onSave, onPlan,
}: {
  activity: Activity;
  scope: Scope;
  onOpen: (a: Activity) => void;
  onSave: (a: Activity) => void;
  onPlan: (a: Activity) => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={() => onOpen(activity)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: tokens.surface,
        border: `1px solid ${hovered ? tokens.rule : tokens.ruleSoft}`,
        borderRadius: 8,
        padding: '16px 18px',
        display: 'flex', flexDirection: 'column', gap: 10,
        cursor: 'pointer',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow: hovered ? '0 8px 24px rgba(0,0,0,0.12)' : 'none',
        transition: 'transform 150ms ease, box-shadow 150ms ease, border-color 150ms ease',
        position: 'relative',
      }}
    >
      {activity.saved_scope && (
        <span style={{
          position: 'absolute', top: 14, right: 14,
          fontFamily: tokens.sans, fontSize: 10, fontWeight: 600,
          letterSpacing: 1, textTransform: 'uppercase',
          color: activity.saved_scope === 'user' ? tokens.personal : tokens.couple,
          display: 'inline-flex', alignItems: 'center', gap: 4,
        }}>
          <Icon name="check" size={11}
            stroke={activity.saved_scope === 'user' ? tokens.personal : tokens.couple}
            strokeWidth={2} />
          Saved
        </span>
      )}

      <div style={{
        fontFamily: tokens.serif,
        fontSize: 21, fontWeight: 500, lineHeight: 1.15,
        color: tokens.ink, letterSpacing: -0.3,
        paddingRight: activity.saved_scope ? 60 : 0,
      }}>{activity.title}</div>

      {activity.description_short && (
        <div style={{
          fontFamily: tokens.sans, fontSize: 13, color: tokens.ink2,
          lineHeight: 1.5,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        } as React.CSSProperties}>{activity.description_short}</div>
      )}

      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
        fontFamily: tokens.sans, fontSize: 12, color: tokens.ink3,
        marginTop: 2,
      }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Icon name="pin" size={12} stroke={tokens.ink3} />
          {activity.location_name ?? activity.area}
        </span>
        <span style={{ color: tokens.ink4 }}>·</span>
        <span>{activity.activity_type}</span>
        <span style={{ color: tokens.ink4 }}>·</span>
        <span>{activity.price_band}</span>
      </div>

      {(() => {
          const filtered = filterTags(activity.tags, activity.activity_type, activity.category.label).slice(0, 4);
          return filtered.length > 0 ? (
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {filtered.map(tag => (
                <span key={tag} style={{
                  fontFamily: tokens.sans, fontSize: 10, fontWeight: 500,
                  color: tokens.ink3, background: tokens.paper,
                  padding: '2px 7px', borderRadius: 3,
                  border: `1px solid ${tokens.ruleSoft}`,
                }}>{tag}</span>
              ))}
            </div>
          ) : null;
        })()}

      <div style={{
        display: 'flex', gap: 6, marginTop: 4,
        paddingTop: 10, borderTop: `1px solid ${tokens.ruleSoft}`,
      }} onClick={e => e.stopPropagation()}>
        <Btn variant="outline" size="sm" scope={scope} icon="heart"
          onClick={() => onSave(activity)} style={{ flex: 1, justifyContent: 'center' }}>
          Save
        </Btn>
        <Btn variant="primary" size="sm" scope={scope} icon="cal"
          onClick={() => onPlan(activity)} style={{ flex: 1, justifyContent: 'center' }}>
          Plan
        </Btn>
      </div>
    </div>
  );
}

// ─── Decide-for-us mode ───────────────────────────────────────
const HAND_SIZE = 3;

type EnergyAns = 'any' | 'low' | 'medium' | 'high';
type BudgetAns = 'any' | 'free' | 'cheap' | 'splurge';
type SettingAns = 'any' | 'indoor' | 'outdoor';
interface DecideAnswers { energy: EnergyAns; budget: BudgetAns; setting: SettingAns; }

const DECIDE_QUESTIONS = [
  { key: 'energy' as const, prompt: 'Energy', options: [
    { val: 'any' as const, label: 'Surprise us' },
    { val: 'low' as const, label: 'Chill' },
    { val: 'medium' as const, label: 'Balanced' },
    { val: 'high' as const, label: 'Active' },
  ] },
  { key: 'budget' as const, prompt: 'Budget', options: [
    { val: 'any' as const, label: 'Any' },
    { val: 'free' as const, label: 'Free' },
    { val: 'cheap' as const, label: '€–€€' },
    { val: 'splurge' as const, label: '€€€+' },
  ] },
  { key: 'setting' as const, prompt: 'Setting', options: [
    { val: 'any' as const, label: 'Either' },
    { val: 'indoor' as const, label: 'Indoors' },
    { val: 'outdoor' as const, label: 'Outdoors' },
  ] },
];

function budgetMatches(band: ActivityPriceBand, ans: BudgetAns): boolean {
  switch (ans) {
    case 'free':    return band === 'Free';
    case 'cheap':   return band === '€' || band === '€€';
    case 'splurge': return band === '€€€' || band === 'Luxury';
    default:        return true;
  }
}

function settingMatches(io: Activity['indoor_outdoor'], ans: SettingAns): boolean {
  if (ans === 'indoor')  return io === 'indoor' || io === 'mixed';
  if (ans === 'outdoor') return io === 'outdoor' || io === 'mixed';
  return true;
}

function activityMatches(a: Activity, ans: DecideAnswers): boolean {
  return (ans.energy === 'any' || a.energy_level === ans.energy)
    && budgetMatches(a.price_band, ans.budget)
    && settingMatches(a.indoor_outdoor, ans.setting);
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Pick HAND_SIZE items that feel like a real choice: prefer distinct
 * categories first, then contrasting energy/budget, then fill with whatever
 * remains. Input should already exclude recently-shown items.
 */
function pickDiverseHand(pool: Activity[]): Activity[] {
  const shuffled = shuffle(pool);
  const hand: Activity[] = [];
  const cats = new Set<string>();
  for (const a of shuffled) {
    if (hand.length >= HAND_SIZE) break;
    if (!cats.has(a.category.slug)) { hand.push(a); cats.add(a.category.slug); }
  }
  if (hand.length < HAND_SIZE) {
    const combos = new Set(hand.map(a => `${a.energy_level}|${a.price_band}`));
    for (const a of shuffled) {
      if (hand.length >= HAND_SIZE) break;
      if (hand.includes(a)) continue;
      const combo = `${a.energy_level}|${a.price_band}`;
      if (!combos.has(combo)) { hand.push(a); combos.add(combo); }
    }
    for (const a of shuffled) {
      if (hand.length >= HAND_SIZE) break;
      if (!hand.includes(a)) hand.push(a);
    }
  }
  return hand;
}

function DecideChip({ label, active, scope, onClick }: {
  label: string; active: boolean; scope: Scope; onClick: () => void;
}) {
  const accent = scope === 'couple' ? tokens.couple : tokens.personal;
  return (
    <button onClick={onClick} style={{
      fontFamily: tokens.sans, fontSize: 13, fontWeight: active ? 600 : 500,
      padding: '8px 14px', borderRadius: 999, cursor: 'pointer',
      border: `1px solid ${active ? accent : tokens.rule}`,
      background: active ? accent : tokens.surface,
      color: active ? '#fff' : tokens.ink2,
      transition: 'all 120ms ease',
    }}>{label}</button>
  );
}

function DecideMode({
  activities, loading, scope, onOpen, onSave, onPlan, onBrowseAll,
}: {
  activities: Activity[];
  loading: boolean;
  scope: Scope;
  onOpen: (a: Activity) => void;
  onSave: (a: Activity) => void;
  onPlan: (a: Activity) => void;
  onBrowseAll: () => void;
}) {
  const [answers, setAnswers] = useState<DecideAnswers>({ energy: 'any', budget: 'any', setting: 'any' });
  const [phase, setPhase] = useState<'asking' | 'result'>('asking');
  const [hand, setHand] = useState<Activity[]>([]);
  const seenRef = useRef<Set<string>>(new Set());

  const pool = useMemo(
    () => activities.filter(a => activityMatches(a, answers)),
    [activities, answers],
  );

  // Draw a fresh hand. Skips already-shown items until the filtered pool is
  // exhausted, then reshuffles the whole deck (avoiding an immediate repeat
  // of the hand currently on screen when the pool is large enough).
  const drawFrom = useCallback((p: Activity[], prevHand: Activity[]) => {
    if (p.length === 0) { setHand([]); return; }
    const need = Math.min(HAND_SIZE, p.length);
    let available = p.filter(a => !seenRef.current.has(a.id));
    if (available.length < need) {
      const prevIds = new Set(prevHand.map(a => a.id));
      const fresh = p.filter(a => !prevIds.has(a.id));
      available = fresh.length >= need ? fresh : p;
      seenRef.current = new Set();
    }
    const next = pickDiverseHand(available);
    next.forEach(a => seenRef.current.add(a.id));
    setHand(next);
  }, []);

  const showHand = useCallback(() => {
    seenRef.current = new Set();
    drawFrom(pool, []);
    setPhase('result');
  }, [drawFrom, pool]);

  const reroll = useCallback(() => drawFrom(pool, hand), [drawFrom, pool, hand]);

  if (phase === 'asking') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{
          background: tokens.surface, border: `1px solid ${tokens.ruleSoft}`,
          borderRadius: 12, padding: '26px 24px',
          display: 'flex', flexDirection: 'column', gap: 24,
        }}>
          <div>
            <h2 style={{
              margin: 0, fontFamily: tokens.serif, fontSize: 22, fontWeight: 500,
              color: tokens.ink, letterSpacing: -0.3,
            }}>Let us decide</h2>
            <p style={{
              margin: '6px 0 0', fontFamily: tokens.sans, fontSize: 13,
              color: tokens.ink3, lineHeight: 1.5,
            }}>Three quick taps and we’ll deal you three ideas — no endless scrolling.</p>
          </div>

          {DECIDE_QUESTIONS.map(q => (
            <div key={q.key} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{
                fontFamily: tokens.sans, fontSize: 11, fontWeight: 600,
                letterSpacing: 0.6, textTransform: 'uppercase', color: tokens.ink3,
              }}>{q.prompt}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {q.options.map(o => (
                  <DecideChip key={o.val} label={o.label} scope={scope}
                    active={answers[q.key] === o.val}
                    onClick={() => setAnswers(prev => ({ ...prev, [q.key]: o.val }) as DecideAnswers)} />
                ))}
              </div>
            </div>
          ))}

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', paddingTop: 4 }}>
            <Btn variant="primary" size="md" scope={scope} icon="sparkle"
              onClick={showHand} disabled={loading || pool.length === 0}>
              {loading ? 'Loading…' : 'Deal me three'}
            </Btn>
            <span style={{ fontFamily: tokens.sans, fontSize: 12, color: tokens.ink3 }}>
              {loading ? '' : pool.length === 0 ? 'Nothing matches — loosen a choice.' : `${pool.length} ideas match`}
            </span>
          </div>
        </div>

        <button onClick={onBrowseAll} style={{
          alignSelf: 'center', background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: tokens.sans, fontSize: 12.5, color: tokens.ink3,
          textDecoration: 'underline', textUnderlineOffset: 3,
        }}>or browse all {activities.length} ideas</button>
      </div>
    );
  }

  const answerSummary = [
    answers.energy !== 'any' && DECIDE_QUESTIONS[0].options.find(o => o.val === answers.energy)?.label,
    answers.budget !== 'any' && DECIDE_QUESTIONS[1].options.find(o => o.val === answers.budget)?.label,
    answers.setting !== 'any' && DECIDE_QUESTIONS[2].options.find(o => o.val === answers.setting)?.label,
  ].filter(Boolean).join(' · ') || 'Anything goes';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontFamily: tokens.serif, fontSize: 20, fontWeight: 500, color: tokens.ink }}>
            Your three
          </h2>
          <p style={{ margin: '4px 0 0', fontFamily: tokens.sans, fontSize: 12.5, color: tokens.ink3 }}>
            {answerSummary} · pick one together
          </p>
        </div>
        <button onClick={() => setPhase('asking')} style={{
          background: 'none', border: `1px solid ${tokens.rule}`, borderRadius: 999,
          cursor: 'pointer', padding: '7px 14px',
          fontFamily: tokens.sans, fontSize: 12.5, color: tokens.ink2,
        }}>Change answers</button>
      </div>

      {hand.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
          {hand.map(a => (
            <ActivityCard key={a.id} activity={a} scope={scope}
              onOpen={onOpen} onSave={onSave} onPlan={onPlan} />
          ))}
        </div>
      ) : (
        <Empty title="Nothing matches those answers." sub="Loosen one and try again." />
      )}

      {pool.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 2 }}>
          <Btn variant="primary" size="md" scope={scope} icon="refresh" onClick={reroll}>
            Reroll
          </Btn>
        </div>
      )}
      {pool.length > 0 && pool.length <= HAND_SIZE && (
        <p style={{ textAlign: 'center', margin: 0, fontFamily: tokens.sans, fontSize: 11.5, color: tokens.ink4 }}>
          Only {pool.length} match these answers — reroll just reshuffles them.
        </p>
      )}
    </div>
  );
}

// ─── Main DiscoverTab ─────────────────────────────────────────
export default function DiscoverTab({ scope, coupleId, userId }: DiscoverTabProps) {
  const { addToast } = useToast();
  const [mode, setMode] = useState<'decide' | 'browse'>('decide');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ActivityCategorySlug | null>(null);
  const [areas, setAreas] = useState<string[]>([]);
  const [vibes, setVibes] = useState<string[]>([]);
  const [prices, setPrices] = useState<ActivityPriceBand[]>([]);
  const [times, setTimes] = useState<ActivityTimeOfDay[]>([]);
  const [openActivity, setOpenActivity] = useState<Activity | null>(null);
  const [offset, setOffset] = useState(0);

  const PAGE = 24;

  const query: ActivityListQuery = {
    ...(search && { q: search }),
    ...(category && { category }),
    ...(areas.length && { areas }),
    ...(vibes.length && { tags: vibes }),
    ...(prices.length && { price: prices }),
    ...(times.length && { time: times }),
    limit: PAGE,
    offset,
  };

  const { data, isFetching } = useActivities(query);
  // Full pool for "decide for us" mode (hand selection happens client-side).
  const { data: allData, isFetching: allFetching } = useActivities({ limit: 200 });
  const { data: categoriesData } = useActivityCategories();
  const { data: areasData } = useActivityAreas();
  const { data: tagsData } = useActivityTags();
  const { mutate: saveToWishlist } = useSaveActivityToWishlist();
  const { mutate: planDate } = usePlanDateFromActivity();

  const toggleArea = useCallback((a: string) => {
    setAreas(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);
    setOffset(0);
  }, []);
  const toggleVibe = useCallback((v: string) => {
    setVibes(prev => prev.includes(v) ? prev.filter(x => x !== v) : [...prev, v]);
    setOffset(0);
  }, []);
  const togglePrice = useCallback((p: ActivityPriceBand) => {
    setPrices(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
    setOffset(0);
  }, []);
  const toggleTime = useCallback((t: ActivityTimeOfDay) => {
    setTimes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);
    setOffset(0);
  }, []);

  const handleSave = (activity: Activity, saveScope: Scope) => {
    saveToWishlist(
      { activityId: activity.id, scope: saveScope, ...(saveScope === 'couple' && coupleId ? { couple: coupleId } : {}) },
      {
        onSuccess: () => addToast('Saved to wishlist.', 'success'),
        onError: () => addToast('Failed to save.', 'error'),
      }
    );
  };

  const handlePlan = (activity: Activity, planScope: Scope, scheduled_at?: string) => {
    planDate(
      {
        activityId: activity.id,
        scope: planScope,
        location: activity.location_name ?? activity.area,
        ...(scheduled_at && { scheduled_at }),
        ...(planScope === 'couple' && coupleId ? { couple: coupleId } : {}),
        ...(planScope === 'user' && userId ? { user: userId } : {}),
      },
      {
        onSuccess: () => addToast('Date planned!', 'success'),
        onError: () => addToast('Failed to plan date.', 'error'),
      }
    );
  };

  const activities = data?.results ?? [];
  const allActivities = allData?.results ?? [];
  const total = data?.count ?? 0;
  const hasMore = total > offset + PAGE;

  const categories = categoriesData ?? [];
  const allAreas = areasData ?? [];
  const allVibes = (tagsData ?? []).map(t => t.label);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{
          margin: 0,
          fontFamily: tokens.serif,
          fontSize: 32, fontWeight: 500,
          color: tokens.ink, letterSpacing: -0.4, lineHeight: 1.05,
        }}>
          Ideas in <span style={{ fontStyle: 'italic' }}>Lisbon</span>
        </h1>
        <p style={{
          margin: '6px 0 0',
          fontFamily: tokens.sans, fontSize: 13, color: tokens.ink3, lineHeight: 1.5,
        }}>
          {mode === 'decide'
            ? 'Skip the scroll — answer three questions and we’ll deal you a hand to pick from.'
            : 'Hand-picked things to do, eat, and see. More cities coming.'}
        </p>
      </div>

      <div style={{
        display: 'inline-flex', alignSelf: 'flex-start',
        background: tokens.paper, border: `1px solid ${tokens.ruleSoft}`,
        borderRadius: 999, padding: 3, gap: 2,
      }}>
        {([['decide', 'Decide for us'], ['browse', 'Browse all']] as const).map(([m, label]) => {
          const active = mode === m;
          return (
            <button key={m} onClick={() => setMode(m)} style={{
              fontFamily: tokens.sans, fontSize: 12.5, fontWeight: active ? 600 : 500,
              padding: '7px 16px', borderRadius: 999, cursor: 'pointer', border: 'none',
              background: active ? tokens.surface : 'transparent',
              color: active ? tokens.ink : tokens.ink3,
              boxShadow: active ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 120ms ease',
            }}>{label}</button>
          );
        })}
      </div>

      {mode === 'decide' ? (
        <DecideMode
          activities={allActivities}
          loading={allFetching && allActivities.length === 0}
          scope={scope}
          onOpen={setOpenActivity}
          onSave={a => handleSave(a, scope)}
          onPlan={a => setOpenActivity(a)}
          onBrowseAll={() => setMode('browse')}
        />
      ) : (
        <>
          <FilterStrip
            search={search} setSearch={v => { setSearch(v); setOffset(0); }}
            category={category} setCategory={v => { setCategory(v); setOffset(0); }}
            areas={areas} toggleArea={toggleArea} setAreas={v => { setAreas(v); setOffset(0); }}
            vibes={vibes} toggleVibe={toggleVibe} setVibes={v => { setVibes(v); setOffset(0); }}
            prices={prices} togglePrice={togglePrice} setPrices={v => { setPrices(v); setOffset(0); }}
            times={times} toggleTime={toggleTime} setTimes={v => { setTimes(v); setOffset(0); }}
            categories={categories}
            allAreas={allAreas}
            allVibes={allVibes}
            resultCount={total}
          />

          {activities.length > 0 ? (
            <>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: 12,
                opacity: isFetching ? 0.6 : 1,
                transition: 'opacity 150ms ease',
              }}>
                {activities.map(act => (
                  <ActivityCard
                    key={act.id}
                    activity={act}
                    scope={scope}
                    onOpen={setOpenActivity}
                    onSave={a => handleSave(a, scope)}
                    onPlan={a => setOpenActivity(a)}
                  />
                ))}
              </div>

              {hasMore && (
                <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 8 }}>
                  <Btn variant="quiet" size="md"
                    onClick={() => setOffset(o => o + PAGE)}
                    disabled={isFetching}>
                    {isFetching ? 'Loading…' : `Load more (${total - offset - PAGE} remaining)`}
                  </Btn>
                </div>
              )}
            </>
          ) : !isFetching ? (
            <Empty
              title="No ideas match those filters."
              sub="Try removing a few filters, or clear them all."
              action={
                <Btn variant="quiet" size="sm" onClick={() => {
                  setSearch(''); setCategory(null); setAreas([]);
                  setVibes([]); setPrices([]); setTimes([]);
                }}>
                  Clear filters
                </Btn>
              }
            />
          ) : (
            <div style={{ fontFamily: tokens.sans, fontSize: 13, color: tokens.ink3, padding: '24px 0' }}>
              Loading…
            </div>
          )}
        </>
      )}

      {openActivity && (
        <ActivityDetailModal
          activity={openActivity}
          onClose={() => setOpenActivity(null)}
          onSave={(a, s) => { handleSave(a, s); }}
          onPlan={(a, s, scheduled_at) => { handlePlan(a, s, scheduled_at); setOpenActivity(null); }}
          defaultScope={scope}
        />
      )}
    </div>
  );
}
