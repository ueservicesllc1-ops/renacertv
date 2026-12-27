import React, { useMemo, useState } from 'react';
import { Image as ImageIcon, ZoomIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PHOTO_ALBUMS } from '../data/seedData';
import { resolveB2Url } from '../lib/backblaze';

export default function GalleryPage() {
  const { photos, openLightbox, settings } = useApp();
  const [album, setAlbum] = useState('Todos');

  const filtered = useMemo(() => {
    if (album === 'Todos') return photos;
    return photos.filter((p) => p.album === album);
  }, [photos, album]);

  return (
    <div className="min-h-screen bg-[#050D1E] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-2 max-w-2xl mb-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ECC94B]">
            <ImageIcon className="w-4 h-4" />
            Archivo Fotográfico
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight">
            Galería de <span className="gold-gradient-text">Fotos</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400">
            Momentos de adoración, eventos especiales, labor comunitaria y la vida detrás de cámaras en New Birth TV (NBTV).
          </p>
        </div>

        {/* Album filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8">
          {PHOTO_ALBUMS.map((item) => (
            <button
              key={item}
              onClick={() => setAlbum(item)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                album === item
                  ? 'gold-gradient-bg text-[#050D1E]'
                  : 'bg-white/5 text-slate-300 border border-white/10 hover:border-[#D4AF37]/40 hover:text-white'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((photo, idx) => (
              <button
                key={photo.id}
                onClick={() => openLightbox(filtered, idx)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden glass-card hover:border-[#D4AF37]/50 transition-all cursor-pointer text-left"
              >
                <img
                  src={resolveB2Url(photo.imageUrl, settings.b2PublicBaseUrl)}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050D1E]/95 via-[#050D1E]/25 to-transparent flex flex-col justify-between p-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#050D1E]/80 text-[#F8E28B] border border-[#D4AF37]/30">
                      {photo.album}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-black/55 border border-white/15 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <ZoomIn className="w-4 h-4" />
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-base text-white group-hover:text-[#F8E28B] transition-colors">
                      {photo.title}
                    </h3>
                    {photo.caption && (
                      <p className="text-xs text-slate-300 line-clamp-2 mt-0.5">{photo.caption}</p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-12 text-center">
            <p className="text-slate-300 font-medium">No hay fotos en este álbum todavía.</p>
          </div>
        )}
      </div>
    </div>
  );
}
