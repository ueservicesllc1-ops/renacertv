import React from 'react';
import { Play, Pause, Clock, Download, Headphones } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { resolveB2Url } from '../lib/backblaze';

export default function AudioRow({ track }) {
  const { currentTrack, isAudioPlaying, playTrack, settings } = useApp();
  const isCurrent = currentTrack?.id === track.id;
  const isPlaying = isCurrent && isAudioPlaying;
  const resolvedAudio = resolveB2Url(track.audioUrl, settings.b2PublicBaseUrl);
  const coverUrl = track.coverUrl ? resolveB2Url(track.coverUrl, settings.b2PublicBaseUrl) : '';

  return (
    <div
      className={`group rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 sm:gap-4 transition-all duration-200 border ${
        isCurrent
          ? 'bg-[#15346E]/45 border-[#D4AF37]/50 shadow-[0_8px_28px_rgba(0,0,0,0.35)]'
          : 'glass-card hover:border-[#D4AF37]/35 hover:bg-[#0E244F]/45'
      }`}
    >
      {/* Play button / Cover */}
      <button
        onClick={() => playTrack(track)}
        className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-[#081633] flex items-center justify-center cursor-pointer"
        aria-label={isPlaying ? `Pausar ${track.title}` : `Reproducir ${track.title}`}
      >
        {coverUrl ? (
          <img src={coverUrl} alt={track.title} className="w-full h-full object-cover opacity-75" />
        ) : (
          <Headphones className="w-6 h-6 text-[#ECC94B]" />
        )}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-colors ${
            isPlaying ? 'bg-[#050D1E]/55' : 'bg-[#050D1E]/40 group-hover:bg-[#050D1E]/55'
          }`}
        >
          <span className="w-9 h-9 rounded-full gold-gradient-bg text-[#050D1E] flex items-center justify-center shadow-lg">
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </span>
        </div>
      </button>

      {/* Details */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-0.5">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#15346E]/70 text-[#F8E28B] border border-[#D4AF37]/25">
            {track.category || 'Audio'}
          </span>
          {!resolvedAudio && (
            <span className="text-[10px] text-blue-300/80 bg-blue-500/10 border border-blue-400/20 px-2 py-0.5 rounded-full">
              Demo B2
            </span>
          )}
        </div>
        <h3 className={`font-display font-semibold text-sm sm:text-base truncate ${isCurrent ? 'text-[#F8E28B]' : 'text-white'}`}>
          {track.title}
        </h3>
        <p className="text-xs text-slate-400 truncate mt-0.5">
          {track.artist || 'New Birth TV'}
          {track.date ? ` • ${track.date}` : ''}
        </p>
      </div>

      {/* Meta & Download */}
      <div className="flex items-center gap-3 shrink-0">
        {track.duration && (
          <span className="hidden sm:inline-flex items-center gap-1 text-xs text-slate-400 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#ECC94B]" />
            {track.duration}
          </span>
        )}
        {resolvedAudio ? (
          <a
            href={resolvedAudio}
            download
            target="_blank"
            rel="noreferrer"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-slate-300 hover:text-[#ECC94B] hover:border-[#D4AF37]/40 transition-colors"
            title="Descargar desde Backblaze B2"
          >
            <Download className="w-4 h-4" />
          </a>
        ) : (
          <button
            onClick={() => playTrack(track)}
            className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[#D4AF37]/35 text-[#F8E28B] hover:bg-[#D4AF37]/15 cursor-pointer"
          >
            {isPlaying ? 'Pausar' : 'Escuchar'}
          </button>
        )}
      </div>
    </div>
  );
}
