import React from 'react';
import { Loader2, Plane } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'primary' | 'secondary' | 'white';
  text?: string;
  fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  variant = 'primary',
  text,
  fullScreen = false
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const colorClasses = {
    primary: 'text-teal-500',
    secondary: 'text-gray-500',
    white: 'text-white'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  const containerClass = fullScreen 
    ? 'fixed inset-0 bg-white bg-opacity-80 flex flex-col items-center justify-center z-50'
    : 'flex flex-col items-center justify-center p-4';

  return (
    <div className={containerClass}>
      <div className="relative">
        {/* Primary Spinner */}
        <Loader2 className={`${sizeClasses[size]} ${colorClasses[variant]} animate-spin`} />
        
        {/* Travel-themed overlay */}
        <Plane className={`absolute inset-0 ${sizeClasses[size]} text-blue-400 animate-pulse`} />
      </div>
      
      {text && (
        <p className={`mt-4 ${textSizeClasses[size]} ${colorClasses[variant]} font-medium animate-pulse`}>
          {text}
        </p>
      )}
      
      {/* Loading dots animation */}
      <div className="flex space-x-1 mt-2">
        <div className={`w-2 h-2 ${variant === 'white' ? 'bg-white' : 'bg-teal-500'} rounded-full animate-bounce`}></div>
        <div className={`w-2 h-2 ${variant === 'white' ? 'bg-white' : 'bg-teal-500'} rounded-full animate-bounce`} style={{animationDelay: '0.1s'}}></div>
        <div className={`w-2 h-2 ${variant === 'white' ? 'bg-white' : 'bg-teal-500'} rounded-full animate-bounce`} style={{animationDelay: '0.2s'}}></div>
      </div>
    </div>
  );
};

export default LoadingSpinner;

// Usage Examples:
export const LoadingButton: React.FC<{ loading: boolean; children: React.ReactNode; onClick?: () => void }> = ({ 
  loading, 
  children, 
  onClick 
}) => (
  <button
    onClick={onClick}
    disabled={loading}
    className="bg-teal-500 hover:bg-teal-600 disabled:bg-teal-300 text-white px-6 py-2 rounded-lg flex items-center space-x-2 transition-colors duration-200"
  >
    {loading && <LoadingSpinner size="sm" variant="white" />}
    <span>{children}</span>
  </button>
);

export const LoadingCard: React.FC = () => (
  <div className="bg-white p-6 rounded-lg shadow-md animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
    <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
    <div className="h-4 bg-gray-200 rounded w-5/6"></div>
  </div>
);
