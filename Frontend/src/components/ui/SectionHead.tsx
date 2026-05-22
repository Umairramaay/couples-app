import { tokens } from '../../styles/tokens';
import type { ReactNode } from 'react';

interface SectionHeadProps {
  title: string;
  action?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  as?: 'h1' | 'h2' | 'h3';
}

export function SectionHead({ title, action, size = 'md', as: Tag = 'h2' }: SectionHeadProps) {
  const fontSize = size === 'lg' ? 32 : size === 'sm' ? 20 : 26;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 16,
        marginBottom: 14,
      }}
    >
      <Tag
        style={{
          margin: 0,
          fontFamily: tokens.serif,
          fontSize,
          fontWeight: 500,
          lineHeight: 1.05,
          color: tokens.ink,
          letterSpacing: -0.3,
        }}
      >
        {title}
      </Tag>
      {action}
    </div>
  );
}
