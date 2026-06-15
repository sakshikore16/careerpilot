import React from 'react';

const Card = ({
  children,
  className = '',
  hoverable = true,
  onClick,
}) => {
  const baseStyle = 'glass-panel';
  const hoverStyle = hoverable ? 'glass-panel-hover' : '';
  const cursorStyle = onClick ? 'cursor-pointer' : '';

  return (
    <div
      onClick={onClick}
      className={`${baseStyle} ${hoverStyle} ${cursorStyle} p-6 ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
