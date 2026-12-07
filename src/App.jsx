import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SplashIntro from '@/components/SplashIntro';
import PageSplash from '@/components/PageSplash';
import HomePage from '@/pages/HomePage';
import AboutPage from '@/pages/AboutPage';
import SkillsPage from '@/pages/SkillsPage';
import AchievementsPage from '@/pages/AchievementsPage';
import CertificatesPage from '@/pages/CertificatesPage';
import ProjectsPage from '@/pages/ProjectsPage';
import ProjectDetailPage from '@/pages/ProjectDetailPage';
import ContactPage from '@/pages/ContactPage';

function RouteController() {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);
  const splashIdRef = useRef(0);

  // Home ('/') strictly uses the 0 -> 3.98s video splash only
  const [showVideoSplash, setShowVideoSplash] = useState(
    () => typeof window !== 'undefined' && window.location.pathname === '/'
  );

  // Every route EXCEPT Home ('/') plays PageSplash on initial load and between page navigations
  const [pageSplash, setPageSplash] = useState(() => {
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      splashIdRef.current += 1;
      return { path: window.location.pathname, id: splashIdRef.current };
    }
    return null;
  });

  // Disable browser scroll restoration so every page strictly starts at its Hero section
  useEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (pathname === '/') {
      setPageSplash(null);
      setShowVideoSplash(true);
    } else {
      setShowVideoSplash(false);
      splashIdRef.current += 1;
      setPageSplash({ path: pathname, id: splashIdRef.current });
    }
  }, [pathname]);

  const handleVideoSplashComplete = useCallback(() => {
    setShowVideoSplash(false);
  }, []);

  const handlePageSplashComplete = useCallback(() => {
    setPageSplash(null);
  }, []);

  return (
    <>
      {showVideoSplash && pathname === '/' && (
        <SplashIntro onComplete={handleVideoSplashComplete} />
      )}
      {pathname !== '/' && pageSplash && (
        <PageSplash
          key={pageSplash.id}
          pathname={pageSplash.path}
          onComplete={handlePageSplashComplete}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <RouteController />
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/certificates" element={<CertificatesPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </ThemeProvider>
  );
}
