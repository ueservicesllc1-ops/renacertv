export const DAYS_OF_WEEK = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

export const VIDEO_CATEGORIES = [
  'Todos',
  'Prédicas',
  'Alabanza',
  'Familia',
  'Juventud',
  'Estudios Bíblicos',
  'Noticias',
];

export const AUDIO_CATEGORIES = [
  'Todos',
  'Devocionales',
  'Prédicas',
  'Adoración',
  'Podcast',
];

export const PHOTO_ALBUMS = [
  'Todos',
  'Cultos',
  'Eventos',
  'Estudio TV',
  'Comunidad',
  'Misiones',
];

export const defaultSettings = {
  channelName: 'New Birth TV (NBTV)',
  tagline: 'Televisión Cristiana Online • Luz, Esperanza y Verdad',
  liveStreamUrl: '',
  liveStreamTitle: 'Señal en Vivo — New Birth TV (NBTV)',
  isLiveActive: true,
  whatsapp: '+1 (809) 555-0194',
  phone: '+1 (809) 555-0100',
  email: 'contacto@newbirthtv.org',
  prayerEmail: 'oracion@newbirthtv.org',
  address: 'Av. Esperanza #124, Suite 300, Ciudad Central',
  facebook: 'https://facebook.com',
  instagram: 'https://instagram.com',
  youtube: 'https://youtube.com',
  tiktok: 'https://tiktok.com',
  b2PublicBaseUrl: 'https://f005.backblazeb2.com/file/renacertv',
};

export const seedHeroSlides = [
  {
    id: 'hero-1',
    badge: 'TRANSMISIÓN EN VIVO 24/7',
    title: 'Una señal que transforma vidas',
    highlight: 'con esperanza',
    subtitle:
      'Programación cristiana informativa, enseñanzas bíblicas, alabanza, familia y cobertura especial desde nuestros estudios para todo el mundo.',
    primaryCta: 'Ver señal en vivo',
    primaryAction: 'live',
    secondaryCta: 'Explorar programas',
    secondaryLink: '/programas',
    videoUrl: '/videos/hero-renacer.mp4',
    imageUrl: '/images/hero-studio.jpg',
    order: 1,
    active: true,
  },
  {
    id: 'hero-2',
    badge: 'CONGRESO ANUAL DE ADORACIÓN',
    title: 'Noches de Gloria y',
    highlight: 'Renovación',
    subtitle:
      'Revive los mejores momentos de nuestros cultos especiales, conferencias y transmisiones en YouTube desde cualquier dispositivo.',
    primaryCta: 'Ver galería de videos',
    primaryAction: 'link',
    primaryLink: '/programas',
    secondaryCta: 'Ver galería de fotos',
    secondaryLink: '/galeria',
    imageUrl: '/images/worship-event.jpg',
    order: 2,
    active: true,
  },
  {
    id: 'hero-3',
    badge: 'AUDIOS & DEVOCIONALES',
    title: 'Palabra diaria para',
    highlight: 'tu caminar',
    subtitle:
      'Escucha nuestros devocionales matutinos, prédicas y podcasts almacenados en alta calidad para acompañarte donde vayas.',
    primaryCta: 'Escuchar audios',
    primaryAction: 'link',
    primaryLink: '/audios',
    secondaryCta: 'Ver horarios',
    secondaryLink: '/horarios',
    imageUrl: '/images/audio-studio.jpg',
    order: 3,
    active: true,
  },
];

