import React, { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const InputField = React.forwardRef(({
  label,
  type = 'text',
  placeholder,
  error,
  helperText,
  name,
  className = '',
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={name} className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
          {label}
        </label>
      )}

      <div className="relative w-full">
        {type === 'textarea' ? (
          <textarea
            ref={ref}
            id={name}
            name={name}
            placeholder={placeholder}
            className={`w-full min-h-[100px] resize-y bg-dark-950 border text-dark-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all duration-200 placeholder:text-dark-600 ${
              error ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500' : 'border-white/[0.08]'
            }`}
            {...props}
          />
        ) : (
          <input
            ref={ref}
            id={name}
            name={name}
            type={inputType}
            placeholder={placeholder}
            className={`w-full bg-dark-950 border text-dark-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all duration-200 placeholder:text-dark-600 ${
              isPassword ? 'pr-11' : ''
            } ${
              error ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500' : 'border-white/[0.08]'
            }`}
            {...props}
          />
        )}

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-200 transition-colors duration-200 focus:outline-none"
          >
            {showPassword ? <FiEyeOff className="text-base" /> : <FiEye className="text-base" />}
          </button>
        )}
      </div>

      {error ? (
        <span className="text-xs text-red-400 font-medium">{error.message}</span>
      ) : helperText ? (
        <span className="text-xs text-dark-500">{helperText}</span>
      ) : null}
    </div>
  );
});

InputField.displayName = 'InputField';

export default InputField;
