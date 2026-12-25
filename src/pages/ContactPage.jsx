import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Heart,
  Send,
  CheckCircle2,
  Youtube,
  Facebook,
  Instagram,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitPublicMessage } from '../lib/firestoreService';

export default function ContactPage() {
  const { settings } = useApp();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'oracion' ? 'oracion' : 'contacto';
  const [tab, setTab] = useState(initialTab);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const param = searchParams.get('tab');
    if (param === 'oracion' || param === 'contacto') setTab(param);
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await submitPublicMessage({
        type: tab,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject:
          form.subject.trim() ||
          (tab === 'oracion' ? 'Petición de oración' : 'Consulta general'),
        message: form.message.trim(),
      });
      setFeedback({
        type: 'success',
        text:
          res.storedIn === 'firestore'
            ? tab === 'oracion'
              ? '¡Tu petición de oración fue recibida! Nuestro equipo estará orando por ti.'
              : '¡Mensaje enviado correctamente! Nos pondremos en contacto contigo muy pronto.'
            : '¡Mensaje recibido localmente! (Activa las reglas de Firestore para sincronizarlo en la nube.)',
      });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Ocurrió un error al enviar tu mensaje. Intenta nuevamente.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDigits = (settings.whatsapp || '').replace(/\D/g, '');

  return (
    <div className="min-h-screen bg-[#050D1E] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-2 max-w-2xl mb-10">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ECC94B]">
            <Mail className="w-4 h-4" />
            Estamos para escucharte
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight">
            Contacto & <span className="gold-gradient-text">Oración</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400">
            Envíanos tu petición de oración, consulta sobre programación o propuesta de colaboración comunitaria.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact info cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="glass-card-gold rounded-2xl p-6 space-y-5">
              <h2 className="font-display font-bold text-xl text-white">Canales de Atención</h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#15346E]/80 border border-[#D4AF37]/30 flex items-center justify-center text-[#ECC94B] shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Dirección</p>
                    <p className="text-slate-300 mt-0.5">{settings.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#15346E]/80 border border-[#D4AF37]/30 flex items-center justify-center text-[#ECC94B] shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Teléfono</p>
                    <p className="text-slate-300 mt-0.5">{settings.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#15346E]/80 border border-[#D4AF37]/30 flex items-center justify-center text-[#ECC94B] shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Correos</p>
                    <p className="text-slate-300 mt-0.5">{settings.email}</p>
                    {settings.prayerEmail && (
                      <p className="text-[#F8E28B] text-xs mt-0.5">
                        Oración: {settings.prayerEmail}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {whatsappDigits && (
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-[#050D1E] gold-gradient-bg transition-transform active:scale-95"
                >
                  <MessageCircle className="w-4 h-4" />
                  Escribir por WhatsApp
                </a>
              )}
            </div>

            <div className="glass-card rounded-2xl p-6 space-y-3">
              <h3 className="font-display font-semibold text-base text-white">Síguenos en redes</h3>
              <div className="flex flex-wrap gap-2.5">
                {[
                  { icon: Youtube, label: 'YouTube', href: settings.youtube },
                  { icon: Facebook, label: 'Facebook', href: settings.facebook },
                  { icon: Instagram, label: 'Instagram', href: settings.instagram },
                ].map(({ icon: Icon, label, href }) => (
                  <a
                    key={label}
                    href={href || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-white/5 border border-white/10 text-slate-200 hover:text-[#F8E28B] hover:border-[#D4AF37]/40 transition-colors"
                  >
                    <Icon className="w-4 h-4 text-[#ECC94B]" />
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <div className="glass-card rounded-3xl p-6 sm:p-8 border border-white/10">
              {/* Dual tab */}
              <div className="inline-flex items-center p-1 rounded-full bg-[#040A18] border border-white/10 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setTab('contacto');
                    setFeedback(null);
                  }}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    tab === 'contacto' ? 'gold-gradient-bg text-[#050D1E]' : 'text-slate-300'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  Mensaje General
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('oracion');
                    setFeedback(null);
                  }}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    tab === 'oracion' ? 'gold-gradient-bg text-[#050D1E]' : 'text-slate-300'
                  }`}
                >
                  <Heart className="w-4 h-4" />
                  Petición de Oración
                </button>
              </div>

              {feedback && (
                <div
                  className={`mb-6 rounded-xl p-4 flex items-start gap-3 text-sm ${
                    feedback.type === 'success'
                      ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-200'
                      : 'bg-red-500/15 border border-red-400/35 text-red-200'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{feedback.text}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300">Nombre completo *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Tu nombre"
                      className="w-full px-4 py-3 rounded-xl bg-[#040A18]/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]/60"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300">Correo electrónico</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="correo@ejemplo.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#040A18]/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]/60"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300">Teléfono / WhatsApp</label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="Opcional"
                      className="w-full px-4 py-3 rounded-xl bg-[#040A18]/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]/60"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300">
                      {tab === 'oracion' ? 'Motivo principal' : 'Asunto'}
                    </label>
                    <input
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder={
                        tab === 'oracion' ? 'Ej. Salud, familia, trabajo...' : 'Ej. Información'
                      }
                      className="w-full px-4 py-3 rounded-xl bg-[#040A18]/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]/60"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    {tab === 'oracion' ? 'Tu petición de oración *' : 'Tu mensaje *'}
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder={
                      tab === 'oracion'
                        ? 'Comparte cómo podemos orar por ti o tu familia...'
                        : 'Escribe tu mensaje aquí...'
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#040A18]/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]/60 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold text-[#050D1E] gold-gradient-bg shadow-[0_8px_24px_rgba(212,175,55,0.3)] disabled:opacity-60 cursor-pointer transition-transform active:scale-95"
                >
                  <Send className="w-4 h-4" />
                  {submitting
                    ? 'Enviando...'
                    : tab === 'oracion'
                      ? 'Enviar petición de oración'
                      : 'Enviar mensaje'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