// Nota: Los IDs de YouTube se pueden editar fácilmente desde el panel /admin.
// Estos videos sirven como demostración lista para reemplazar con tu canal oficial de YouTube.
export const seedVideos = [
  {
    id: 'vid-1',
    title: 'El Poder de un Nuevo Comienzo — Mensaje Dominical',
    description:
      'Una reflexión profunda sobre cómo la gracia de Dios restaura los sueños y abre caminos nuevos incluso en medio de la tormenta.',
    youtubeUrl: 'https://www.youtube.com/watch?v=5qap5aO4i9A',
    category: 'Prédicas',
    host: 'Pr. Daniel Morales',
    date: '2026-12-20',
    duration: '48:15',
    thumbnailUrl: '/images/hero-studio.jpg',
    featured: true,
    source: 'youtube',
  },
  {
    id: 'vid-2',
    title: 'Noche de Alabanza y Adoración — En Vivo desde NBTV',
    description:
      'Un tiempo especial de música, adoración congregacional y oración por las familias y las naciones.',
    youtubeUrl: 'https://www.youtube.com/watch?v=DWcJFNfaw9c',
    category: 'Alabanza',
    host: 'Ministerio NBTV Worship',
    date: '2026-12-18',
    duration: '1:02:40',
    thumbnailUrl: '/images/worship-event.jpg',
    featured: true,
    source: 'youtube',
  },
  {
    id: 'vid-3',
    title: 'Construyendo Hogares Firmes sobre la Roca',
    description:
      'Principios bíblicos prácticos para fortalecer el matrimonio, la comunicación y la crianza con amor y sabiduría.',
    youtubeUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
    category: 'Familia',
    host: 'Dra. Elena Vargas',
    date: '2026-12-15',
    duration: '36:20',
    thumbnailUrl: '/images/hero-studio.jpg',
    featured: true,
    source: 'youtube',
  },
  {
    id: 'vid-4',
    title: 'Generación con Propósito — Especial de Juventud',
    description:
      'Conversatorio abierto con jóvenes líderes sobre identidad, fe en la era digital y servicio comunitario.',
    youtubeUrl: 'https://www.youtube.com/watch?v=lTRiuFIWV54',
    category: 'Juventud',
    host: 'Equipo Impacto Joven',
    date: '2026-12-12',
    duration: '42:10',
    thumbnailUrl: '/images/worship-event.jpg',
    featured: false,
    source: 'youtube',
  },
  {
    id: 'vid-5',
    title: 'Estudio Bíblico: Los Salmos de Confianza (Salmo 23 y 91)',
    description:
      'Análisis verso por verso de los salmos que han brindado paz y fortaleza al pueblo de Dios por generaciones.',
    youtubeUrl: 'https://www.youtube.com/watch?v=4xDzrJKXOOY',
    category: 'Estudios Bíblicos',
    host: 'Pr. Andrés Castillo',
    date: '2026-12-10',
    duration: '51:05',
    thumbnailUrl: '/images/audio-studio.jpg',
    featured: false,
    source: 'youtube',
  },
  {
    id: 'vid-6',
    title: 'NBTV Noticias — Edición Semanal Comunitaria',
    description:
      'Resumen informativo de actividades misioneras, jornadas médicas gratuitas y testimonios locales.',
    youtubeUrl: 'https://www.youtube.com/watch?v=kgx4WGK0oNU',
    category: 'Noticias',
    host: 'Periodista Sofía Herrera',
    date: '2026-12-08',
    duration: '28:50',
    thumbnailUrl: '/images/hero-studio.jpg',
    featured: false,
    source: 'youtube',
  },
];

export const seedAudios = [
  {
    id: 'aud-1',
    title: 'Devocional Matutino: Fe que vence el temor',
    artist: 'Pr. Daniel Morales',
    category: 'Devocionales',
    duration: '08:42',
    date: '2026-12-24',
    description:
      'Comienza tu mañana declarando la fidelidad de Dios con este breve mensaje de aliento y oración.',
    audioUrl: '',
    isDemo: true,
    coverUrl: '/images/audio-studio.jpg',
    sizeLabel: '8.2 MB',
  },
  {
    id: 'aud-2',
    title: 'Paz en medio de la tormenta — Serie Esperanza',
    artist: 'Pastora Carmen León',
    category: 'Prédicas',
    duration: '34:18',
    date: '2026-12-21',
    description:
      'Enseñanza grabada desde el estudio central de New Birth TV sobre descansar en las promesas bíblicas.',
    audioUrl: '',
    isDemo: true,
    coverUrl: '/images/hero-studio.jpg',
    sizeLabel: '31.5 MB',
  },
  {
    id: 'aud-3',
    title: 'Momento de Adoración Instrumental',
    artist: 'NBTV Worship',
    category: 'Adoración',
    duration: '15:20',
    date: '2026-12-19',
    description:
      'Música instrumental suave ideal para tus tiempos de lectura bíblica, oración y reflexión personal.',
    audioUrl: '',
    isDemo: true,
    coverUrl: '/images/worship-event.jpg',
    sizeLabel: '14.4 MB',
  },
  {
    id: 'aud-4',
    title: 'Podcast Familia Viva — Comunicación con Amor',
    artist: 'Dra. Elena Vargas',
    category: 'Podcast',
    duration: '26:05',
    date: '2026-12-16',
    description:
      'Consejos prácticos para escuchar activamente y resolver conflictos cotidianos en el hogar.',
    audioUrl: '',
    isDemo: true,
    coverUrl: '/images/audio-studio.jpg',
    sizeLabel: '24.1 MB',
  },
  {
    id: 'aud-5',
    title: 'Devocional Nocturno: Descanso y Gratitud',
    artist: 'Pr. Andrés Castillo',
    category: 'Devocionales',
    duration: '07:15',
    date: '2026-12-14',
    description:
      'Cierra el día entregando tus cargas en oración y dando gracias por cada bendición recibida.',
    audioUrl: '',
    isDemo: true,
    coverUrl: '/images/hero-studio.jpg',
    sizeLabel: '6.8 MB',
  },
];

