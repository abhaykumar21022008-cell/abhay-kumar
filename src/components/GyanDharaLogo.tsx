import React from 'react';

interface GyanDharaLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const GyanDharaLogo: React.FC<GyanDharaLogoProps> = ({ size = 'md' }) => {
  const dims =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-20 h-20' : 'w-12 h-12';

  return (
    <div
      className={`${dims} rounded-full bg-white shadow-md flex items-center justify-center shrink-0 border-2 border-amber-300`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
        {/* Golden sun rays */}
        <path
          d="M32 10V16M20 14L24 19M44 14L40 19M14 23L20 25M50 23L44 25"
          stroke="#F59E0B"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Rising sun / lamp arc */}
        <path d="M23 30C23 25 27 21 32 21C37 21 41 25 41 30" fill="#FBBF24" />
        {/* Graduation cap */}
        <path d="M32 14L46 20L32 26L18 20L32 14Z" fill="#28157A" />
        <path d="M23 23V29C23 31 27 33 32 33C37 33 41 31 41 29V23" fill="#3B21A8" />
        {/* Open book pages */}
        <path
          d="M12 36C18 33 26 34 32 39C38 34 46 33 52 36V49C46 46 38 47 32 51C26 47 18 46 12 49V36Z"
          fill="#2563EB"
        />
        <path
          d="M14 38C19 35.5 26 36.5 32 41C38 36.5 45 35.5 50 38V47C45 44.5 38 45.5 32 49C26 45.5 19 44.5 14 47V38Z"
          fill="#FFFFFF"
        />
        <path d="M32 39V51" stroke="#EA580C" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
};
