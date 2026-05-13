import React from 'react';
import type { ReactNode } from 'react';
import '../styles/alert.css';

interface AlertProps {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  onClose?: () => void;
  children?: ReactNode;
}

export const Alert: React.FC<AlertProps> = ({ type, message, onClose, children }) => {
  return (
    <div className={`alert alert-${type}`}>
      <div className="alert-content">
        {message}
        {children}
      </div>
      {onClose && (
        <button className="alert-close" onClick={onClose}>
          ×
        </button>
      )}
    </div>
  );
};
