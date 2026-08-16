import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={`${sizes[size]} border-2 border-white/20 border-t-primary-500 rounded-full animate-spin ${className}`} />
  );
};

export const LoadingDots: React.FC = () => (
  <div className="loading-dots flex items-center gap-1">
    <span /><span /><span />
  </div>
);

export const PageLoader: React.FC = () => (
  <div className="fixed inset-0 bg-surface-900 flex items-center justify-center z-50">
    <div className="text-center">
      <div className="relative w-16 h-16 mx-auto mb-4">
        <div className="absolute inset-0 border-4 border-primary-500/20 rounded-full" />
        <div className="absolute inset-0 border-4 border-transparent border-t-primary-500 rounded-full animate-spin" />
      </div>
      <div className="gradient-text text-xl font-bold">CareerPilot AI</div>
      <p className="text-surface-400 text-sm mt-1">Loading...</p>
    </div>
  </div>
);
