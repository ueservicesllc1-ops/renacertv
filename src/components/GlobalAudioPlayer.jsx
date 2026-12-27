import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
  Download,
  Headphones,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { resolveB2Url } from '../lib/backblaze';

function formatTime(secs) {
  if (!secs || Number.isNaN(secs)) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function GlobalAudioPlayer() {
  const {
    currentTrack,
    isAudioPlaying,
    setIsAudioPlaying,
    closeAudioPlayer,
    playNextTrack,
    playPrevTrack,
    settings,
  } = useApp();

  const audioRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);

  const resolvedUrl = currentTrack
    ? resolveB2Url(currentTrack.audioUrl, settings.b2PublicBaseUrl)
    : '';
  const hasRealAudio = Boolean(resolvedUrl);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !hasRealAudio) {
      setProgress(0);
      setDuration(0);
      return;
    }
    el.volume = muted ? 0 : volume;
    if (isAudioPlaying) {
      el.play().catch(() => setIsAudioPlaying(false));
    } else {
      el.pause();
    }
  }, [currentTrack, isAudioPlaying, hasRealAudio, volume, muted, setIsAudioPlaying]);

  if (!currentTrack) return null;

  const handleSeek = (e) => {
    const val = Number(e.target.value);
    if (audioRef.current && hasRealAudio) {
      audioRef.current.currentTime = val;
    }
    setProgress(val);
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-[60] bg-[#061126]/95 backdrop-blur-xl border-t border-[#D4AF37]/35 shadow-[0_-10px_40px_rgba(0,0,0,0.65)]">
      {hasRealAudio && (
        <audio
          ref={audioRef}
          src={resolvedUrl}
          onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onEnded={playNextTrack}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row items-center gap-3 md:gap-6">
        {/* Track info */}
        <div className="flex items-center gap-3 w-full md:w-72 min-w-0">
          <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#D4AF37]/35 shrink-0 bg-[#0E244F] flex items-center justify-center">
            {currentTrack.coverUrl ? (
              <img
                src={resolveB2Url(currentTrack.coverUrl, settings.b2PublicBaseUrl)}
                alt={currentTrack.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Headphones className="w-5 h-5 text-[#ECC94B]" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{currentTrack.title}</p>
            <p className="text-xs text-[#ECC94B]/90 truncate">
              {currentTrack.artist || 'New Birth TV'}
              {!hasRealAudio && ' • Demo (sin archivo B2 aún)'}
            </p>
          </div>
          <button
            onClick={closeAudioPlayer}
            className="md:hidden w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10"
            aria-label="Cerrar reproductor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Controls + seek bar */}
        <div className="flex-1 w-full flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-4">
            <button
              onClick={playPrevTrack}
              className="text-slate-300 hover:text-[#ECC94B] transition-colors cursor-pointer"
              aria-label="Anterior"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsAudioPlaying((p) => !p)}
              className="w-9 h-9 rounded-full gold-gradient-bg text-[#050D1E] flex items-center justify-center shadow-[0_0_16px_rgba(212,175,55,0.45)] cursor-pointer transition-transform active:scale-95"
              aria-label={isAudioPlaying ? 'Pausar' : 'Reproducir'}
            >
              {isAudioPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>
            <button
              onClick={playNextTrack}
              className="text-slate-300 hover:text-[#ECC94B] transition-colors cursor-pointer"
              aria-label="Siguiente"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="w-full max-w-xl flex items-center gap-2.5 text-[11px] text-slate-400">
            <span className="tabular-nums w-9 text-right">{formatTime(progress)}</span>
            <input
              type="range"
              min={0}
              max={hasRealAudio && duration ? duration : 100}
              value={hasRealAudio ? progress : 0}
              onChange={handleSeek}
              disabled={!hasRealAudio}
              className="gold-range flex-1 disabled:opacity-40"
            />
            <span className="tabular-nums w-9">
              {hasRealAudio ? formatTime(duration) : currentTrack.duration || '0:00'}
            </span>
          </div>
        </div>

        {/* Volume + download + close */}
        <div className="hidden md:flex items-center gap-3 w-52 justify-end">
          <button
            onClick={() => setMuted((m) => !m)}
            className="text-slate-300 hover:text-white cursor-pointer"
            aria-label={muted ? 'Activar sonido' : 'Silenciar'}
          >
            {muted || volume === 0 ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              setMuted(false);
              setVolume(Number(e.target.value));
            }}
            className="gold-range w-20"
          />
          {hasRealAudio && (
            <a
              href={resolvedUrl}
              download
              target="_blank"
              rel="noreferrer"
              className="text-slate-300 hover:text-[#ECC94B] transition-colors"
              title="Descargar audio"
            >
              <Download className="w-4 h-4" />
            </a>
          )}
          <button
            onClick={closeAudioPlayer}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Cerrar reproductor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
