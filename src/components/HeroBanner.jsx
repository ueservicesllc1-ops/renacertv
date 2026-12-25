import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, ChevronLeft, ChevronRight, Radio, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { resolveB2Url } from '../lib/backblaze';

export default function HeroBanner() {
  const { heroSlides, setLiveOpen, settings } = useApp();
  const slides = heroSlides.filter((s) => s.active !== false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) return null;
  const active = slides[index % slides.length];
  const bgUrl = resolveB2Url(active.imageUrl || '/images/hero-studio.jpg', settings.b2PublicBaseUrl);
  const videoUrl = active.videoUrl ? resolveB2Url(active.videoUrl, settings.b2PublicBaseUrl) : '';

  // Cuando el slide tiene video, se muestra limpio al frente, sin letras ni filtros encima
  if (videoUrl) {
    return (
      <section className="relative bg-[#050D1E] pt-16 sm:pt-20 overflow-hidden">
        <div className="relative w-full aspect-video sm:aspect-auto sm:h-[62vh] lg:h-[80vh] max-h-[84vh] bg-black flex items-center justify-center">
          <video
            key={active.id + '-vid'}
            src={videoUrl}
            poster={bgUrl}
            autoPlay
            loop
            muted
            playsInline
            className="relative z-10 w-full h-full object-contain sm:object-cover"
          />

          {slides.length > 1 && (
            <div className="absolute bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#050D1E]/75 backdrop-blur-md border border-white/15">
              <button
                onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-white hover:text-[#ECC94B] cursor-pointer"
                aria-label="Banner anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setIndex(idx)}
                    aria-label={`Ir al banner ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === index % slides.length
                        ? 'w-8 bg-gradient-to-r from-[#ECC94B] to-[#D4AF37]'
                        : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={() => setIndex((i) => (i + 1) % slides.length)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-white hover:text-[#ECC94B] cursor-pointer"
                aria-label="Siguiente banner"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="relative min-h-[72vh] sm:min-h-[82vh] lg:min-h-[88vh] flex items-center overflow-hidden bg-[#050D1E] pt-16 sm:pt-20">
      {/* Background image with smooth zoom */}
      <div className="absolute inset-0">
        <img
          key={active.id}
          src={bgUrl}
          alt={active.title}
          className="w-full h-full object-cover object-center transition-opacity duration-700 scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#040A18]/95 via-[#050D1E]/75 to-[#050D1E]/35" />
        <div className="absolute inset-0 hero-radial" />
      </div>

      {/* Decorative subtle golden light line */}
      <div className="absolute top-20 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37]/30 to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16 sm:py-24">
        <div key={active.id} className="max-w-2xl space-y-6 animate-fade-in-up">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0E244F]/75 border border-[#D4AF37]/40 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#ECC94B] animate-live-dot" />
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#F8E28B]">
              {active.badge || 'RENACER TV EN VIVO'}
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight text-white">
            {active.title}{' '}
            {active.highlight && <span className="gold-gradient-text">{active.highlight}</span>}
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-slate-200/90 leading-relaxed max-w-xl">
            {active.subtitle}
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            {active.primaryAction === 'live' ? (
              <button
                onClick={() => setLiveOpen(true)}
                className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full text-sm font-bold text-[#050D1E] gold-gradient-bg shadow-[0_8px_28px_rgba(212,175,55,0.4)] hover:shadow-[0_10px_36px_rgba(212,175,55,0.55)] transition-all active:scale-95 cursor-pointer"
              >
                <Radio className="w-4 h-4" />
                {active.primaryCta || 'Ver en Vivo'}
              </button>
            ) : (
              <Link
                to={active.primaryLink || '/programas'}
                className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full text-sm font-bold text-[#050D1E] gold-gradient-bg shadow-[0_8px_28px_rgba(212,175,55,0.4)] transition-all active:scale-95"
              >
                <Play className="w-4 h-4 fill-current" />
                {active.primaryCta || 'Ver Programas'}
              </Link>
            )}

            {active.secondaryCta && (
              <Link
                to={active.secondaryLink || '/programas'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-white/8 hover:bg-white/15 border border-white/20 hover:border-[#D4AF37]/50 backdrop-blur-md transition-all"
              >
                {active.secondaryCta}
                <ArrowRight className="w-4 h-4 text-[#ECC94B]" />
              </Link>
            )}
          </div>

          {/* Slide indicators */}
          {slides.length > 1 && (
            <div className="flex items-center gap-3 pt-6">
              <div className="flex items-center gap-2">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setIndex(idx)}
                    aria-label={`Ir al banner ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === index % slides.length
                        ? 'w-10 bg-gradient-to-r from-[#ECC94B] to-[#D4AF37]'
                        : 'w-2.5 bg-white/30 hover:bg-white/55'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5 ml-2">
                <button
                  onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
                  className="w-8 h-8 rounded-full flex items-center justify-center border border-white/15 bg-black/25 hover:bg-white/10 text-white cursor-pointer"
                  aria-label="Banner anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIndex((i) => (i + 1) % slides.length)}
                  className="w-8 h-8 rounded-full flex items-center justify-center border border-white/15 bg-black/25 hover:bg-white/10 text-white cursor-pointer"
                  aria-label="Siguiente banner"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-[#050D1E] to-transparent pointer-events-none" />
    </section>
  );
}
