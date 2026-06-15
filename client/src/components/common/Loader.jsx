import React from 'react';
import { BiLoaderAlt } from 'react-icons/bi';

const Loader = ({
  fullPage = false,
  size = 'md', // 'sm' | 'md' | 'lg'
  className = '',
}) => {
  const sizes = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl',
  };

  const currentSize = sizes[size] || sizes.md;

  const spinner = (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <BiLoaderAlt className={`animate-spin text-brand-500 ${currentSize}`} />
      {fullPage && (
        <span className="text-sm font-medium text-dark-400 animate-pulse">
          Loading CareerPilot...
        </span>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default Loader;
