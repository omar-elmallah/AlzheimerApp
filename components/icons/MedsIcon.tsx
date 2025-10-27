import React from 'react';

const MedsIcon: React.FC<{ className?: string }> = ({ className = "h-6 w-6 mb-1" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className={className}
    fill="none" 
    viewBox="0 0 24 24" 
    stroke="currentColor" 
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 8a2 2 0 114 0v4a2 2 0 11-4 0V8z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a10 10 0 100 20 10 10 0 000-20z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a2 2 0 11-4 0v-4a2 2 0 114 0v4z" />
  </svg>
);

export default MedsIcon;
