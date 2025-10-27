import React from 'react';

const RemindersIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6 mb-1"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      d="M12 14v-1.126c0-.669-.32-1.289-.836-1.689l-.53-.424a1.125 1.125 0 010-1.522l.53-.424c.516-.4.836-1.02.836-1.689V6" 
    />
    <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        d="M12 14c1.657 0 3 1.343 3 3s-1.343 3-3 3-3-1.343-3-3 1.343-3 3-3z"
    />
  </svg>
);

export default RemindersIcon;
