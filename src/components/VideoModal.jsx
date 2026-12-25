import React, { useEffect } from 'react';
import { X, Calendar, User, ExternalLink, Radio } from 'lucide-react';
import { getYouTubeEmbedUrl, isYouTubeUrl } from '../lib/youtube';
import { resolveB2Url } from '../lib/backblaze';
import { useApp } from '../context/AppContext';

export default function VideoModal() {
  const { activeVideo, setActiveVideo, settings } = useApp();

  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveVideo(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeVideo, setActiveVideo]);

  if (!activeVideo) return null;

  const isYT = activeVideo.source !== 'b2' && isYouTubeUrl(activeVideo.youtubeUrl || activeVideo.videoUrl);
  const embedUrl = isYT
    ? getYouTubeEmbedUrl(activeVideo.youtubeUrl || activeVideo.videoUrl, { autoplay: true })
    : '';
  const directVideoUrl = !isYT
    ? resolveB2Url(activeVideo.videoUrl || activeVideo.youtubeUrl, settings.b2PublicBaseUrl)
    : '';

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-[#020612]/88 backdrop-blur-md"
      onClick={() => setActiveVideo(null)}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92dvh] overflow-y-auto rounded-2xl glass-card-gold shadow-[0_24px_80px_rgba(0,0,0,0.75)] animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#050D1E]/90">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#15346E]/80 text-[#F8E28B] border border-[#D4AF37]/30 shrink-0">
              <Radio className="w-3 h-3" />
              {activeVideo.category || 'Programa'}
            </span>
            <h3 className="text-sm sm:text-base font-display font-semibold text-white truncate">
              {activeVideo.title}
            </h3>
          </div>
          <button
            onClick={() => setActiveVideo(null)}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0 ml-3 cursor-pointer"
            aria-label="Cerrar reproductor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video player 16:9 */}
        <div className="relative aspect-video bg-black">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={activeVideo.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : directVideoUrl ? (
            <video
              src={directVideoUrl}
              controls
              autoPlay
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm p-6 text-center">
              No hay una URL válida de YouTube o Backblaze B2 para este programa.
            </div>
          )}
        </div>

        {/* Details */}
        <div className="p-5 sm:p-6 bg-[#07132B]/95 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h4 className="text-lg font-display font-bold text-white">{activeVideo.title}</h4>
            <p className="text-sm text-slate-300 leading-relaxed">{activeVideo.description}</p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
              {activeVideo.host && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#ECC94B]" />
                  {activeVideo.host}
                </span>
              )}
              {activeVideo.date && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#ECC94B]" />
                  {activeVideo.date}
                </span>
              )}
            </div>
          </div>

          {isYT && activeVideo.youtubeUrl && (
            <a
              href={activeVideo.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border border-[#D4AF37]/40 text-[#F8E28B] hover:bg-[#D4AF37]/15 transition-colors shrink-0 self-start"
            >
              Ver en YouTube
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
