import { tokens } from '../../styles/tokens';

interface ScopeToggleProps {
  value: 'user' | 'couple';
  onChange: (v: 'user' | 'couple') => void;
  compact?: boolean;
  disabled?: boolean;
}

export function ScopeToggle({ value, onChange, compact = false, disabled = false }: ScopeToggleProps) {
  const opts = [
    { v: 'couple' as const, label: 'Together', color: tokens.couple },
    { v: 'user'   as const, label: 'Personal', color: tokens.personal },
  ];

  return (
    <div
      style={{
        display: 'inline-flex',
        padding: 3,
        background: tokens.paper2,
        borderRadius: 999,
        border: `1px solid ${tokens.ruleSoft}`,
        fontFamily: tokens.sans,
        opacity: disabled ? 0.5 : 1,
        pointerEvents: disabled ? 'none' : 'auto',
      }}
    >
      {opts.map((o) => {
        const on = value === o.v;
        return (
          <button
            key={o.v}
            onClick={() => onChange(o.v)}
            style={{
              padding: compact ? '5px 12px' : '7px 16px',
              fontSize: compact ? 12 : 13,
              fontWeight: 500,
              letterSpacing: 0.2,
              background: on ? tokens.surface : 'transparent',
              color: on ? o.color : tokens.ink2,
              border: 'none',
              borderRadius: 999,
              cursor: 'pointer',
              boxShadow: on ? `inset 0 0 0 1px ${o.color}33, 0 1px 2px rgba(0,0,0,0.06)` : 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 150ms ease',
              fontFamily: tokens.sans,
            }}
          >
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: 999,
                background: o.color,
                opacity: on ? 1 : 0.4,
                flexShrink: 0,
              }}
            />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
