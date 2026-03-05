import React, { useEffect } from 'react';
import { useToast } from '../context/ToastContext';

const Toast: React.FC<{
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  onClose: () => void;
}> = ({ id, message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  const baseStyles = 'px-6 py-3 rounded-lg font-semibold text-white backdrop-blur-sm border flex items-center gap-3 animate-slide-in';
  
  const typeStyles = {
    success: 'bg-green-500/90 border-green-400/50 text-white',
    error: 'bg-red-500/90 border-red-400/50 text-white',
    info: 'bg-blue-500/90 border-blue-400/50 text-white',
    warning: 'bg-yellow-500/90 border-yellow-400/50 text-white',
  };

  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
    warning: '⚠',
  };

  return (
    <div className={`${baseStyles} ${typeStyles[type]}`}>
      <span className="text-lg font-bold">{icons[type]}</span>
      <span>{message}</span>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-md">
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
