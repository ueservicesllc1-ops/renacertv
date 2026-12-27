import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Radio, ShieldCheck } from 'lucide-react';
import RenacerLogo from './RenacerLogo';
import { useApp } from '../context/AppContext';

const navLinks = [
  { to: '/', label: 'Inicio' },
  { to: '/programas', label: 'Programas' },
  { to: '/audios', label: 'Audios' },
  { to: '/galeria', label: 'Galería' },
  { to: '/horarios', label: 'Horarios' },
  { to: '/nosotros', label: 'Quiénes Somos' },
  { to: '/contacto', label: 'Contacto' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { setLiveOpen, settings } = useApp();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#050D1E]/92 backdrop-blur-xl border-b border-[#D4AF37]/20 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
          : 'bg-gradient-to-b from-[#040A18]/90 via-[#040A18]/55 to-transparent border-b border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-20 sm:h-24 flex items-center justify-between gap-2 sm:gap-4">
        <Link to="/" className="shrink-0 min-w-0 focus:outline-none">
          <RenacerLogo size="md" />
        </Link>

        {/* Menú de escritorio */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Menú principal">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-[#F8E28B] bg-[#15346E]/55 border border-[#D4AF37]/35'
                    : 'text-slate-200/85 hover:text-white hover:bg-white/5 border border-transparent'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Acciones derecha */}
        <div className="flex items-center gap-2.5">
          {settings.isLiveActive && (
            <button
              onClick={() => setLiveOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-[#050D1E] gold-gradient-bg shadow-[0_4px_18px_rgba(212,175,55,0.35)] transition-transform active:scale-95 cursor-pointer"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-600 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600" />
              </span>
              <span className="hidden sm:inline">EN VIVO</span>
              <Radio className="w-3.5 h-3.5 sm:hidden" />
            </button>
          )}

          <Link
            to="/admin"
            title="Panel de administración"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/15 bg-white/5 text-slate-300 hover:text-[#ECC94B] hover:border-[#D4AF37]/50 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
          </Link>

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-white/15 bg-white/5 text-slate-100 hover:bg-white/10"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#050D1E]/98 backdrop-blur-xl border-b border-[#D4AF37]/20 px-4 pt-2 pb-6 space-y-1 max-h-[calc(100dvh-4rem)] overflow-y-auto">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#F8E28B] bg-[#15346E]/60 border border-[#D4AF37]/30'
                    : 'text-slate-200 hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/admin"
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-[#ECC94B] bg-[#D4AF37]/10 border border-[#D4AF37]/25 mt-2"
          >
            <ShieldCheck className="w-4 h-4" />
            Panel de Administración
          </Link>
        </div>
      )}
    </header>
  );
}
