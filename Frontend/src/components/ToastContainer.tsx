import React, { useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import { tokens } from '../styles/tokens';

const TYPE_STYLE: Record<string, { bg: string; border: string; color: string }> = {
  success: { bg: tokens.personalSoft, border: tokens.personal + '55', color: tokens.personal },
  error:   { bg: tokens.coupleSoft,   border: tokens.couple   + '55', color: tokens.couple },
  info:    { bg: tokens.surface,      border: tokens.ruleSoft,         color: tokens.ink2 },
  warning: { bg: 'oklch(0.30 0.06 70)', border: 'oklch(0.60 0.09 70)55', color: 'oklch(0.74 0.10 70)' },
};

const Toast: React.FC<{
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  onClose: () => void;
}> = ({ id, message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [id, onClose]);

  const s = TYPE_STYLE[type] ?? TYPE_STYLE.info;

  return (
    <div
      className="animate-slide-in"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 16px',
        background: s.bg,
        border: `1px solid ${s.border}`,
        borderRadius: 8,
        fontFamily: tokens.sans,
        fontSize: 13,
        fontWeight: 500,
        color: s.color,
        boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
        minWidth: 200,
        maxWidth: 380,
      }}
    >
      <span style={{ flex: 1 }}>{message}</span>
      <button
        onClick={onClose}
        aria-label="Dismiss"
        style={{
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: s.color,
          opacity: 0.6,
          padding: 2,
          fontSize: 14,
        }}
      >
        ×
      </button>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 80,
        right: 16,
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
};
