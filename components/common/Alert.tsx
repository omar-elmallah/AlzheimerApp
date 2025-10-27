import React from 'react';

interface AlertProps {
  message: string;
  type: 'success' | 'error';
  onClose?: () => void;
}

const Alert: React.FC<AlertProps> = ({ message, type, onClose }) => {
  const baseClasses = 'p-4 rounded-lg flex items-center justify-between';
  const colorClasses = {
    success: 'bg-green-100 text-green-800 border-s-4 border-green-500',
    error: 'bg-red-100 text-red-800 border-s-4 border-red-500',
  };

  return (
    <div className={`${baseClasses} ${colorClasses[type]}`} role="alert">
      <span>{message}</span>
      {onClose && (
        <button onClick={onClose} className="ms-4 text-xl font-semibold" aria-label="Close">
          &times;
        </button>
      )}
    </div>
  );
};

export default Alert;