import React from 'react';
import { AlertTriangle, Check, Loader2 } from 'lucide-react';
import './availabilityToast.css';

const AvailabilityToast = ({ toast }) => {
  if (!toast) return null;
  const isSaving = toast.variant === 'saving';
  const isError = toast.variant === 'error';

  return (
    <div
      className={`av-toast ${isSaving ? 'is-saving' : ''} ${isError ? 'is-error' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="av-toast-icon">
        {isSaving ? (
          <Loader2 size={16} strokeWidth={2.2} className="av-toast-spin" />
        ) : isError ? (
          <AlertTriangle size={16} strokeWidth={2.2} />
        ) : (
          <Check size={16} strokeWidth={2.4} />
        )}
      </span>
      <span className="av-toast-text">{toast.message}</span>
    </div>
  );
};

export default AvailabilityToast;