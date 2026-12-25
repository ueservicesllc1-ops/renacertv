import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { fetchAllPublicData } from '../lib/firestoreService';
import {
  defaultSettings,
  seedHeroSlides,
  seedVideos,
  seedAudios,
  seedPhotos,
  seedSchedule,
  DAYS_OF_WEEK,
} from '../data/seedData';

const AppContext = createContext(null);

export function getCurrentSpanishDay() {
  const jsDay = new Date().getDay(); // 0 = Domingo ... 6 = Sábado
  const map = [6, 0, 1, 2, 3, 4, 5];
  return DAYS_OF_WEEK[map[jsDay]];
}

export function getNowPlayingProgram(schedule = []) {
  const today = getCurrentSpanishDay();
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();

  const toMins = (hhmm) => {
    if (!hhmm || !hhmm.includes(':')) return 0;
    const [h, m] = hhmm.split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  };

  const todayList = schedule
    .filter((item) => item.day === today)
    .sort((a, b) => toMins(a.startTime) - toMins(b.startTime));

  const current = todayList.find(
    (item) => currentMins >= toMins(item.startTime) && currentMins < toMins(item.endTime)
  );
  const next = todayList.find((item) => toMins(item.startTime) > currentMins);

  return { today, current: current || null, next: next || todayList[0] || null };
}

export function AppProvider({ children }) {
  const [data, setData] = useState({
    heroSlides: seedHeroSlides,
    videos: seedVideos,
    audios: seedAudios,
    photos: seedPhotos,
    schedule: seedSchedule,
    settings: defaultSettings,
    dataSource: 'demo',
  });
  const [loading, setLoading] = useState(true);

  // Reproductor de video (YouTube o B2 MP4)
  const [activeVideo, setActiveVideo] = useState(null);
  // Modal señal en vivo
  const [liveOpen, setLiveOpen] = useState(false);
  // Lightbox de fotos
  const [activePhotoIndex, setActivePhotoIndex] = useState(null);
  const [lightboxList, setLightboxList] = useState([]);
  // Reproductor global de audio (Backblaze B2 / demo)
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAllPublicData();
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const playTrack = useCallback((track) => {
    setCurrentTrack((prev) => {
      if (prev && prev.id === track.id) {
        setIsAudioPlaying((p) => !p);
        return prev;
      }
      setIsAudioPlaying(true);
      return track;
    });
  }, []);

  const closeAudioPlayer = useCallback(() => {
    setIsAudioPlaying(false);
    setCurrentTrack(null);
  }, []);

  const playNextTrack = useCallback(() => {
    if (!currentTrack || !data.audios.length) return;
    const idx = data.audios.findIndex((a) => a.id === currentTrack.id);
    const next = data.audios[(idx + 1) % data.audios.length];
    setCurrentTrack(next);
    setIsAudioPlaying(true);
  }, [currentTrack, data.audios]);

  const playPrevTrack = useCallback(() => {
    if (!currentTrack || !data.audios.length) return;
    const idx = data.audios.findIndex((a) => a.id === currentTrack.id);
    const prev = data.audios[(idx - 1 + data.audios.length) % data.audios.length];
    setCurrentTrack(prev);
    setIsAudioPlaying(true);
  }, [currentTrack, data.audios]);

  const openLightbox = useCallback((photos, index = 0) => {
    setLightboxList(photos);
    setActivePhotoIndex(index);
  }, []);

  const closeLightbox = useCallback(() => {
    setActivePhotoIndex(null);
  }, []);

  const value = {
    ...data,
    loading,
    refreshData,
    activeVideo,
    setActiveVideo,
    liveOpen,
    setLiveOpen,
    activePhotoIndex,
    setActivePhotoIndex,
    lightboxList,
    openLightbox,
    closeLightbox,
    currentTrack,
    isAudioPlaying,
    setIsAudioPlaying,
    playTrack,
    closeAudioPlayer,
    playNextTrack,
    playPrevTrack,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
