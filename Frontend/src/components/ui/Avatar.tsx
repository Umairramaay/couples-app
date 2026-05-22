import { tokens } from '../../styles/tokens';

interface AvatarProps {
  name: string;
  size?: number;
  scope?: 'user' | 'couple';
  ring?: boolean;
}

export function Avatar({ name, size = 28, scope = 'couple', ring = false }: AvatarProps) {
  const color = scope === 'user' ? tokens.personal : tokens.couple;
  const initial = name.charAt(0).toUpperCase();

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        background: tokens.surface,
        border: `1px solid ${color}`,
        color,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: tokens.serif,
        fontSize: size * 0.45,
        fontWeight: 500,
        fontStyle: 'italic',
        flexShrink: 0,
        boxShadow: ring ? `0 0 0 3px ${tokens.paper}, 0 0 0 4px ${color}33` : 'none',
      }}
    >
      {initial}
    </div>
  );
}
