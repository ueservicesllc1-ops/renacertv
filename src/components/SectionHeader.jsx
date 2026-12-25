import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeader({ eyebrow, title, highlight, subtitle, actionTo, actionLabel }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
      <div className="space-y-2 max-w-2xl">
        {eyebrow && (
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ECC94B]">
            <span className="w-6 h-[2px] rounded-full bg-gradient-to-r from-[#D4AF37] to-transparent" />
            {eyebrow}
          </p>
        )}
        <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
          {title} {highlight && <span className="gold-gradient-text">{highlight}</span>}
        </h2>
        {subtitle && <p className="text-sm sm:text-base text-slate-400 leading-relaxed">{subtitle}</p>}
      </div>
      {actionTo && actionLabel && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#F8E28B] hover:text-white transition-colors shrink-0 group"
        >
          {actionLabel}
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
