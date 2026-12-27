import React, { useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  ShieldCheck,
  LogOut,
  Tv,
  Headphones,
  Image as ImageIcon,
  Calendar,
  Mail,
  Settings,
  Sparkles,
  Plus,
  Trash2,
  Database,
  Upload,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Layers,
} from 'lucide-react';
import {
  auth,
  firebaseProjectId,
  googleProvider,
  ADMIN_EMAILS,
  isAuthorizedAdmin,
} from '../lib/firebase';
import {
  COLLECTIONS,
  createDocument,
  removeDocument,
  saveChannelSettings,
  seedFirestoreDatabase,
  fetchMessages,
  updateDocument,
} from '../lib/firestoreService';
import { extractYouTubeId, getYouTubeThumbnail } from '../lib/youtube';
import { isB2UploadConfigured, uploadToBackblazeB2, formatFileSize } from '../lib/backblaze';
import { useApp } from '../context/AppContext';
import {
  DAYS_OF_WEEK,
  VIDEO_CATEGORIES,
  AUDIO_CATEGORIES,
  PHOTO_ALBUMS,
} from '../data/seedData';
import RenacerLogo from '../components/RenacerLogo';

const tabs = [
  { id: 'hero', label: 'Banner Hero', icon: Layers },
  { id: 'videos', label: 'Videos', icon: Tv },
  { id: 'audios', label: 'Audios (B2)', icon: Headphones },
  { id: 'photos', label: 'Fotos (B2)', icon: ImageIcon },
  { id: 'schedule', label: 'Horarios', icon: Calendar },
  { id: 'messages', label: 'Mensajes', icon: Mail },
  { id: 'settings', label: 'Configuración', icon: Settings },
];

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#040A18]/85 border border-white/12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]/60';
const labelClass = 'block text-xs font-medium text-slate-300 mb-1';

