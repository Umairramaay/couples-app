/**
 * Shared Styled Components
 * Reusable UI components with consistent Tailwind styling
 */

import React from 'react';
import { tailwindUtils, combineClasses } from '../styles/tailwind-utils';

// ==================== Card Components ====================

interface GlassmorphicCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const GlassmorphicCard: React.FC<GlassmorphicCardProps> = ({
  children,
  className = '',
  hover = true,
  ...props
}) => (
  <div
    className={combineClasses(
      tailwindUtils.card.base,
      hover ? tailwindUtils.card.hover : undefined,
      className
    )}
    {...props}
  >
    {children}
  </div>
);

interface LargeCardProps {
  children: React.ReactNode;
  className?: string;
}

export const LargeCard: React.FC<LargeCardProps> = ({ children, className = '' }) => (
  <div className={combineClasses(tailwindUtils.card.large, className)}>
    {children}
  </div>
);

// ==================== Button Components ====================

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'lg' | 'md' | 'sm';
  isLoading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  children,
  disabled,
  className = '',
  ...props
}) => {
  const variants = {
    primary: tailwindUtils.button.primary,
    secondary: tailwindUtils.button.secondary,
    outline: tailwindUtils.button.outline,
    danger: tailwindUtils.button.danger,
  };

  const sizeClasses = {
    lg: 'w-full',
    md: 'w-full',
    sm: tailwindUtils.button.small,
  };

  return (
    <button
      className={combineClasses(
        variants[variant],
        sizeClasses[size],
        disabled ? 'opacity-50 cursor-not-allowed' : undefined,
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center justify-center gap-2">
          <div className={tailwindUtils.loading} />
          Loading...
        </span>
      ) : (
        children
      )}
    </button>
  );
};

// ==================== Input Components ====================

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  size?: 'lg' | 'sm';
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  size = 'lg',
  className = '',
  ...props
}) => {
  const inputSize = size === 'lg' ? tailwindUtils.input.base : tailwindUtils.input.small;

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-semibold text-purple-300 tracking-wide">
          {label}
        </label>
      )}
      <input className={combineClasses(inputSize, error && 'border-red-500', className)} {...props} />
      {error && <p className="text-xs text-red-400 font-medium">{error}</p>}
    </div>
  );
};

// ==================== Badge Components ====================

interface BadgeProps {
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  children,
  className = '',
}) => (
  <span className={combineClasses(tailwindUtils.badge[variant], className)}>
    {children}
  </span>
);

// ==================== Empty State ====================

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className={tailwindUtils.emptyState.container}>
    <div className={tailwindUtils.emptyState.icon}>{icon}</div>
    <h3 className={tailwindUtils.emptyState.title}>{title}</h3>
    <p className={tailwindUtils.emptyState.description}>{description}</p>
    {action && <div>{action}</div>}
  </div>
);

// ==================== Divider ====================

export const Divider: React.FC = () => <div className={tailwindUtils.divider} />;

// ==================== Loading Spinner ====================

export const LoadingSpinner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={combineClasses(tailwindUtils.loading, className)} />
);

// ==================== Gradient Text ====================

interface GradientTextProps {
  variant?: 'primary' | 'secondary';
  children: React.ReactNode;
  className?: string;
}

export const GradientText: React.FC<GradientTextProps> = ({
  variant = 'primary',
  children,
  className = '',
}) => (
  <span className={combineClasses(tailwindUtils.gradientText[variant], className)}>
    {children}
  </span>
);

// ==================== Status Indicator ====================

interface StatusIndicatorProps {
  status: 'active' | 'pending' | 'inactive' | 'error';
  label?: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, label }) => {
  const statusColors = {
    active: 'bg-green-500/30 border-green-500/50 text-green-300',
    pending: 'bg-yellow-500/30 border-yellow-500/50 text-yellow-300',
    inactive: 'bg-slate-500/30 border-slate-500/50 text-slate-300',
    error: 'bg-red-500/30 border-red-500/50 text-red-300',
  };

  return (
    <span
      className={combineClasses(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold backdrop-blur-sm',
        statusColors[status]
      )}
    >
      <span className={combineClasses('w-2 h-2 rounded-full', statusColors[status]?.split(' ')[0])} />
      {label || status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

// ==================== Modal Components ====================

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer }) => {
  if (!isOpen) return null;

  return (
    <div className={tailwindUtils.modal.overlay} onClick={onClose}>
      <div
        className={tailwindUtils.modal.container}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl leading-none"
          >
            ×
          </button>
        </div>
        <div className="space-y-4">{children}</div>
        {footer && <div className="mt-6 space-y-2">{footer}</div>}
      </div>
    </div>
  );
};

// ==================== Section Header ====================

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, action }) => (
  <div className={tailwindUtils.section.header}>
    <div className={combineClasses(tailwindUtils.section.headerContent, 'flex items-center justify-between')}>
      <div>
        <h1 className={combineClasses('text-4xl font-bold text-white', tailwindUtils.gradientText.primary)}>
          {title}
        </h1>
        {subtitle && <p className="text-gray-300 mt-2">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  </div>
);
