import React, { useMemo, useState } from 'react';
import { Headphones, Search, Cloud } from 'lucide-react';
import AudioRow from '../components/AudioRow';
import { useApp } from '../context/AppContext';
import { AUDIO_CATEGORIES } from '../data/seedData';

export default function AudiosPage() {
  const { audios } = useApp();
  const [category, setCategory] = useState('Todos');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return audios.filter((a) => {
      const catOk = category === 'Todos' || a.category === category;
      const textOk =
        !q ||
        a.title?.toLowerCase().includes(q) ||
        a.artist?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [audios, category, search]);

  return (
    <div className="min-h-screen bg-[#050D1E] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header banner */}
        <div className="relative rounded-3xl overflow-hidden border border-[#D4AF37]/25 mb-10">
          <img
            src="/images/audio-studio.jpg"
            alt="Estudio de audio New Birth TV"
            className="w-full h-56 sm:h-64 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#040A18]/95 via-[#050D1E]/80 to-[#050D1E]/40 flex items-center">
            <div className="p-6 sm:p-10 max-w-2xl space-y-3">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ECC94B]">
                <Headphones className="w-4 h-4" />
                Biblioteca Multimedia
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white">
                Audios & <span className="gold-gradient-text">Devocionales</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300">
                Predicaciones, devocionales matutinos, podcasts y música instrumental alojados en Backblaze B2 con reproductor continuo.
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card rounded-2xl p-4 mb-6 flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar audio, devocional o predicador..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#040A18]/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]/60"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            {AUDIO_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  category === cat
                    ? 'gold-gradient-bg text-[#050D1E]'
                    : 'bg-white/5 text-slate-300 border border-white/10 hover:border-[#D4AF37]/40 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Info strip about B2 */}
        <div className="mb-6 flex items-center gap-2.5 text-xs text-blue-200/80 bg-[#0E244F]/40 border border-blue-400/20 rounded-xl px-4 py-2.5">
          <Cloud className="w-4 h-4 text-[#ECC94B] shrink-0" />
          <span>
            Sube archivos MP3/M4A a tu bucket de <strong>Backblaze B2</strong> y enlázalos desde el panel <strong>/admin → Audios</strong>. Los registros sin URL muestran vista previa de demostración.
          </span>
        </div>

        {/* List */}
        {filtered.length ? (
          <div className="space-y-3">
            {filtered.map((track) => (
              <AudioRow key={track.id} track={track} />
            ))}
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-12 text-center space-y-2">
            <p className="font-display font-semibold text-white text-lg">No hay audios para mostrar</p>
            <p className="text-sm text-slate-400">Intenta con otro filtro o búsqueda.</p>
          </div>
        )}
      </div>
    </div>
  );
}
