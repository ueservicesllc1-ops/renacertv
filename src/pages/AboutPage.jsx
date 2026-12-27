import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Eye, Heart, ShieldCheck, Tv, Users, Globe, Sparkles } from 'lucide-react';
import RenacerLogo from '../components/RenacerLogo';

const values = [
  {
    icon: Heart,
    title: 'Amor y Servicio',
    desc: 'Servimos a las familias y comunidades con compasión, reflejando el corazón de Jesucristo en cada transmisión.',
  },
  {
    icon: ShieldCheck,
    title: 'Verdad Bíblica',
    desc: 'Cada enseñanza, noticia y espacio educativo se fundamenta con integridad en las Sagradas Escrituras.',
  },
  {
    icon: Sparkles,
    title: 'Excelencia Creativa',
    desc: 'Utilizamos tecnología moderna de audio, video y streaming para entregar un mensaje claro y digno.',
  },
  {
    icon: Globe,
    title: 'Alcance Global',
    desc: 'Conectamos a creyentes y familias en todo el mundo a través de nuestra señal digital, YouTube y audio en la nube.',
  },
];

const team = [
  { name: 'Pr. Daniel Morales', role: 'Director General & Pastor', bio: 'Lidera la visión espiritual y editorial del canal con más de 15 años de ministerio.' },
  { name: 'Pastora Carmen León', role: 'Dirección de Familia & Oración', bio: 'Coordina los espacios de intercesión, consejería familiar y apoyo comunitario.' },
  { name: 'Sofía Herrera', role: 'Producción Informativa', bio: 'Periodista dedicada a difundir noticias edificantes y testimonios reales de fe.' },
  { name: 'Pr. Andrés Castillo', role: 'Estudios Bíblicos & Contenidos', bio: 'Responsable de las series de enseñanza expositiva y devocionales diarios.' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#050D1E] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Hero intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ECC94B]">
              <Tv className="w-4 h-4" />
              Quiénes Somos
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white leading-tight">
              Una voz de <span className="gold-gradient-text">fe y verdad</span> en la televisión digital
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              <strong>New Birth TV (NBTV)</strong> nació con el sueño de llevar un mensaje cristiano renovador, informativo y relevante a cada hogar. A través de transmisiones en vivo, programas en YouTube, devocionales en audio y cobertura comunitaria, acompañamos el crecimiento espiritual de miles de personas.
            </p>
            <div className="pt-2">
              <RenacerLogo size="md" showTagline />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden border border-[#D4AF37]/30 shadow-[0_24px_70px_rgba(0,0,0,0.5)]">
              <img
                src="/images/hero-studio.jpg"
                alt="Estudio New Birth TV"
                className="w-full h-80 sm:h-96 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050D1E]/90 via-transparent to-transparent flex items-end p-6">
                <p className="text-sm font-medium text-[#F8E28B]">
                  “Porque donde está tu tesoro, allí estará también tu corazón.” — Mateo 6:21
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Misión y Visión */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-card-gold rounded-3xl p-8 space-y-3">
            <div className="w-12 h-12 rounded-2xl gold-gradient-bg text-[#050D1E] flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-2xl text-white">Nuestra Misión</h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Proclamar el evangelio de Jesucristo con excelencia audiovisual, brindando información veraz, enseñanza bíblica sana, música que edifica y espacios de oración que restauren corazones y familias.
            </p>
          </div>
          <div className="glass-card-gold rounded-3xl p-8 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#15346E] border border-[#3B82F6]/45 text-[#ECC94B] flex items-center justify-center">
              <Eye className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-2xl text-white">Nuestra Visión</h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Ser un canal cristiano referente en Latinoamérica y el mundo de habla hispana, reconocido por su contenido esperanzador, innovación tecnológica y compromiso real con el servicio a la comunidad.
            </p>
          </div>
        </div>

        {/* Valores */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ECC94B]">
              Principios que nos guían
            </p>
            <h2 className="font-display font-bold text-3xl text-white">
              Nuestros <span className="gold-gradient-text">Valores</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass-card rounded-2xl p-6 space-y-3 hover:border-[#D4AF37]/40 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-[#15346E]/70 border border-[#D4AF37]/30 flex items-center justify-center text-[#ECC94B]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-lg text-white">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Equipo */}
        <div>
          <div className="flex items-center gap-3 mb-8">
            <Users className="w-6 h-6 text-[#ECC94B]" />
            <h2 className="font-display font-bold text-3xl text-white">
              Equipo y <span className="gold-gradient-text">Liderazgo</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {team.map((member) => (
              <div key={member.name} className="glass-card rounded-2xl p-6 space-y-3 text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#0E244F] border-2 border-[#D4AF37]/60 flex items-center justify-center font-display font-bold text-xl text-[#F8E28B]">
                  {member.name
                    .split(' ')
                    .filter((w) => !w.includes('.'))
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')}
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-white">{member.name}</h3>
                  <p className="text-xs font-medium text-[#ECC94B] mt-0.5">{member.role}</p>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center pt-4">
          <Link
            to="/contacto"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-bold text-[#050D1E] gold-gradient-bg shadow-[0_8px_28px_rgba(212,175,55,0.35)]"
          >
            Únete a nuestra familia • Contáctanos
          </Link>
        </div>
      </div>
    </div>
  );
}
