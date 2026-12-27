import React from 'react';
import { Play, Clock, User } from 'lucide-react';
import { getYouTubeThumbnail, isYouTubeUrl } from '../lib/youtube';
import { resolveB2Url } from '../lib/backblaze';
import { useApp } from '../context/AppContext';

export default function VideoCard({ video }) {
  const { setActiveVideo, settings } = useApp();

  const thumb = video.thumbnailUrl
    ? resolveB2Url(video.thumbnailUrl, settings.b2PublicBaseUrl)
    : isYouTubeUrl(video.youtubeUrl)
      ? getYouTubeThumbnail(video.youtubeUrl, 'hqdefault')
      : '/images/hero-studio.jpg';

  return (
    <article
      onClick={() => setActiveVideo(video)}
      className="group glass-card rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/45 hover:shadow-[0_16px_42px_rgba(0,0,0,0.45)] flex flex-col"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden bg-[#040A18]">
        <img
          src={thumb}
          alt={video.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.src = '/images/hero-studio.jpg';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050D1E]/90 via-transparent to-black/20" />

        {/* Category pill */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#050D1E]/80 backdrop-blur-md text-[#F8E28B] border border-[#D4AF37]/35">
          {video.category || 'Programa'}
        </span>

        {/* Source badge */}
        <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-black/65 text-slate-200 border border-white/15">
          {video.source === 'b2' ? 'B2 HD' : 'YouTube'}
        </span>

        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-14 h-14 rounded-full gold-gradient-bg text-[#050D1E] flex items-center justify-center shadow-[0_0_25px_rgba(212,175,55,0.5)] transition-transform duration-300 group-hover:scale-110">
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </div>
        </div>

        {/* Duration */}
        {video.duration && (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-black/80 text-white">
            <Clock className="w-3 h-3 text-[#ECC94B]" />
            {video.duration}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <h3 className="font-display font-semibold text-base text-white leading-snug line-clamp-2 group-hover:text-[#F8E28B] transition-colors">
            {video.title}
          </h3>
          {video.description && (
            <p className="text-xs sm:text-sm text-slate-400 line-clamp-2 leading-relaxed">
              {video.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/8">
          <span className="inline-flex items-center gap-1.5 truncate">
            <User className="w-3.5 h-3.5 text-[#ECC94B] shrink-0" />
            <span className="truncate">{video.host || 'New Birth TV'}</span>
          </span>
          {video.date && <span className="shrink-0 ml-2">{video.date}</span>}
        </div>
      </div>
    </article>
  );
}