export default function AdminPage() {
  const { heroSlides, videos, audios, photos, schedule, settings, dataSource, refreshData } = useApp();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [activeTab, setActiveTab] = useState('videos');
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [messages, setMessages] = useState([]);

  // Formularios
  const [heroForm, setHeroForm] = useState({
    badge: '',
    title: '',
    highlight: '',
    subtitle: '',
    primaryCta: 'Ver señal en vivo',
    primaryAction: 'live',
    primaryLink: '/programas',
    secondaryCta: 'Explorar programas',
    secondaryLink: '/programas',
    videoUrl: '',
    imageUrl: '/images/hero-studio.jpg',
    order: 1,
    active: true,
  });

  const [videoForm, setVideoForm] = useState({
    title: '',
    source: 'youtube',
    youtubeUrl: '',
    videoUrl: '',
    category: 'Prédicas',
    host: '',
    date: new Date().toISOString().slice(0, 10),
    duration: '',
    thumbnailUrl: '',
    description: '',
    featured: false,
  });

  const [audioForm, setAudioForm] = useState({
    title: '',
    artist: '',
    category: 'Devocionales',
    duration: '',
    date: new Date().toISOString().slice(0, 10),
    audioUrl: '',
    coverUrl: '/images/audio-studio.jpg',
    description: '',
  });

  const [photoForm, setPhotoForm] = useState({
    title: '',
    album: 'Cultos',
    date: new Date().toISOString().slice(0, 10),
    imageUrl: '',
    caption: '',
  });

  const [scheduleForm, setScheduleForm] = useState({
    day: 'Domingo',
    startTime: '10:00',
    endTime: '12:00',
    title: '',
    host: '',
    category: 'Culto',
    description: '',
  });

  const [settingsForm, setSettingsForm] = useState(settings);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u && !isAuthorizedAdmin(u)) {
        await signOut(auth);
        setUser(null);
        setLoginError(
          `Acceso denegado para ${u.email}. Solo el administrador autorizado (${ADMIN_EMAILS.join(', ')}) puede ingresar.`
        );
      } else {
        setUser(u);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (user && activeTab === 'messages') {
      fetchMessages().then((res) => setMessages(res.items));
    }
  }, [user, activeTab]);

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  const handleGoogleLogin = async () => {
    setLoginBusy(true);
    setLoginError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (!isAuthorizedAdmin(result.user)) {
        await signOut(auth);
        setLoginError(
          `Acceso denegado para ${result.user.email}. Inicia sesión con ${ADMIN_EMAILS[0]}.`
        );
      }
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setLoginError('Se cerró la ventana de Google antes de completar el acceso.');
      } else if (code === 'auth/operation-not-allowed') {
        setLoginError(
          'Activa el proveedor "Google" en Firebase Console → Authentication → Sign-in method.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setLoginError(
          'Agrega este dominio en Firebase Console → Authentication → Settings → Authorized domains.'
        );
      } else {
        setLoginError(`Error al iniciar con Google: ${err?.message || code}`);
      }
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setLoginError('Correo o contraseña incorrectos.');
      } else if (code === 'auth/user-not-found') {
        setLoginError('Usuario no encontrado. Créalo primero en Firebase Console → Authentication.');
      } else if (code === 'auth/operation-not-allowed') {
        setLoginError('Activa el proveedor "Correo electrónico/contraseña" en Firebase Console → Authentication.');
      } else {
        setLoginError(`Error de acceso: ${err?.message || code}`);
      }
    } finally {
      setLoginBusy(false);
    }
  };

  const handleB2Upload = async (file, folder, onSuccess) => {
    if (!file) return;
    setUploading(true);
    try {
      const idToken = user ? await user.getIdToken() : undefined;
      const result = await uploadToBackblazeB2(file, folder, { idToken });
      onSuccess(result, file);
      showNotice('success', `Archivo subido a Backblaze B2 (${formatFileSize(file.size)}).`);
    } catch (err) {
      showNotice('error', err.message || 'No se pudo subir el archivo a Backblaze B2.');
    } finally {
      setUploading(false);
    }
  };

  const handleSeed = async () => {
    if (!window.confirm('¿Cargar los datos de demostración en tu Firestore real? (No duplicará registros existentes.)')) return;
    setBusy(true);
    try {
      await seedFirestoreDatabase();
      await refreshData();
      showNotice('success', '¡Datos de demostración cargados correctamente en Firestore!');
    } catch (err) {
      showNotice('error', `Error al sembrar Firestore: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (colName, id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este registro?')) return;
    setBusy(true);
    try {
      await removeDocument(colName, id);
      if (colName === COLLECTIONS.messages) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
      } else {
        await refreshData();
      }
      showNotice('success', 'Registro eliminado.');
    } catch (err) {
      showNotice('error', `No se pudo eliminar: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050D1E] flex items-center justify-center pt-20">
        <RefreshCw className="w-7 h-7 text-[#ECC94B] animate-spin" />
      </div>
    );
  }

  // Pantalla de inicio de sesión
  if (!user) {
    return (
      <div className="min-h-screen bg-[#050D1E] pt-28 pb-20 px-4 flex items-center justify-center">
        <div className="w-full max-w-md glass-card-gold rounded-3xl p-8 space-y-6">
          <div className="text-center space-y-3">
            <RenacerLogo size="md" className="justify-center" />
            <h1 className="font-display font-bold text-2xl text-white">Panel de Administración</h1>
            <p className="text-xs text-slate-400">
              Proyecto Firebase conectado: <span className="text-[#F8E28B] font-mono">{firebaseProjectId}</span>
            </p>
          </div>

          {loginError && (
            <div className="rounded-xl p-3.5 bg-red-500/15 border border-red-400/35 text-xs text-red-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          {/* Acceso principal con Google */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loginBusy}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-white text-[#050D1E] hover:bg-slate-100 transition-colors flex items-center justify-center gap-3 shadow-lg cursor-pointer disabled:opacity-60"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            {loginBusy ? 'Conectando...' : 'Iniciar sesión con Google'}
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-white/10" />
            <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-slate-400">
              o con contraseña
            </span>
            <div className="flex-grow border-t border-white/10" />
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className={labelClass}>Correo electrónico</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ueservicesllc1@gmail.com"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Contraseña</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-2.5 rounded-xl font-semibold text-xs text-[#F8E28B] border border-[#D4AF37]/40 hover:bg-[#D4AF37]/15 cursor-pointer disabled:opacity-60"
            >
              {loginBusy ? 'Ingresando...' : 'Entrar con correo y contraseña'}
            </button>
          </form>

          <div className="rounded-xl bg-[#0E244F]/45 border border-blue-400/20 p-4 text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
            <p className="font-semibold text-[#F8E28B] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Administrador autorizado:
            </p>
            <p className="font-mono text-white">{ADMIN_EMAILS[0]}</p>
            <p className="text-slate-400">
              Asegúrate de habilitar <strong>Google</strong> en <em>Firebase Console → Authentication → Sign-in method</em>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const ytPreviewId = extractYouTubeId(videoForm.youtubeUrl);

  return (
    <div className="min-h-screen bg-[#050D1E] pt-24 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header bar */}
        <div className="glass-card-gold rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display font-bold text-2xl text-white">Panel New Birth TV (NBTV)</h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  dataSource === 'firestore'
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                    : 'bg-amber-500/15 text-amber-200 border-amber-400/35'
                }`}
              >
                {dataSource === 'firestore' ? 'Firestore Activo' : 'Usando datos demo'}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  isB2UploadConfigured()
                    ? 'bg-blue-500/15 text-blue-300 border-blue-400/35'
                    : 'bg-white/10 text-slate-300 border-white/15'
                }`}
              >
                {isB2UploadConfigured() ? 'B2 Upload Activo' : 'B2 por URL directa'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Sesión iniciada como <span className="text-[#F8E28B]">{user.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleSeed}
              disabled={busy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#15346E]/80 border border-[#3B82F6]/35 text-blue-100 hover:bg-[#15346E] cursor-pointer disabled:opacity-50"
            >
              <Database className="w-3.5 h-3.5 text-[#ECC94B]" />
              Cargar datos demo a Firestore
            </button>
            <button
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white/5 border border-white/15 text-slate-200 hover:text-red-300 hover:border-red-400/40 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Salir
            </button>
          </div>
        </div>

        {/* Notice */}
        {notice && (
          <div
            className={`rounded-xl p-4 text-sm flex items-center gap-2.5 ${
              notice.type === 'success'
                ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-200'
                : 'bg-red-500/15 border border-red-400/35 text-red-200'
            }`}
          >
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === id
                  ? 'gold-gradient-bg text-[#050D1E]'
                  : 'glass-card text-slate-300 hover:border-[#D4AF37]/40 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {/* 1. BANNER HERO */}
        {activeTab === 'hero' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await createDocument(COLLECTIONS.heroSlides, {
                    ...heroForm,
                    order: Number(heroForm.order) || 1,
                  });
                  setHeroForm({ ...heroForm, badge: '', title: '', highlight: '', subtitle: '' });
                  await refreshData();
                  showNotice('success', 'Slide del Banner Hero agregado.');
                } catch (err) {
                  showNotice('error', err.message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#ECC94B]" /> Nuevo Slide Hero
              </h2>
              <div>
                <label className={labelClass}>Etiqueta superior</label>
                <input
                  value={heroForm.badge}
                  onChange={(e) => setHeroForm({ ...heroForm, badge: e.target.value })}
                  placeholder="TRANSMISIÓN EN VIVO 24/7"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Título principal *</label>
                  <input
                    required
                    value={heroForm.title}
                    onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })}
                    placeholder="Una señal que transforma"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Palabra dorada</label>
                  <input
                    value={heroForm.highlight}
                    onChange={(e) => setHeroForm({ ...heroForm, highlight: e.target.value })}
                    placeholder="con esperanza"
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Subtítulo</label>
                <textarea
                  rows={2}
                  value={heroForm.subtitle}
                  onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>URL de video de fondo MP4 (opcional)</label>
                <input
                  value={heroForm.videoUrl}
                  onChange={(e) => setHeroForm({ ...heroForm, videoUrl: e.target.value })}
                  placeholder="/videos/hero-renacer.mp4 o URL de B2"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>URL de imagen de fondo (o sube a B2)</label>
                <input
                  value={heroForm.imageUrl}
                  onChange={(e) => setHeroForm({ ...heroForm, imageUrl: e.target.value })}
                  placeholder="https://...backblazeb2.com/file/.../hero.jpg"
                  className={inputClass}
                />
                {isB2UploadConfigured() && (
                  <label className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#15346E] text-blue-100 cursor-pointer hover:bg-[#1D4ED8]">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Subiendo...' : 'Subir imagen a Backblaze B2'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleB2Upload(e.target.files?.[0], 'hero', (res) =>
                          setHeroForm((prev) => ({ ...prev, imageUrl: res.url }))
                        )
                      }
                    />
                  </label>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Acción botón principal</label>
                  <select
                    value={heroForm.primaryAction}
                    onChange={(e) => setHeroForm({ ...heroForm, primaryAction: e.target.value })}
                    className={inputClass}
                  >
                    <option value="live">Abrir Señal en Vivo</option>
                    <option value="link">Ir a una sección</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Orden</label>
                  <input
                    type="number"
                    value={heroForm.order}
                    onChange={(e) => setHeroForm({ ...heroForm, order: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy || uploading}
                className="w-full py-2.5 rounded-xl font-bold text-sm text-[#050D1E] gold-gradient-bg cursor-pointer disabled:opacity-60"
              >
                Guardar Slide
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {heroSlides.map((s) => (
                <div key={s.id} className="glass-card rounded-2xl p-4 flex items-center gap-4">
                  <img
                    src={s.imageUrl}
                    alt={s.title}
                    className="w-28 h-16 rounded-xl object-cover shrink-0 border border-white/10"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase text-[#ECC94B]">{s.badge}</p>
                    <p className="font-semibold text-white truncate">
                      {s.title} <span className="text-[#F8E28B]">{s.highlight}</span>
                    </p>
                    <p className="text-xs text-slate-400 truncate">{s.subtitle}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(COLLECTIONS.heroSlides, s.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. VIDEOS (YOUTUBE O BACKBLAZE B2) */}
        {activeTab === 'videos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  const thumb =
                    videoForm.thumbnailUrl.trim() ||
                    (videoForm.source === 'youtube' ? getYouTubeThumbnail(videoForm.youtubeUrl) : '/images/hero-studio.jpg');
                  await createDocument(COLLECTIONS.videos, {
                    ...videoForm,
                    thumbnailUrl: thumb,
                  });
                  setVideoForm({
                    ...videoForm,
                    title: '',
                    youtubeUrl: '',
                    videoUrl: '',
                    description: '',
                    thumbnailUrl: '',
                    duration: '',
                  });
                  await refreshData();
                  showNotice('success', 'Programa en video agregado correctamente.');
                } catch (err) {
                  showNotice('error', err.message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#ECC94B]" /> Agregar Video de Programa
              </h2>
              <div>
                <label className={labelClass}>Origen del video</label>
                <select
                  value={videoForm.source}
                  onChange={(e) => setVideoForm({ ...videoForm, source: e.target.value })}
                  className={inputClass}
                >
                  <option value="youtube">YouTube (recomendado para programas transmitidos)</option>
                  <option value="b2">Backblaze B2 (archivo MP4 directo)</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Título del programa *</label>
                <input
                  required
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                  placeholder="Ej. Culto Dominical — Fe y Esperanza"
                  className={inputClass}
                />
              </div>

              {videoForm.source === 'youtube' ? (
                <div>
                  <label className={labelClass}>URL o ID de YouTube *</label>
                  <input
                    required
                    value={videoForm.youtubeUrl}
                    onChange={(e) => setVideoForm({ ...videoForm, youtubeUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=... o https://youtu.be/..."
                    className={inputClass}
                  />
                  {ytPreviewId && (
                    <div className="mt-2 rounded-xl overflow-hidden border border-[#D4AF37]/30 relative aspect-video bg-black">
                      <img
                        src={getYouTubeThumbnail(ytPreviewId)}
                        alt="Vista previa YouTube"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[10px] text-emerald-300 font-semibold">
                        ID detectado: {ytPreviewId}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label className={labelClass}>URL MP4 de Backblaze B2 *</label>
                  <input
                    required
                    value={videoForm.videoUrl}
                    onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                    placeholder="https://f005.backblazeb2.com/file/tu-bucket/videos/..."
                    className={inputClass}
                  />
                  {isB2UploadConfigured() && (
                    <label className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#15346E] text-blue-100 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploading ? 'Subiendo...' : 'Subir MP4 a Backblaze B2'}
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) =>
                          handleB2Upload(e.target.files?.[0], 'videos', (res) =>
                            setVideoForm((prev) => ({ ...prev, videoUrl: res.url }))
                          )
                        }
                      />
                    </label>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Categoría</label>
                  <select
                    value={videoForm.category}
                    onChange={(e) => setVideoForm({ ...videoForm, category: e.target.value })}
                    className={inputClass}
                  >
                    {VIDEO_CATEGORIES.filter((c) => c !== 'Todos').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Duración</label>
                  <input
                    value={videoForm.duration}
                    onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                    placeholder="45:10"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Predicador / Conductor</label>
                  <input
                    value={videoForm.host}
                    onChange={(e) => setVideoForm({ ...videoForm, host: e.target.value })}
                    placeholder="Pr. Daniel Morales"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Fecha</label>
                  <input
                    type="date"
                    value={videoForm.date}
                    onChange={(e) => setVideoForm({ ...videoForm, date: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Descripción</label>
                <textarea
                  rows={2}
                  value={videoForm.description}
                  onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={busy || uploading}
                className="w-full py-2.5 rounded-xl font-bold text-sm text-[#050D1E] gold-gradient-bg cursor-pointer disabled:opacity-60"
              >
                Publicar Video
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {videos.map((v) => (
                <div key={v.id} className="glass-card rounded-2xl p-4 flex items-center gap-4">
                  <img
                    src={v.thumbnailUrl || getYouTubeThumbnail(v.youtubeUrl) || '/images/hero-studio.jpg'}
                    alt={v.title}
                    className="w-28 h-16 rounded-xl object-cover shrink-0 border border-white/10"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase text-[#ECC94B]">{v.category}</span>
                      <span className="text-[10px] text-slate-400">• {v.source === 'b2' ? 'Backblaze B2' : 'YouTube'}</span>
                    </div>
                    <p className="font-semibold text-white truncate">{v.title}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {v.host} • {v.date}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(COLLECTIONS.videos, v.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. AUDIOS (BACKBLAZE B2) */}
        {activeTab === 'audios' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await createDocument(COLLECTIONS.audios, { ...audioForm, isDemo: false });
                  setAudioForm({ ...audioForm, title: '', artist: '', audioUrl: '', duration: '', description: '' });
                  await refreshData();
                  showNotice('success', 'Audio agregado a la biblioteca.');
                } catch (err) {
                  showNotice('error', err.message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#ECC94B]" /> Agregar Audio (Backblaze B2)
              </h2>
              <div>
                <label className={labelClass}>Título *</label>
                <input
                  required
                  value={audioForm.title}
                  onChange={(e) => setAudioForm({ ...audioForm, title: e.target.value })}
                  placeholder="Devocional: Renovando tus fuerzas"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Predicador / Artista</label>
                  <input
                    value={audioForm.artist}
                    onChange={(e) => setAudioForm({ ...audioForm, artist: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Categoría</label>
                  <select
                    value={audioForm.category}
                    onChange={(e) => setAudioForm({ ...audioForm, category: e.target.value })}
                    className={inputClass}
                  >
                    {AUDIO_CATEGORIES.filter((c) => c !== 'Todos').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className={labelClass}>URL pública del audio en Backblaze B2 *</label>
                <input
                  required
                  value={audioForm.audioUrl}
                  onChange={(e) => setAudioForm({ ...audioForm, audioUrl: e.target.value })}
                  placeholder="https://f005.backblazeb2.com/file/tu-bucket/audios/devocional.mp3"
                  className={inputClass}
                />
                {isB2UploadConfigured() ? (
                  <label className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#15346E] text-blue-100 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Subiendo...' : 'Subir MP3/M4A a Backblaze B2'}
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) =>
                        handleB2Upload(e.target.files?.[0], 'audios', (res) =>
                          setAudioForm((prev) => ({ ...prev, audioUrl: res.url }))
                        )
                      }
                    />
                  </label>
                ) : (
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Tip: para subida directa de archivos desde aquí, despliega <code className="text-[#F8E28B]">worker/b2-upload-worker.js</code> y define <code className="text-[#F8E28B]">VITE_B2_UPLOAD_API_URL</code>.
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Duración</label>
                  <input
                    value={audioForm.duration}
                    onChange={(e) => setAudioForm({ ...audioForm, duration: e.target.value })}
                    placeholder="12:30"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Fecha</label>
                  <input
                    type="date"
                    value={audioForm.date}
                    onChange={(e) => setAudioForm({ ...audioForm, date: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy || uploading}
                className="w-full py-2.5 rounded-xl font-bold text-sm text-[#050D1E] gold-gradient-bg cursor-pointer disabled:opacity-60"
              >
                Publicar Audio
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {audios.map((a) => (
                <div key={a.id} className="glass-card rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#15346E]/80 flex items-center justify-center text-[#ECC94B] shrink-0">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase text-[#ECC94B]">{a.category}</p>
                    <p className="font-semibold text-white truncate">{a.title}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {a.artist} • {a.audioUrl ? 'Enlazado a B2' : 'Demo sin URL'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(COLLECTIONS.audios, a.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. FOTOS (BACKBLAZE B2) */}
        {activeTab === 'photos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await createDocument(COLLECTIONS.photos, photoForm);
                  setPhotoForm({ ...photoForm, title: '', imageUrl: '', caption: '' });
                  await refreshData();
                  showNotice('success', 'Foto agregada a la galería.');
                } catch (err) {
                  showNotice('error', err.message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#ECC94B]" /> Agregar Foto a Galería
              </h2>
              <div>
                <label className={labelClass}>Título *</label>
                <input
                  required
                  value={photoForm.title}
                  onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Álbum</label>
                  <select
                    value={photoForm.album}
                    onChange={(e) => setPhotoForm({ ...photoForm, album: e.target.value })}
                    className={inputClass}
                  >
                    {PHOTO_ALBUMS.filter((c) => c !== 'Todos').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Fecha</label>
                  <input
                    type="date"
                    value={photoForm.date}
                    onChange={(e) => setPhotoForm({ ...photoForm, date: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>URL pública en Backblaze B2 *</label>
                <input
                  required
                  value={photoForm.imageUrl}
                  onChange={(e) => setPhotoForm({ ...photoForm, imageUrl: e.target.value })}
                  placeholder="https://f005.backblazeb2.com/file/tu-bucket/fotos/..."
                  className={inputClass}
                />
                {isB2UploadConfigured() && (
                  <label className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#15346E] text-blue-100 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Subiendo...' : 'Subir foto a Backblaze B2'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleB2Upload(e.target.files?.[0], 'fotos', (res) =>
                          setPhotoForm((prev) => ({ ...prev, imageUrl: res.url }))
                        )
                      }
                    />
                  </label>
                )}
              </div>
              <div>
                <label className={labelClass}>Descripción</label>
                <textarea
                  rows={2}
                  value={photoForm.caption}
                  onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })}
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={busy || uploading}
                className="w-full py-2.5 rounded-xl font-bold text-sm text-[#050D1E] gold-gradient-bg cursor-pointer disabled:opacity-60"
              >
                Publicar Foto
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3.5 content-start">
              {photos.map((p) => (
                <div key={p.id} className="glass-card rounded-2xl overflow-hidden group relative">
                  <img src={p.imageUrl} alt={p.title} className="w-full h-32 object-cover" />
                  <div className="p-2.5">
                    <p className="text-[10px] font-bold text-[#ECC94B] uppercase">{p.album}</p>
                    <p className="text-xs font-semibold text-white truncate">{p.title}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(COLLECTIONS.photos, p.id)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-red-300 flex items-center justify-center hover:bg-red-600 hover:text-white cursor-pointer"
                    title="Eliminar"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. HORARIOS */}
        {activeTab === 'schedule' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              className="lg:col-span-4 glass-card rounded-2xl p-6 space-y-4 h-fit"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await createDocument(COLLECTIONS.schedule, scheduleForm);
                  setScheduleForm({ ...scheduleForm, title: '', host: '', description: '' });
                  await refreshData();
                  showNotice('success', 'Horario agregado.');
                } catch (err) {
                  showNotice('error', err.message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#ECC94B]" /> Nuevo Horario
              </h2>
              <div>
                <label className={labelClass}>Día</label>
                <select
                  value={scheduleForm.day}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, day: e.target.value })}
                  className={inputClass}
                >
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Inicio</label>
                  <input
                    type="time"
                    value={scheduleForm.startTime}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Fin</label>
                  <input
                    type="time"
                    value={scheduleForm.endTime}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Nombre del programa *</label>
                <input
                  required
                  value={scheduleForm.title}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, title: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Conductor</label>
                  <input
                    value={scheduleForm.host}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, host: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Categoría</label>
                  <input
                    value={scheduleForm.category}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, category: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-xl font-bold text-sm text-[#050D1E] gold-gradient-bg cursor-pointer"
              >
                Agregar a parrilla
              </button>
            </form>

            <div className="lg:col-span-8 space-y-2.5">
              {schedule.map((item) => (
                <div key={item.id} className="glass-card rounded-xl px-4 py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-[#F8E28B]">{item.day}</span>
                      <span className="text-blue-300 tabular-nums">{item.startTime} – {item.endTime}</span>
                      <span className="text-slate-400">• {item.category}</span>
                    </div>
                    <p className="font-semibold text-white text-sm truncate">{item.title}</p>
                    <p className="text-xs text-slate-400 truncate">{item.host}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(COLLECTIONS.schedule, item.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. MENSAJES Y PETICIONES DE ORACIÓN */}
        {activeTab === 'messages' && (
          <div className="space-y-3">
            {messages.length ? (
              messages.map((m) => (
                <div key={m.id} className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          m.type === 'oracion'
                            ? 'bg-[#D4AF37]/20 text-[#F8E28B] border border-[#D4AF37]/40'
                            : 'bg-blue-500/20 text-blue-200 border border-blue-400/35'
                        }`}
                      >
                        {m.type === 'oracion' ? 'Oración' : 'Contacto'}
                      </span>
                      <span className="text-sm font-bold text-white">{m.name}</span>
                      {m.status === 'atendido' && (
                        <span className="text-[10px] text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                          Atendido
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {m.email} {m.phone ? `• ${m.phone}` : ''}
                    </p>
                    <p className="text-sm font-semibold text-[#F8E28B]">{m.subject}</p>
                    <p className="text-sm text-slate-200 leading-relaxed">{m.message}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {m.status !== 'atendido' && (
                      <button
                        onClick={async () => {
                          await updateDocument(COLLECTIONS.messages, m.id, { status: 'atendido' });
                          setMessages((prev) =>
                            prev.map((x) => (x.id === m.id ? { ...x, status: 'atendido' } : x))
                          );
                          showNotice('success', 'Marcado como atendido.');
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 cursor-pointer"
                      >
                        Marcar atendido
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(COLLECTIONS.messages, m.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="glass-card rounded-2xl p-12 text-center text-slate-400 text-sm">
                Aún no hay mensajes ni peticiones de oración almacenadas en Firestore.
              </div>
            )}
          </div>
        )}

        {/* 7. CONFIGURACIÓN GENERAL */}
        {activeTab === 'settings' && (
          <form
            className="glass-card rounded-2xl p-6 sm:p-8 max-w-3xl space-y-5"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await saveChannelSettings(settingsForm);
                await refreshData();
                showNotice('success', 'Configuración del canal guardada en Firestore.');
              } catch (err) {
                showNotice('error', err.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#ECC94B]" /> Configuración General & Señal en Vivo
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Nombre del canal</label>
                <input
                  value={settingsForm.channelName || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, channelName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Eslogan</label>
                <input
                  value={settingsForm.tagline || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>
                URL de señal en vivo (YouTube Live o stream MP4/B2)
              </label>
              <input
                value={settingsForm.liveStreamUrl || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, liveStreamUrl: e.target.value })}
                placeholder="https://www.youtube.com/live/... o https://youtu.be/..."
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>
                URL base pública de Backblaze B2 (opcional, si guardas rutas relativas)
              </label>
              <input
                value={settingsForm.b2PublicBaseUrl || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, b2PublicBaseUrl: e.target.value })}
                placeholder="https://f005.backblazeb2.com/file/tu-bucket-renacertv"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>WhatsApp</label>
                <input
                  value={settingsForm.whatsapp || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Teléfono</label>
                <input
                  value={settingsForm.phone || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Correo de contacto</label>
                <input
                  value={settingsForm.email || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Correo de oración</label>
                <input
                  value={settingsForm.prayerEmail || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, prayerEmail: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Dirección física</label>
              <input
                value={settingsForm.address || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Canal de YouTube</label>
                <input
                  value={settingsForm.youtube || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, youtube: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Instagram</label>
                <input
                  value={settingsForm.instagram || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, instagram: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Facebook</label>
                <input
                  value={settingsForm.facebook || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, facebook: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>TikTok</label>
                <input
                  value={settingsForm.tiktok || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, tiktok: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="px-7 py-3 rounded-full font-bold text-sm text-[#050D1E] gold-gradient-bg cursor-pointer disabled:opacity-60"
              >
                Guardar configuración
              </button>
              <a
                href={`https://console.firebase.google.com/project/${firebaseProjectId}/overview`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:text-[#F8E28B]"
              >
                Abrir Firebase Console <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
