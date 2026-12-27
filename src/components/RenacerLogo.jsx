import React from 'react';

/**
 * Logo oficial de New Birth TV (NBTV — New Birth Online TV).
 */
export default function RenacerLogo({
  size = 'md',
  className = '',
}) {
  const logoHeight =
    size === 'sm' ? 'h-9 sm:h-11' : size === 'lg' ? 'h-16 sm:h-20' : 'h-12 sm:h-14';

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/logos/nbtv-logo.png"
        alt="New Birth Online TV — NBTV"
        className={`${logoHeight} w-auto object-contain drop-shadow-[0_4px_14px_rgba(212,175,55,0.22)]`}
      />
    </div>
  );
}
