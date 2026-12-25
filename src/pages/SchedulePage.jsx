import React, { useMemo, useState } from 'react';
import { Calendar, Clock, User, Radio, LayoutList, CalendarDays } from 'lucide-react';
import { useApp, getCurrentSpanishDay } from '../context/AppContext';
import { DAYS_OF_WEEK } from '../data/seedData';

function toMins(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export default function SchedulePage() {
  const { schedule, setLiveOpen } = useApp();
  const today = getCurrentSpanishDay();
  const [selectedDay, setSelectedDay] = useState(today);
  const [viewMode, setViewMode] = useState('day'); // 'day' | 'week'

  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();

  const dayPrograms = useMemo(
    () =>
      schedule
        .filter((item) => item.day === selectedDay)
        .sort((a, b) => toMins(a.startTime) - toMins(b.startTime)),
    [schedule, selectedDay]
  );

  return (
    <div className="min-h-screen bg-[#050D1E] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ECC94B]">
              <Calendar className="w-4 h-4" />
              Parrilla de Programación
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight">
              Horarios de <span className="gold-gradient-text">Transmisión</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-400">
              Consulta nuestros programas diarios y especiales de la semana. Hoy es{' '}
              <strong className="text-[#F8E28B]">{today}</strong>.
            </p>
          </div>

          <div className="inline-flex items-center rounded-full p-1 bg-[#091734] border border-white/10 self-start">
            <button
              onClick={() => setViewMode('day')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'day' ? 'gold-gradient-bg text-[#050D1E]' : 'text-slate-300'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              Por día
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'week' ? 'gold-gradient-bg text-[#050D1E]' : 'text-slate-300'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Semana
            </button>
          </div>
        </div>

        {viewMode === 'day' ? (
          <>
            {/* Day pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8">
              {DAYS_OF_WEEK.map((day) => {
                const isToday = day === today;
                const isActive = day === selectedDay;
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                      isActive
                        ? 'gold-gradient-bg text-[#050D1E] shadow-[0_6px_20px_rgba(212,175,55,0.3)]'
                        : 'bg-[#091734]/80 text-slate-300 border border-white/10 hover:border-[#D4AF37]/40 hover:text-white'
                    }`}
                  >
                    {day}
                    {isToday && (
                      <span
                        className={`text-[9px] uppercase px-1.5 py-0.5 rounded-full font-bold ${
                          isActive ? 'bg-[#050D1E]/20 text-[#050D1E]' : 'bg-[#D4AF37]/20 text-[#F8E28B]'
                        }`}
                      >
                        Hoy
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Schedule list */}
            <div className="space-y-4">
              {dayPrograms.length ? (
                dayPrograms.map((item) => {
                  const isNow =
                    selectedDay === today &&
                    currentMins >= toMins(item.startTime) &&
                    currentMins < toMins(item.endTime);

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 transition-all border ${
                        isNow
                          ? 'bg-[#15346E]/55 border-[#D4AF37]/60 shadow-[0_12px_36px_rgba(0,0,0,0.4)]'
                          : 'glass-card hover:border-[#D4AF37]/35'
                      }`}
                    >
                      {/* Time column */}
                      <div className="sm:w-40 shrink-0">
                        <div className="inline-flex items-center gap-1.5 text-base sm:text-lg font-display font-bold text-[#F8E28B] tabular-nums">
                          <Clock className="w-4 h-4 text-[#ECC94B]" />
                          {item.startTime} – {item.endTime}
                        </div>
                        {isNow && (
                          <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-600/20 text-red-400 border border-red-500/40">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-live-dot" />
                            Al aire ahora
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#0E244F] text-blue-200 border border-blue-400/25">
                            {item.category}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-lg sm:text-xl text-white">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="text-sm text-slate-300">{item.description}</p>
                        )}
                        {item.host && (
                          <p className="text-xs text-slate-400 inline-flex items-center gap-1.5 pt-1">
                            <User className="w-3.5 h-3.5 text-[#ECC94B]" />
                            {item.host}
                          </p>
                        )}
                      </div>

                      {/* CTA */}
                      {isNow && (
                        <button
                          onClick={() => setLiveOpen(true)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-[#050D1E] gold-gradient-bg shrink-0 cursor-pointer self-start sm:self-center"
                        >
                          <Radio className="w-3.5 h-3.5" />
                          Ver en vivo
                        </button>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="glass-card rounded-2xl p-12 text-center text-slate-400">
                  No hay programas cargados para el día {selectedDay}.
                </div>
              )}
            </div>
          </>
        ) : (
          /* Weekly overview */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {DAYS_OF_WEEK.map((day) => {
              const items = schedule
                .filter((s) => s.day === day)
                .sort((a, b) => toMins(a.startTime) - toMins(b.startTime));
              const isToday = day === today;
              return (
                <div
                  key={day}
                  className={`rounded-2xl p-5 border ${
                    isToday ? 'glass-card-gold' : 'glass-card'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                    <h3 className="font-display font-bold text-lg text-white">{day}</h3>
                    {isToday && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#D4AF37]/20 text-[#F8E28B] border border-[#D4AF37]/40">
                        Hoy
                      </span>
                    )}
                  </div>
                  <ul className="space-y-3">
                    {items.map((item) => (
                      <li key={item.id} className="text-sm border-l-2 border-[#D4AF37]/50 pl-3">
                        <p className="text-xs font-semibold text-[#ECC94B] tabular-nums">
                          {item.startTime} – {item.endTime}
                        </p>
                        <p className="font-semibold text-white">{item.title}</p>
                        <p className="text-xs text-slate-400">{item.host}</p>
                      </li>
                    ))}
                    {!items.length && (
                      <li className="text-xs text-slate-500">Programación especial continua.</li>
                    )}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
