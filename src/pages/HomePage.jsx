import React from 'react';
import { Link } from 'react-router-dom';
import {
  Radio,
  Tv,
  Headphones,
  Image as ImageIcon,
  Calendar,
  Heart,
  Sparkles,
  Users,
  Globe,
  ArrowRight,
  Clock,
} from 'lucide-react';
import HeroBanner from '../components/HeroBanner';
import SectionHeader from '../components/SectionHeader';
import VideoCard from '../components/VideoCard';
import AudioRow from '../components/AudioRow';
import { useApp, getNowPlayingProgram } from '../context/AppContext';
import { resolveB2Url } from '../lib/backblaze';

export default function HomePage() {
  const { videos, audios, photos, schedule, settings, setLiveOpen, openLightbox } = useApp();
  const { today, current, next } = getNowPlayingProgram(schedule);

  const featuredVideos = videos.slice(0, 3);
  const featuredAudios = audios.slice(0, 4);
  const previewPhotos = photos.slice(0, 6);

  return (
    <div className="bg-[#050D1E]">
      <HeroBanner />

      {/* Franja: Transmitiendo Ahora / Próximo Programa */}
      <section className="relative z-20 mt-4 sm:-mt-8 lg:-mt-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card-gold rounded-2xl p-5 sm:p-6 shadow-[0_18px_50px_rgba(0,0,0,0.45)] grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-5 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl gold-gradient-bg text-[#050D1E] flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(212,175,55,0.4)]">
              <Radio className="w-6 h-6" />
            </div>
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#ECC94B]">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-live-dot" />
                {current ? `Ahora en vivo • ${today}` : `Hoy en NBTV • ${today}`}
              </p>
              <h3 className="font-display font-bold text-lg sm:text-xl text-white mt-0.5">
                {current ? current.title : next?.title || 'Programación Continua 24/7'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 inline-flex items-center gap-1.5 mt-1">
                <Clock className="w-3.5 h-3.5 text-[#ECC94B]" />
                {current
                  ? `${current.startTime} – ${current.endTime} • ${current.host}`
                  : next
                    ? `Próximo: ${next.startTime} – ${next.endTime} • ${next.host}`
                    : 'Contenido edificante todo el día'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/10 pt-4 lg:pt-0 lg:pl-6">
            <p className="text-[11px] uppercase tracking-[0.16em] text-blue-300 font-semibold">
              Siguiente en la parrilla
            </p>
            <p className="text-sm font-semibold text-white mt-0.5">
              {next ? next.title : 'Noche de Oración y Palabra'}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {next ? `${next.startTime} – ${next.endTime} • ${next.category}` : 'Consulta todos los horarios'}
            </p>
          </div>

          <div className="lg:col-span-3 flex flex-wrap lg:justify-end gap-2.5">
            <button
              onClick={() => setLiveOpen(true)}
              className="px-4 py-2.5 rounded-full text-xs font-bold text-[#050D1E] gold-gradient-bg cursor-pointer transition-transform active:scale-95"
            >
              Abrir señal
            </button>
            <Link
              to="/horarios"
              className="px-4 py-2.5 rounded-full text-xs font-semibold text-white border border-white/20 hover:border-[#D4AF37]/50 hover:bg-white/5 transition-colors"
            >
              Ver horarios
            </Link>
          </div>
        </div>
      </section>

      {/* Accesos rápidos */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              to: '/programas',
              icon: Tv,
              title: 'Programas TV',
              desc: 'Videos de YouTube y transmisiones',
            },
            {
              to: '/audios',
              icon: Headphones,
              title: 'Audios & Radio',
              desc: 'Devocionales y prédicas en MP3',
            },
            {
              to: '/galeria',
              icon: ImageIcon,
              title: 'Galería de Fotos',
              desc: 'Cultos, eventos y estudio TV',
            },
            {
              to: '/horarios',
              icon: Calendar,
              title: 'Horarios',
              desc: 'Parrilla semanal actualizada',
            },
          ].map(({ to, icon: Icon, title, desc }) => (
            <Link
              key={to}
              to={to}
              className="group glass-card rounded-2xl p-5 hover:border-[#D4AF37]/45 transition-all duration-300 hover:-translate-y-0.5"
            >
              <div className="w-11 h-11 rounded-xl bg-[#15346E]/70 border border-[#3B82F6]/30 flex items-center justify-center text-[#ECC94B] mb-3.5 group-hover:bg-[#D4AF37]/15 group-hover:border-[#D4AF37]/50 transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-semibold text-white text-base group-hover:text-[#F8E28B] transition-colors">
                {title}
              </h3>
              <p className="text-xs text-slate-400 mt-1">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Programas recientes en Video (YouTube) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <SectionHeader
          eyebrow="Galería de Videos"
          title="Programas"
          highlight="Recientes"
          subtitle="Revive las transmisiones, prédicas, cultos especiales y programas informativos subidos a nuestro canal de YouTube."
          actionTo="/programas"
          actionLabel="Ver todos los videos"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredVideos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      </section>

      {/* Audios y Devocionales (Backblaze B2) */}
      <section className="relative py-16 sm:py-20 bg-[#040A18]/80 border-y border-white/5 blue-grid-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ECC94B]">
              <span className="w-6 h-[2px] rounded-full bg-gradient-to-r from-[#D4AF37] to-transparent" />
              Audios & Devocionales
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight leading-tight">
              Lleva la palabra <span className="gold-gradient-text">donde vayas</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Nuestra biblioteca de audio alojada en <strong>Backblaze B2</strong> te permite escuchar devocionales diarios, predicaciones y adoración instrumental mientras navegas por el sitio.
            </p>
            <div className="relative rounded-2xl overflow-hidden border border-[#D4AF37]/25 shadow-xl">
              <img
                src="/images/audio-studio.jpg"
                alt="Cabina de audio New Birth TV"
                className="w-full h-44 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050D1E]/90 via-transparent to-transparent flex items-end p-4">
                <span className="text-xs font-medium text-[#F8E28B]">
                  Reproductor continuo integrado • Alta fidelidad
                </span>
              </div>
            </div>
            <Link
              to="/audios"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-[#050D1E] gold-gradient-bg transition-transform active:scale-95"
            >
              Explorar biblioteca de audios
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {featuredAudios.map((track) => (
              <AudioRow key={track.id} track={track} />
            ))}
          </div>
        </div>
      </section>

      {/* Galería de Fotos */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <SectionHeader
          eyebrow="Momentos Especiales"
          title="Galería de"
          highlight="Fotos"
          subtitle="Imágenes de nuestros cultos, eventos comunitarios, misiones y producción detrás de cámaras."
          actionTo="/galeria"
          actionLabel="Abrir galería completa"
        />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-5">
          {previewPhotos.map((photo, idx) => (
            <button
              key={photo.id}
              onClick={() => openLightbox(previewPhotos, idx)}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 hover:border-[#D4AF37]/50 transition-all cursor-pointer text-left"
            >
              <img
                src={resolveB2Url(photo.imageUrl, settings.b2PublicBaseUrl)}
                alt={photo.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050D1E]/92 via-[#050D1E]/20 to-transparent opacity-85 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3.5 sm:p-4">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#ECC94B]">
                  {photo.album}
                </span>
                <p className="font-display font-semibold text-xs sm:text-sm text-white line-clamp-1 mt-0.5">
                  {photo.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Quiénes somos teaser + Estadísticas */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="glass-card-gold rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-8 sm:p-12 space-y-6 flex flex-col justify-center">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ECC94B]">
              <Sparkles className="w-4 h-4" />
              Nuestra Misión
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white leading-tight">
              Televisión con propósito y <span className="gold-gradient-text">valores eternos</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              En New Birth TV (NBTV) creemos que los medios digitales son una plataforma poderosa para informar, edificar y llevar el evangelio de Jesucristo a cada rincón del planeta con excelencia, claridad y amor.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-2 border-t border-white/10">
              {[
                { icon: Globe, value: '24/7', label: 'Señal digital' },
                { icon: Tv, value: 'HD', label: 'Calidad YouTube' },
                { icon: Users, value: 'Familia', label: 'Para todas las edades' },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="pt-2">
                  <Icon className="w-4 h-4 text-[#ECC94B] mb-1.5" />
                  <p className="font-display font-bold text-xl text-white">{value}</p>
                  <p className="text-[11px] text-slate-400">{label}</p>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Link
                to="/nosotros"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#F8E28B] hover:text-white transition-colors"
              >
                Conoce más sobre New Birth TV
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[280px]">
            <img
              src="/images/worship-event.jpg"
              alt="Congregación adorando"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#050D1E] via-[#050D1E]/35 to-transparent" />
          </div>
        </div>
      </section>

      {/* CTA Peticiones de Oración */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#0E244F] via-[#15346E] to-[#0B1F48] border border-[#D4AF37]/35 p-8 sm:p-12 text-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(236,201,75,0.18),transparent_60%)]" />
          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 flex items-center justify-center text-[#ECC94B]">
              <Heart className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-white">
              ¿Necesitas que oremos <span className="gold-gradient-text">por ti?</span>
            </h2>
            <p className="text-sm sm:text-base text-blue-100/85 leading-relaxed">
              Nuestro equipo pastoral ora cada día por las peticiones enviadas a través del canal. Escríbenos con total confidencialidad.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/contacto?tab=oracion"
                className="px-7 py-3.5 rounded-full text-sm font-bold text-[#050D1E] gold-gradient-bg shadow-[0_8px_28px_rgba(212,175,55,0.35)] transition-transform active:scale-95"
              >
                Enviar petición de oración
              </Link>
              <Link
                to="/contacto"
                className="px-6 py-3.5 rounded-full text-sm font-semibold text-white border border-white/25 hover:bg-white/10 transition-colors"
              >
                Contactar al canal
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
