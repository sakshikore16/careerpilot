import React from 'react';
import { BiLoaderAlt } from 'react-icons/bi';

const Button = ({
  children,
  type = 'button',
  variant = 'primary', // 'primary' | 'secondary' | 'danger' | 'glass'
  size = 'md', // 'sm' | 'md' | 'lg'
  isLoading = false,
  disabled = false,
  onClick,
  className = '',
  icon: Icon,
  iconPosition = 'left',
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white shadow-glow hover:shadow-brand-500/20 active:scale-[0.98]',
    secondary: 'bg-dark-800 hover:bg-dark-700 text-dark-100 border border-white/[0.05] hover:border-white/[0.1] active:scale-[0.98]',
    danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 active:scale-[0.98]',
    glass: 'bg-white/[0.03] hover:bg-white/[0.08] text-dark-100 border border-white/[0.05] backdrop-blur-md active:scale-[0.98]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3.5 text-base',
  };

  const currentVariant = variants[variant] || variants.primary;
  const currentSize = sizes[size] || sizes.md;

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`${baseStyles} ${currentVariant} ${currentSize} ${className}`}
    >
      {isLoading ? (
        <BiLoaderAlt className="animate-spin text-lg mr-2" />
      ) : Icon && iconPosition === 'left' ? (
        <Icon className="text-lg mr-2" />
      ) : null}

      {children}

      {!isLoading && Icon && iconPosition === 'right' ? (
        <Icon className="text-lg ml-2" />
      ) : null}
    </button>
  );
};

export default Button;
