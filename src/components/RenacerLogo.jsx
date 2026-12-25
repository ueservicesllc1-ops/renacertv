import React from 'react';

/**
 * Logo oficial de Renacer TV con soporte para variantes según el fondo:
 * - variant="dark"  (por defecto): fondos oscuros / azul marino (usa mix-blend-screen para fundir el fondo negro)
 * - variant="light": fondos claros / blancos
 * - variant="mono" : escala de grises sobre fondo claro
 * - variant="badge": solo el emblema circular RTV
 */
export default function RenacerLogo({
  size = 'md',
  variant = 'dark',
  showBadge = true,
  className = '',
}) {
  if (variant === 'badge') {
    const badgeSize = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-16 w-16' : 'h-12 w-12';
    return (
      <img
        src="/logos/logo-badge.jpg"
        alt="Renacer TV"
        className={`${badgeSize} rounded-full object-cover border border-[#D4AF37]/50 shadow-[0_4px_16px_rgba(212,175,55,0.3)] ${className}`}
      />
    );
  }

  const wordmarkHeight =
    size === 'sm' ? 'h-8 sm:h-10' : size === 'lg' ? 'h-14 sm:h-20' : 'h-10 sm:h-14';
  const badgeHeight =
    size === 'sm' ? 'h-8 w-8 sm:h-9 sm:w-9' : size === 'lg' ? 'h-12 w-12 sm:h-14 sm:w-14' : 'h-10 w-10 sm:h-11 sm:w-11';

  const src =
    variant === 'light'
      ? '/logos/logo-light.jpg'
      : variant === 'mono'
        ? '/logos/logo-mono.jpg'
        : '/logos/logo-dark.jpg';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {showBadge && variant === 'dark' && (
        <img
          src="/logos/logo-badge.jpg"
          alt="RTV"
          className={`${badgeHeight} rounded-full object-cover shrink-0 border border-[#D4AF37]/55 shadow-[0_4px_14px_rgba(212,175,55,0.28)]`}
        />
      )}
      <img
        src={src}
        alt="Renacer TV — Televisión Cristiana Online"
        className={`${wordmarkHeight} w-auto object-contain ${
          variant === 'dark' ? 'mix-blend-screen' : 'rounded-lg'
        }`}
      />
    </div>
  );
}
