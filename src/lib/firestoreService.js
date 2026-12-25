import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  defaultSettings,
  seedHeroSlides,
  seedVideos,
  seedAudios,
  seedPhotos,
  seedSchedule,
} from '../data/seedData';

const COLLECTIONS = {
  heroSlides: 'heroSlides',
  videos: 'videos',
  audios: 'audios',
  photos: 'photos',
  schedule: 'schedule',
  messages: 'messages',
  settings: 'settings',
};

/**
 * Lee una colección de Firestore. Si está vacía o las reglas aún no permiten lectura,
 * devuelve los datos de respaldo sin romper la experiencia del visitante.
 */
async function safeGetCollection(name, fallback = [], orderField = null, direction = 'desc') {
  try {
    const ref = collection(db, name);
    const q = orderField ? query(ref, orderBy(orderField, direction)) : ref;
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: fallback, source: 'demo' };
    }
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return { items, source: 'firestore' };
  } catch (err) {
    // Fallback elegante cuando Firestore aún no tiene reglas/índices o no hay red
    console.warn(`[Firestore fallback] ${name}:`, err?.code || err?.message);
    return { items: fallback, source: 'demo' };
  }
}

export async function fetchAllPublicData() {
  const [heroRes, videosRes, audiosRes, photosRes, scheduleRes, settingsRes] =
    await Promise.all([
      safeGetCollection(COLLECTIONS.heroSlides, seedHeroSlides),
      safeGetCollection(COLLECTIONS.videos, seedVideos),
      safeGetCollection(COLLECTIONS.audios, seedAudios),
      safeGetCollection(COLLECTIONS.photos, seedPhotos),
      safeGetCollection(COLLECTIONS.schedule, seedSchedule),
      fetchChannelSettings(),
    ]);

  const sortByDateDesc = (list) =>
    [...list].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

  const sortByOrderAsc = (list) =>
    [...list].sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));

  const sortSchedule = (list) =>
    [...list].sort((a, b) => String(a.startTime || '').localeCompare(String(b.startTime || '')));

  const anyFirestore =
    heroRes.source === 'firestore' ||
    videosRes.source === 'firestore' ||
    audiosRes.source === 'firestore' ||
    photosRes.source === 'firestore' ||
    scheduleRes.source === 'firestore';

  return {
    heroSlides: sortByOrderAsc(heroRes.items),
    videos: sortByDateDesc(videosRes.items),
    audios: sortByDateDesc(audiosRes.items),
    photos: sortByDateDesc(photosRes.items),
    schedule: sortSchedule(scheduleRes.items),
    settings: settingsRes.data,
    dataSource: anyFirestore ? 'firestore' : 'demo',
  };
}

export async function fetchChannelSettings() {
  try {
    const snap = await getDoc(doc(db, COLLECTIONS.settings, 'general'));
    if (!snap.exists()) {
      return { data: defaultSettings, source: 'demo' };
    }
    return { data: { ...defaultSettings, ...snap.data() }, source: 'firestore' };
  } catch (err) {
    console.warn('[Firestore fallback] settings:', err?.code || err?.message);
    return { data: defaultSettings, source: 'demo' };
  }
}

export async function saveChannelSettings(data) {
  await setDoc(
    doc(db, COLLECTIONS.settings, 'general'),
    { ...data, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function createDocument(colName, payload) {
  const ref = await addDoc(collection(db, colName), {
    ...payload,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateDocument(colName, id, payload) {
  await updateDoc(doc(db, colName, id), {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

export async function removeDocument(colName, id) {
  await deleteDoc(doc(db, colName, id));
}

export async function submitPublicMessage(payload) {
  try {
    const ref = await addDoc(collection(db, COLLECTIONS.messages), {
      ...payload,
      status: 'pendiente',
      createdAt: serverTimestamp(),
      createdAtIso: new Date().toISOString(),
    });
    return { ok: true, id: ref.id, storedIn: 'firestore' };
  } catch (err) {
    // Guardar copia local para no perder el mensaje si las reglas aún se están configurando
    console.warn('[Firestore fallback] submitMessage:', err?.code || err?.message);
    try {
      const existing = JSON.parse(localStorage.getItem('renacer_local_messages') || '[]');
      const localItem = {
        id: `local-${Date.now()}`,
        ...payload,
        status: 'pendiente',
        createdAtIso: new Date().toISOString(),
      };
      localStorage.setItem('renacer_local_messages', JSON.stringify([localItem, ...existing]));
    } catch {
      // ignore storage errors
    }
    return { ok: true, id: `local-${Date.now()}`, storedIn: 'local', error: err?.message };
  }
}

export async function fetchMessages() {
  const res = await safeGetCollection(COLLECTIONS.messages, []);
  const items = [...res.items].sort((a, b) =>
    String(b.createdAtIso || b.createdAt || '').localeCompare(
      String(a.createdAtIso || a.createdAt || '')
    )
  );
  return { items, source: res.source };
}

/**
 * Carga todos los datos de demostración en el proyecto real de Firebase Firestore.
 * Utiliza IDs fijos para que pulsar el botón dos veces no duplique registros.
 */
export async function seedFirestoreDatabase() {
  const writeGroup = async (colName, items) => {
    for (const item of items) {
      const { id, ...data } = item;
      await setDoc(
        doc(db, colName, id),
        { ...data, updatedAt: serverTimestamp() },
        { merge: true }
      );
    }
  };

  await writeGroup(COLLECTIONS.heroSlides, seedHeroSlides);
  await writeGroup(COLLECTIONS.videos, seedVideos);
  await writeGroup(COLLECTIONS.audios, seedAudios);
  await writeGroup(COLLECTIONS.photos, seedPhotos);
  await writeGroup(COLLECTIONS.schedule, seedSchedule);
  await setDoc(
    doc(db, COLLECTIONS.settings, 'general'),
    { ...defaultSettings, updatedAt: serverTimestamp() },
    { merge: true }
  );

  return true;
}

export { COLLECTIONS };