export const seedPhotos = [
  {
    id: 'pho-1',
    title: 'Set Principal de Transmisión New Birth TV',
    album: 'Estudio TV',
    date: '2026-12-19',
    caption: 'Nuestro estudio principal listo para la transmisión dominical en alta definición.',
    imageUrl: '/images/hero-studio.jpg',
  },
  {
    id: 'pho-2',
    title: 'Noche de Adoración y Alabanza',
    album: 'Cultos',
    date: '2026-12-15',
    caption: 'Cientos de familias reunidas levantando una sola voz en gratitud.',
    imageUrl: '/images/worship-event.jpg',
  },
  {
    id: 'pho-3',
    title: 'Cabina de Audio y Devocionales',
    album: 'Estudio TV',
    date: '2026-12-12',
    caption: 'Grabando la nueva temporada de podcasts y mensajes diarios.',
    imageUrl: '/images/audio-studio.jpg',
  },
  {
    id: 'pho-4',
    title: 'Concierto Especial de Fin de Año',
    album: 'Eventos',
    date: '2026-12-10',
    caption: 'Un momento inolvidable de unidad y celebración cristiana.',
    imageUrl: '/images/worship-event.jpg',
  },
  {
    id: 'pho-5',
    title: 'Producción del Programa Informativo',
    album: 'Comunidad',
    date: '2026-12-06',
    caption: 'Preparando noticias edificantes y testimonios reales de nuestra ciudad.',
    imageUrl: '/images/hero-studio.jpg',
  },
  {
    id: 'pho-6',
    title: 'Grabación de Serie de Estudios Bíblicos',
    album: 'Misiones',
    date: '2026-12-02',
    caption: 'Contenido preparado para alcanzar comunidades dentro y fuera del país.',
    imageUrl: '/images/audio-studio.jpg',
  },
];

