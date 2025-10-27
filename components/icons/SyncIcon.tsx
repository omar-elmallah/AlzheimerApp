import React from 'react';

const SyncIcon: React.FC<{ className?: string }> = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M4 4l16 16" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 4h-5v5M4 20h5v-5M20 4L4 20" />
    </svg>
);

export default SyncIcon;
