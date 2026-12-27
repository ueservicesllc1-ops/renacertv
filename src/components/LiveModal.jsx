import React, { useEffect } from 'react';
import { X, Radio, Clock, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp, getNowPlayingProgram } from '../context/AppContext';
import { getYouTubeEmbedUrl, isYouTubeUrl } from '../lib/youtube';
import { resolveB2Url } from '../lib/backblaze';

export default function LiveModal() {
  const { liveOpen, setLiveOpen, settings, schedule } = useApp();

  useEffect(() => {
    if (!liveOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLiveOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [liveOpen, setLiveOpen]);

  if (!liveOpen) return null;

  const { today, current, next } = getNowPlayingProgram(schedule);
  const rawUrl = (settings.liveStreamUrl || '').trim();
  const isYT = isYouTubeUrl(rawUrl);
  const embedUrl = isYT ? getYouTubeEmbedUrl(rawUrl, { autoplay: true }) : '';
  const directUrl = !isYT && rawUrl ? resolveB2Url(rawUrl, settings.b2PublicBaseUrl) : '';

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center p-4 sm:p-6 bg-[#020612]/90 backdrop-blur-md"
      onClick={() => setLiveOpen(false)}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92dvh] overflow-y-auto rounded-2xl glass-card-gold shadow-[0_24px_80px_rgba(0,0,0,0.8)] animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#050D1E]/95">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-red-600/20 text-red-400 border border-red-500/40">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-live-dot" />
              En Vivo
            </span>
            <h3 className="font-display font-semibold text-white text-sm sm:text-base">
              {settings.liveStreamTitle || 'Señal en Vivo — New Birth TV (NBTV)'}
            </h3>
          </div>
          <button
            onClick={() => setLiveOpen(false)}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Cerrar señal en vivo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative aspect-video bg-[#040A18]">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title="Señal en Vivo New Birth TV"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : directUrl ? (
            <video src={directUrl} controls autoPlay className="w-full h-full object-contain bg-black" />
          ) : (
            <div className="relative w-full h-full flex flex-col items-center justify-center text-center px-6 overflow-hidden">
              <img
                src="/images/hero-studio.jpg"
                alt="Estudio New Birth TV"
                className="absolute inset-0 w-full h-full object-cover opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050D1E] via-[#050D1E]/70 to-[#050D1E]/50" />
              <div className="relative z-10 max-w-md space-y-4">
                <div className="w-16 h-16 mx-auto rounded-2xl gold-gradient-bg flex items-center justify-center text-[#050D1E] shadow-[0_0_30px_rgba(212,175,55,0.45)]">
                  <Radio className="w-8 h-8" />
                </div>
                <h4 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Conecta tu transmisión en vivo
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Configura el enlace de tu <strong>YouTube Live</strong> o stream directo de <strong>Backblaze B2</strong> desde el panel de administración en <em>Configuración → URL de señal en vivo</em>.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <Link
                    to="/programas"
                    onClick={() => setLiveOpen(false)}
                    className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#050D1E] gold-gradient-bg"
                  >
                    Ver programas grabados
                  </Link>
                  <Link
                    to="/admin"
                    onClick={() => setLiveOpen(false)}
                    className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#F8E28B] border border-[#D4AF37]/40 hover:bg-[#D4AF37]/15"
                  >
                    Ir al panel Admin
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 bg-[#07132B] flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#ECC94B] shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#ECC94B] font-semibold">
                {current ? `Transmitiendo ahora • ${today}` : `Próximo programa • ${today}`}
              </p>
              <p className="text-sm font-semibold text-white">
                {current
                  ? `${current.title} (${current.startTime} - ${current.endTime})`
                  : next
                    ? `${next.title} (${next.startTime} - ${next.endTime})`
                    : 'Programación continua 24/7'}
              </p>
            </div>
          </div>
          <Link
            to="/horarios"
            onClick={() => setLiveOpen(false)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:text-[#F8E28B] shrink-0"
          >
            <Calendar className="w-3.5 h-3.5" />
            Ver programación completa
          </Link>
        </div>
      </div>
    </div>
  );
}