export const seedSchedule = [
  // Lunes
  { id: 'sch-1', day: 'Lunes', startTime: '06:00', endTime: '07:00', title: 'Despierta con Fe', host: 'Pr. Daniel Morales', category: 'Devocional', description: 'Inicia el día con oración, lectura bíblica y alabanza.' },
  { id: 'sch-2', day: 'Lunes', startTime: '09:00', endTime: '10:30', title: 'Hogar & Familia', host: 'Dra. Elena Vargas', category: 'Familia', description: 'Consejos prácticos para la vida familiar y el matrimonio.' },
  { id: 'sch-3', day: 'Lunes', startTime: '12:00', endTime: '13:00', title: 'NBTV Noticias', host: 'Sofía Herrera', category: 'Noticias', description: 'Actualidad informativa con enfoque de valores.' },
  { id: 'sch-4', day: 'Lunes', startTime: '18:00', endTime: '19:30', title: 'Palabra que Edifica', host: 'Pr. Andrés Castillo', category: 'Estudio Bíblico', description: 'Enseñanza expositiva de las Escrituras.' },
  { id: 'sch-5', day: 'Lunes', startTime: '20:30', endTime: '22:00', title: 'Noche de Oración', host: 'Equipo Pastoral', category: 'Oración', description: 'Intercedemos en vivo por cada petición enviada.' },
  // Martes
  { id: 'sch-6', day: 'Martes', startTime: '06:00', endTime: '07:00', title: 'Despierta con Fe', host: 'Pr. Daniel Morales', category: 'Devocional', description: 'Devocional matutino en vivo.' },
  { id: 'sch-7', day: 'Martes', startTime: '10:00', endTime: '11:30', title: 'Mujeres de Propósito', host: 'Pastora Carmen León', category: 'Familia', description: 'Inspiración, testimonios y fortaleza espiritual.' },
  { id: 'sch-8', day: 'Martes', startTime: '15:00', endTime: '16:30', title: 'Melodías del Cielo', host: 'NBTV Worship', category: 'Alabanza', description: 'Bloque musical con la mejor adoración contemporánea.' },
  { id: 'sch-9', day: 'Martes', startTime: '19:30', endTime: '21:00', title: 'Estudio Bíblico Profundo', host: 'Pr. Andrés Castillo', category: 'Estudio Bíblico', description: 'Recorrido por libros clave del Nuevo Testamento.' },
  // Miércoles
  { id: 'sch-10', day: 'Miércoles', startTime: '06:00', endTime: '07:00', title: 'Despierta con Fe', host: 'Pr. Daniel Morales', category: 'Devocional', description: 'Oración matutina y promesa del día.' },
  { id: 'sch-11', day: 'Miércoles', startTime: '12:00', endTime: '13:00', title: 'NBTV Noticias', host: 'Sofía Herrera', category: 'Noticias', description: 'Resumen de la mitad de semana.' },
  { id: 'sch-12', day: 'Miércoles', startTime: '19:00', endTime: '21:00', title: 'Servicio de Mitad de Semana', host: 'Congregación Central', category: 'Culto', description: 'Transmisión en vivo de alabanza y predicación.' },
  // Jueves
  { id: 'sch-13', day: 'Jueves', startTime: '06:00', endTime: '07:00', title: 'Despierta con Fe', host: 'Pr. Daniel Morales', category: 'Devocional', description: 'Inicia tu jueves con propósito y paz.' },
  { id: 'sch-14', day: 'Jueves', startTime: '11:00', endTime: '12:00', title: 'Salud & Bienestar Integral', host: 'Invitados Especiales', category: 'Informativo', description: 'Cuidando mente, cuerpo y espíritu.' },
  { id: 'sch-15', day: 'Jueves', startTime: '17:00', endTime: '18:30', title: 'Impacto Joven', host: 'Equipo Juventud', category: 'Juventud', description: 'Charlas dinámicas, música y temas actuales para jóvenes.' },
  { id: 'sch-16', day: 'Jueves', startTime: '20:00', endTime: '21:30', title: 'Clamor por las Familias', host: 'Pastora Carmen León', category: 'Oración', description: 'Programa especial de oración e intercesión.' },
  // Viernes
  { id: 'sch-17', day: 'Viernes', startTime: '06:00', endTime: '07:00', title: 'Despierta con Fe', host: 'Pr. Daniel Morales', category: 'Devocional', description: 'Palabra de aliento para cerrar la semana laboral.' },
  { id: 'sch-18', day: 'Viernes', startTime: '12:00', endTime: '13:00', title: 'NBTV Noticias', host: 'Sofía Herrera', category: 'Noticias', description: 'Edición especial de cierre de semana.' },
  { id: 'sch-19', day: 'Viernes', startTime: '19:30', endTime: '21:30', title: 'Noche de Alabanza y Testimonios', host: 'NBTV Worship', category: 'Alabanza', description: 'Música en vivo e historias reales de transformación.' },
  // Sábado
  { id: 'sch-20', day: 'Sábado', startTime: '08:00', endTime: '09:30', title: 'NBTV Kids', host: 'Ministerio Infantil', category: 'Infantil', description: 'Historias bíblicas, canciones y valores para los más pequeños.' },
  { id: 'sch-21', day: 'Sábado', startTime: '11:00', endTime: '12:30', title: 'Sembrando Esperanza (Misiones)', host: 'Equipo Misionero', category: 'Comunidad', description: 'Reportajes de labor social y evangelismo.' },
  { id: 'sch-22', day: 'Sábado', startTime: '16:00', endTime: '18:00', title: 'Maratón de Programas Destacados', host: 'New Birth TV', category: 'Especial', description: 'Repetición de las mejores enseñanzas de la semana.' },
  // Domingo
  { id: 'sch-23', day: 'Domingo', startTime: '08:00', endTime: '09:30', title: 'Mañana de Gratitud', host: 'Pr. Andrés Castillo', category: 'Devocional', description: 'Preparando el corazón para el día del Señor.' },
  { id: 'sch-24', day: 'Domingo', startTime: '10:00', endTime: '12:30', title: 'Culto Dominical en Vivo', host: 'Pr. Daniel Morales', category: 'Culto', description: 'Nuestra transmisión central de adoración y palabra.' },
  { id: 'sch-25', day: 'Domingo', startTime: '18:00', endTime: '20:00', title: 'Edición Especial de Adoración', host: 'NBTV Worship', category: 'Alabanza', description: 'Cerramos la semana exaltando el nombre de Dios.' },
];

export const seedMessages = [
  {
    id: 'msg-1',
    type: 'oracion',
    name: 'María Fernanda Ruiz',
    email: 'maria@ejemplo.com',
    phone: '',
    subject: 'Oración por salud familiar',
    message: 'Pido oración por la pronta recuperación de mi padre y paz para toda nuestra familia.',
    status: 'pendiente',
    createdAt: '2026-12-23T14:20:00Z',
  },
  {
    id: 'msg-2',
    type: 'contacto',
    name: 'Carlos Mendoza',
    email: 'carlos@ejemplo.com',
    phone: '+1 809 555 2233',
    subject: 'Información sobre transmisiones especiales',
    message: 'Saludos, nos gustaría conocer cómo compartir un evento comunitario en NBTV Noticias.',
    status: 'pendiente',
    createdAt: '2026-12-22T09:10:00Z',
  },
];
