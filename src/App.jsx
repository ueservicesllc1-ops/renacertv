import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import GlobalAudioPlayer from './components/GlobalAudioPlayer';
import VideoModal from './components/VideoModal';
import LiveModal from './components/LiveModal';
import PhotoLightbox from './components/PhotoLightbox';

import HomePage from './pages/HomePage';
import ProgramsPage from './pages/ProgramsPage';
import AudiosPage from './pages/AudiosPage';
import GalleryPage from './pages/GalleryPage';
import SchedulePage from './pages/SchedulePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#050D1E] text-slate-100 overflow-x-clip">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/programas" element={<ProgramsPage />} />
              <Route path="/audios" element={<AudiosPage />} />
              <Route path="/galeria" element={<GalleryPage />} />
              <Route path="/horarios" element={<SchedulePage />} />
              <Route path="/nosotros" element={<AboutPage />} />
              <Route path="/contacto" element={<ContactPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </main>
          <Footer />

          {/* Overlays & reproductores globales */}
          <GlobalAudioPlayer />
          <VideoModal />
          <LiveModal />
          <PhotoLightbox />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
