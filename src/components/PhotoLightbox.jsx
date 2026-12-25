import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Calendar, Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { resolveB2Url } from '../lib/backblaze';

export default function PhotoLightbox() {
  const { activePhotoIndex, setActivePhotoIndex, lightboxList, closeLightbox, settings } = useApp();

  const isOpen = activePhotoIndex !== null && lightboxList[activePhotoIndex];
  const photo = isOpen ? lightboxList[activePhotoIndex] : null;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') {
        setActivePhotoIndex((i) => (i + 1) % lightboxList.length);
      }
      if (e.key === 'ArrowLeft') {
        setActivePhotoIndex((i) => (i - 1 + lightboxList.length) % lightboxList.length);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, lightboxList.length, closeLightbox, setActivePhotoIndex]);

  if (!isOpen || !photo) return null;

  const imgUrl = resolveB2Url(photo.imageUrl, settings.b2PublicBaseUrl);

  return (
    <div
      className="fixed inset-0 z-[80] bg-[#020612]/94 backdrop-blur-lg flex flex-col items-center justify-center p-4"
      onClick={closeLightbox}
    >
      {/* Top bar */}
      <div
        className="w-full max-w-5xl flex items-center justify-between mb-3 px-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span className="px-2.5 py-0.5 rounded-full bg-[#15346E]/80 text-[#F8E28B] border border-[#D4AF37]/30 font-semibold">
            {photo.album || 'Galería'}
          </span>
          <span>
            {activePhotoIndex + 1} / {lightboxList.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={imgUrl}
            download
            target="_blank"
            rel="noreferrer"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Abrir / descargar imagen"
          >
            <Download className="w-4 h-4" />
          </a>
          <button
            onClick={closeLightbox}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Cerrar galería"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Image + arrows */}
      <div
        className="relative w-full max-w-5xl flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {lightboxList.length > 1 && (
          <button
            onClick={() =>
              setActivePhotoIndex((i) => (i - 1 + lightboxList.length) % lightboxList.length)
            }
            className="hidden sm:flex absolute left-2 z-10 w-11 h-11 rounded-full items-center justify-center bg-[#050D1E]/80 border border-white/15 text-white hover:border-[#D4AF37]/60 hover:text-[#ECC94B] cursor-pointer"
            aria-label="Foto anterior"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <img
          src={imgUrl}
          alt={photo.title}
          className="max-h-[70vh] w-auto max-w-full rounded-xl object-contain border border-white/10 shadow-[0_20px_70px_rgba(0,0,0,0.8)]"
        />

        {lightboxList.length > 1 && (
          <button
            onClick={() => setActivePhotoIndex((i) => (i + 1) % lightboxList.length)}
            className="hidden sm:flex absolute right-2 z-10 w-11 h-11 rounded-full items-center justify-center bg-[#050D1E]/80 border border-white/15 text-white hover:border-[#D4AF37]/60 hover:text-[#ECC94B] cursor-pointer"
            aria-label="Siguiente foto"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Caption + mobile navigation */}
      <div
        className="mt-4 max-w-3xl text-center space-y-2 px-4"
        onClick={(e) => e.stopPropagation()}
      >
        {lightboxList.length > 1 && (
          <div className="flex sm:hidden items-center justify-center gap-4 pb-1">
            <button
              onClick={() =>
                setActivePhotoIndex((i) => (i - 1 + lightboxList.length) % lightboxList.length)
              }
              className="px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Anterior
            </button>
            <button
              onClick={() => setActivePhotoIndex((i) => (i + 1) % lightboxList.length)}
              className="px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1"
            >
              Siguiente <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
        <h4 className="font-display font-semibold text-white text-base sm:text-lg">{photo.title}</h4>
        {photo.caption && <p className="text-sm text-slate-300">{photo.caption}</p>}
        {photo.date && (
          <p className="text-xs text-slate-400 inline-flex items-center gap-1 pt-1">
            <Calendar className="w-3.5 h-3.5 text-[#ECC94B]" />
            {photo.date}
          </p>
        )}
      </div>
    </div>
  );
}
