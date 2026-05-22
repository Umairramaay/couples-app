import { tokens } from '../../styles/tokens';

interface ScopeChipProps {
  scope: 'user' | 'couple';
  label?: string;
}

export function ScopeChip({ scope, label }: ScopeChipProps) {
  const isPersonal = scope === 'user';
  const fg = isPersonal ? tokens.personal : tokens.couple;
  const bg = isPersonal ? tokens.personalSoft : tokens.coupleSoft;
  const text = label ?? (isPersonal ? 'Personal' : 'Together');

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: bg,
        color: fg,
        padding: '2px 8px',
        fontFamily: tokens.sans,
        fontSize: 11,
        fontWeight: 500,
        letterSpacing: 0.3,
        textTransform: 'uppercase',
        borderRadius: 999,
        flexShrink: 0,
      }}
    >
      <span style={{ width: 5, height: 5, borderRadius: 999, background: fg, flexShrink: 0 }} />
      {text}
    </span>
  );
}
