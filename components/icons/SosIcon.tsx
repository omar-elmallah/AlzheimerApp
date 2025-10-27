import React from 'react';

const SosIcon: React.FC<{ className?: string }> = ({ className = "h-6 w-6 mb-1" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className={className} 
    fill="none" 
    viewBox="0 0 24 24" 
    stroke="currentColor" 
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-1.414 1.414A9 9 0 0120.5 12h-2.01a7 7 0 00-1.28-3.95l-1.414 1.414zM12 4.5A7.5 7.5 0 004.5 12H3a9 9 0 011.636-5.364L5.636 7.05A7.001 7.001 0 004 12h2.01a5.002 5.002 0 011.23-3.23l-1.414-1.414zM12 21a9 9 0 01-9-9H0a12 12 0 0012 12v-3zm0-18v3a7 7 0 000 14v3a10 10 0 000-20z" />
  </svg>
);


export default SosIcon;
