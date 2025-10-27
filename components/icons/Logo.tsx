
import React from 'react';

const Logo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M9.5 2.5C5.358 2.5 2 5.858 2 10C2 12.285 2.947 14.332 4.5 15.791C4.5 15.791 4 16.5 4 17.5C4 18.881 5.119 20 6.5 20C7.881 20 9 18.881 9 17.5C9 16.5 8.5 15.791 8.5 15.791C9.02 16.096 9.6 16.333 10.21 16.481C10.142 17.159 10.42 18.106 11.232 18.768C12.182 19.531 13.44 19.5 14.5 19.5C15.881 19.5 17 18.381 17 17C17 15.619 15.881 14.5 14.5 14.5C14.074 14.5 13.682 14.61 13.33 14.802C12.83 12.82 13.064 10.662 14.5 9.209C15.936 7.756 18.064 7.5 20 9C20.732 6.84 19.791 4.5 18 3.5C16.209 2.5 13.142 2.5 9.5 2.5Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17 17C18.1046 17 19 16.1046 19 15C19 13.8954 18.1046 13 17 13C15.8954 13 15 13.8954 15 15C15 16.1046 15.8954 17 17 17Z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  </svg>
);

export default Logo;
