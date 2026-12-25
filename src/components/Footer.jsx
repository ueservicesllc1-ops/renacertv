import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Youtube, Instagram, Facebook, Share2, Heart } from 'lucide-react';
import RenacerLogo from './RenacerLogo';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { settings, currentTrack } = useApp();

  return (
    <footer
      className={`relative bg-[#040A18] border-t border-[#D4AF37]/20 ${
        currentTrack ? 'pb-28 md:pb-24' : 'pb-10'
      }`}
    >
      {/* Subtle golden top glow line */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <RenacerLogo size="md" showTagline />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              {settings.tagline || 'Llevando un mensaje cristiano de fe, esperanza y transformación a cada hogar a través de la televisión digital.'}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { icon: Youtube, href: settings.youtube, label: 'YouTube' },
                { icon: Facebook, href: settings.facebook, label: 'Facebook' },
                { icon: Instagram, href: settings.instagram, label: 'Instagram' },
                { icon: Share2, href: settings.tiktok, label: 'TikTok' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href || '#'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-slate-300 hover:text-[#ECC94B] hover:border-[#D4AF37]/50 hover:bg-[#15346E]/40 transition-all"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Navegación */}
          <div>
            <h3 className="font-display font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Explorar
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {[
                { to: '/', label: 'Inicio' },
                { to: '/programas', label: 'Programas en Video' },
                { to: '/audios', label: 'Audios y Devocionales' },
                { to: '/galeria', label: 'Galería de Fotos' },
                { to: '/horarios', label: 'Horarios de Programación' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="hover:text-[#F8E28B] transition-colors inline-flex items-center gap-1.5"
                  >
                    <span className="w-1 h-1 rounded-full bg-[#D4AF37]/70" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Institucional */}
          <div>
            <h3 className="font-display font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Ministerio
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/nosotros" className="hover:text-[#F8E28B] transition-colors">
                  Quiénes Somos
                </Link>
              </li>
              <li>
                <Link to="/contacto?tab=oracion" className="hover:text-[#F8E28B] transition-colors">
                  Peticiones de Oración
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="hover:text-[#F8E28B] transition-colors">
                  Contacto y Dirección
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#F8E28B] transition-colors">
                  Acceso Administrativo
                </Link>
              </li>
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h3 className="font-display font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Contacto
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#ECC94B] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#ECC94B] shrink-0" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#ECC94B] shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-[#F8E28B] transition-colors">
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {settings.channelName}. Todos los derechos reservados.</p>
          <p className="inline-flex items-center gap-1.5">
            Transmitiendo fe y esperanza con <Heart className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" /> para las naciones.
          </p>
          <p className="text-slate-400">
            Desarrollado por <span className="font-semibold text-[#F8E28B]">Freedom Labs</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
