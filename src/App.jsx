import React, { useEffect, useState } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import { MotionConfig } from 'framer-motion';
import usePageTitle from './hooks/usePageTitle';
import Navbar from './components/Navbar';
import SignatureIntro from './components/SignatureIntro';
import Footer from './components/Footer';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Certificate from './components/Certificate';
import Contact from './components/Contact';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';

const pages = { about: About, skills: Skills, projects: Projects, certificates: Certificate, contact: Contact };
const Admin = React.lazy(() => import('./components/Admin'));

export default function App() {
    const { pathname, hash } = useLocation();
    const navigate = useNavigate();
    const lenis = useLenis();
    const atStart = pathname === '/' && (!hash || hash === '#top');
    const [intro, setIntro] = useState(() => atStart &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [light, setLight] = useState(false);
    usePageTitle();
    useEffect(() => {
        if (!atStart) setIntro(false);
    }, [atStart]);
    useEffect(() => {
        if (!intro || !lenis) return;
        lenis.stop();
        return () => lenis.start();
    }, [intro, lenis]);

    useEffect(() => {
        if (!lenis) return;
        lenis.reset();
        lenis.resize();
        const target = document.getElementById(window.location.hash.slice(1));
        lenis.scrollTo(target || 0, { immediate: true, force: true });
    }, [pathname, lenis]);

    function scrollToSection(event) {
        if (!lenis || event.defaultPrevented || event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;
        const section = document.getElementById(link.hash.slice(1));
        if (!section) return;

        event.preventDefault();
        if (hash !== link.hash) navigate(link.hash, { preventScrollReset: true });
        section.tabIndex = -1;
        section.focus({ preventScroll: true });
        lenis.scrollTo(section, {
            duration: 1.15,
            easing: t => 1 - (1 - t) ** 4,
        });
    }

    if (pathname.replace(/\/$/, '') === '/admin') {
        return <React.Suspense fallback={<p className="admin-loading">Opening admin…</p>}>
            <Admin />
        </React.Suspense>;
    }

    return (
        <MotionConfig reducedMotion="user">
            {intro && <SignatureIntro onFinish={() => setIntro(false)} />}
            <div className={light ? 'site light' : 'site'} id="top" inert={intro ? '' : undefined}
                onClick={scrollToSection}>
                <Navbar />
                <main>
                    <Routes>
                        <Route path="/" element={<>
                            <Hero />
                            <div className="chapters">
                                <About />
                                <Skills />
                                <Certificate />
                                <Projects />
                                <Contact />
                            </div>
                        </>} />
                        {Object.entries(pages).map(([path, Page]) =>
                            <Route key={path} path={'/' + path} element={<div className="standalone"><Page /></div>} />
                        )}
                    </Routes>
                </main>
                <Footer light={light} toggle={() => setLight(!light)} />
            </div>
        </MotionConfig>
    );
}
