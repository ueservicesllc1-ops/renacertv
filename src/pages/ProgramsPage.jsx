import React, { useMemo, useState } from 'react';
import { Search, Tv, Youtube } from 'lucide-react';
import VideoCard from '../components/VideoCard';
import { useApp } from '../context/AppContext';
import { VIDEO_CATEGORIES } from '../data/seedData';

export default function ProgramsPage() {
  const { videos, settings } = useApp();
  const [category, setCategory] = useState('Todos');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return videos.filter((v) => {
      const catOk = category === 'Todos' || v.category === category;
      const textOk =
        !q ||
        v.title?.toLowerCase().includes(q) ||
        v.host?.toLowerCase().includes(q) ||
        v.description?.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [videos, category, search]);

  return (
    <div className="min-h-screen bg-[#050D1E] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-2 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ECC94B]">
              <Tv className="w-4 h-4" />
              Programas Transmitidos
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight">
              Galería de <span className="gold-gradient-text">Videos</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-400">
              Todos nuestros programas transmitidos subidos a YouTube y videos especiales disponibles al instante.
            </p>
          </div>
          {settings.youtube && (
            <a
              href={settings.youtube}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold border border-[#D4AF37]/40 text-[#F8E28B] hover:bg-[#D4AF37]/15 transition-colors self-start"
            >
              <Youtube className="w-4 h-4 text-red-400" />
              Suscribirse en YouTube
            </a>
          )}
        </div>

        {/* Search + Category filters */}
        <div className="glass-card rounded-2xl p-4 mb-8 flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar programa, predicador o tema..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#040A18]/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]/60"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            {VIDEO_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  category === cat
                    ? 'gold-gradient-bg text-[#050D1E] shadow-[0_4px_14px_rgba(212,175,55,0.3)]'
                    : 'bg-white/5 text-slate-300 border border-white/10 hover:border-[#D4AF37]/40 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {filtered.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-12 text-center space-y-2">
            <p className="font-display font-semibold text-white text-lg">
              No se encontraron programas
            </p>
            <p className="text-sm text-slate-400">
              Prueba cambiando la categoría o el término de búsqueda.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
