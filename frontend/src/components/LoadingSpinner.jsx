import React from 'react';

function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="spinner-wrapper">
      <div className="text-center">
        <div className="spinner-border text-primary mb-2" role="status">
          <span className="visually-hidden">{message}</span>
        </div>
        <div className="text-muted small">{message}</div>
      </div>
    </div>
  );
}

export default LoadingSpinner;
