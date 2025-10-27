
import React from 'react';
import Spinner from './Spinner';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  fullWidth?: boolean;
  variant?: 'primary' | 'danger' | 'secondary';
}

const Button: React.FC<ButtonProps> = ({
  children,
  loading = false,
  fullWidth = false,
  variant = 'primary',
  className = '',
  ...props
}) => {
  const baseClasses = 'flex justify-center items-center py-3 px-4 border rounded-lg shadow-sm text-base font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-150';
  const widthClass = fullWidth ? 'w-full' : '';
  const colorClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 border-transparent',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 border-transparent',
    secondary: 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:ring-gray-500 border-gray-300',
  };
  const disabledClasses = 'disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`${baseClasses} ${widthClass} ${colorClasses[variant]} ${disabledClasses} ${className}`}
    >
      {loading ? (
        <Spinner className="w-5 h-5" />
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
