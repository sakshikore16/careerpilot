import React from 'react';

const Logo = ({ size = 'md', showText = true, className = '' }) => {
  const sizes = {
    sm: { icon: 'w-7 h-7', text: 'text-base' },
    md: { icon: 'w-8 h-8', text: 'text-lg' },
    lg: { icon: 'w-10 h-10', text: 'text-xl' }
  };

  const s = sizes[size] || sizes.md;

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className={`${s.icon} shrink-0 rounded-xl bg-gradient-to-br from-brand-500 via-brand-400 to-cyan-400 p-[2px] shadow-glow`}>
        <div className="w-full h-full rounded-[10px] bg-dark-950 flex items-center justify-center">
          <svg viewBox="0 0 32 32" fill="none" className="w-[70%] h-[70%]" aria-hidden="true">
            <path
              d="M16 4L26 18H19.5L22 28L10 14H16.5L16 4Z"
              fill="url(#logoGrad)"
            />
            <path
              d="M8 22C11 24 13.5 25 16 25C18.5 25 21 24 24 22"
              stroke="#67e8f9"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="logoGrad" x1="10" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
                <stop stopColor="#a78bfa" />
                <stop offset="1" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      {showText && (
        <span className={`font-bold tracking-tight bg-gradient-to-r from-white to-dark-300 bg-clip-text text-transparent ${s.text}`}>
          CareerPilot
        </span>
      )}
    </div>
  );
};

export default Logo;
