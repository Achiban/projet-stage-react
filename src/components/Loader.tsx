import React from 'react';
import '../styles/loader.css';

interface LoaderProps {
  fullScreen?: boolean;
  message?: string;
}

export const Loader: React.FC<LoaderProps> = ({ fullScreen = false, message = 'Chargement...' }) => {
  const loaderClass = fullScreen ? 'loader-fullscreen' : '';

  return (
    <div className={`loader-container ${loaderClass}`}>
      <div className="loader-spinner"></div>
      <p className="loader-message">{message}</p>
    </div>
  );
};
