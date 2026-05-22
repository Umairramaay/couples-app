import { tokens } from '../../styles/tokens';
import { Icon } from './Icon';
import type { ReactNode } from 'react';

type BtnVariant = 'primary' | 'outline' | 'quiet' | 'ghost' | 'soft' | 'danger';
type BtnSize = 'sm' | 'md' | 'lg';

interface BtnProps {
  children?: ReactNode;
  variant?: BtnVariant;
  scope?: 'user' | 'couple';
  size?: BtnSize;
  icon?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  style?: React.CSSProperties;
  className?: string;
}

export function Btn({
  children,
  variant = 'ghost',
  scope,
  size = 'md',
  icon,
  onClick,
  disabled,
  type = 'button',
  style = {},
  className,
}: BtnProps) {
  const color = scope === 'user'
    ? tokens.personal
    : scope === 'couple'
    ? tokens.couple
    : tokens.ink;

  const variantStyle: React.CSSProperties = {
    primary: { background: color, color: tokens.surface, border: `1px solid ${color}` },
    quiet:   { background: tokens.surface, color: tokens.ink, border: `1px solid ${tokens.rule}` },
    outline: { background: 'transparent', color, border: `1.5px solid ${color}` },
    ghost:   { background: 'transparent', color: tokens.ink2, border: '1px solid transparent' },
    soft:    { background: tokens.surfaceAlt, color: tokens.ink, border: `1px solid ${tokens.rule}` },
    danger:  { background: 'transparent', color: tokens.couple, border: `1px solid ${tokens.couple}55` },
  }[variant];

  const padding = size === 'sm' ? '6px 10px' : size === 'lg' ? '12px 18px' : '8px 14px';
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 15 : 14;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding,
        fontSize,
        fontFamily: tokens.sans,
        fontWeight: 500,
        letterSpacing: 0.1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        borderRadius: 6,
        transition: 'all 120ms ease',
        opacity: disabled ? 0.5 : 1,
        ...variantStyle,
        ...style,
      }}
    >
      {icon && <Icon name={icon as any} size={14} />}
      {children}
    </button>
  );
}
