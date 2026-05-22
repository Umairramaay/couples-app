import { tokens } from '../../styles/tokens';

interface TabItem {
  v: string;
  label: string;
  count?: number;
}

interface SubTabsProps {
  value: string;
  onChange: (v: string) => void;
  items: TabItem[];
}

export function SubTabs({ value, onChange, items }: SubTabsProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 24,
        borderBottom: `1px solid ${tokens.ruleSoft}`,
      }}
    >
      {items.map((it) => {
        const on = value === it.v;
        return (
          <button
            key={it.v}
            onClick={() => onChange(it.v)}
            style={{
              padding: '12px 0',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              position: 'relative',
              fontFamily: tokens.sans,
              fontSize: 14,
              fontWeight: 500,
              letterSpacing: 0.2,
              color: on ? tokens.ink : tokens.ink3,
              transition: 'color 120ms ease',
            }}
          >
            {it.label}
            {it.count != null && (
              <span
                style={{
                  marginLeft: 6,
                  fontSize: 11,
                  color: on ? tokens.ink3 : tokens.ink4,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {it.count}
              </span>
            )}
            {on && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: -1,
                  height: 2,
                  background: tokens.ink,
                  borderRadius: 2,
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
