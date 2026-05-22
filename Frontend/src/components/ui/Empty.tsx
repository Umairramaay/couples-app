import { tokens } from '../../styles/tokens';
import type { ReactNode } from 'react';

interface EmptyProps {
  title: string;
  sub?: string;
  action?: ReactNode;
}

export function Empty({ title, sub, action }: EmptyProps) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '40px 24px',
        border: `1px dashed ${tokens.rule}`,
        borderRadius: 10,
        background: tokens.paper,
      }}
    >
      <div
        style={{
          fontFamily: tokens.serif,
          fontSize: 22,
          color: tokens.ink,
          marginBottom: 6,
        }}
      >
        {title}
      </div>
      {sub && (
        <div
          style={{
            fontFamily: tokens.sans,
            fontSize: 13,
            color: tokens.ink3,
            marginBottom: 14,
            lineHeight: 1.5,
          }}
        >
          {sub}
        </div>
      )}
      {action}
    </div>
  );
}
