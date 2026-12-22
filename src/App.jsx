import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import { AnimatePresence, LazyMotion, domAnimation, m, MotionConfig, useReducedMotion } from 'framer-motion';
import usePageTitle from './hooks/usePageTitle';
import Navbar from './components/Navbar';
import SignatureIntro from './components/SignatureIntro';
import Footer from './components/Footer';
import Hero from './components/Hero';
import FeaturedWork from './components/FeaturedWork';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Certificate from './components/Certificate';
import Contact from './components/Contact';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';

const pages = { skills: Skills, projects: Projects, certificates: Certificate, contact: Contact };
const Admin = React.lazy(() => import('./components/Admin'));

const curtain = {
    closed: { scaleY: 1 },
    open: { scaleY: 0, transition: { duration: .82, ease: [.75, 0, .2, 1] } },
    closing: { scaleY: 1, transition: { duration: .48, ease: [.75, 0, .25, 1] } },
};

function Page({ location, light, toggle }) {
    const lenis = useLenis();
    const reduced = useReducedMotion();

    // Wait for the outgoing page to be covered before resetting its scroll.
    useLayoutEffect(() => {
        if (!lenis) return;
        lenis.reset();
        lenis.resize();
        lenis.scrollTo(0, { immediate: true, force: true });
    }, [lenis]);

    return <m.div initial="closed" animate="open" exit="closing">
        <Navbar path={location.pathname.replace(/\/$/, '') || '/'} />
        <main>
            <Routes location={location}>
                <Route path="/" element={<>
                    <Hero showFeatured />
                    <FeaturedWork />
                    <div className="chapters">
                        <About />
                        <Skills />
                        <Certificate />
                        <Projects />
                        <Contact />
                    </div>
                </>} />
                <Route path="/about" element={<><Hero /><div className="chapters"><About /></div></>} />
                {Object.entries(pages).map(([path, Component]) =>
                    <Route key={path} path={'/' + path} element={<div className="standalone"><Component /></div>} />
                )}
            </Routes>
        </main>
        <Footer light={light} toggle={toggle} />
        {!reduced && <div className="curtain" aria-hidden="true">
            <m.div variants={curtain} />
            <m.div variants={curtain} />
        </div>}
    </m.div>;
}

export default function App() {
    const location = useLocation();
    const { pathname, hash } = location;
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

    // Keep previously shared section links working with the new paths.
    if (hash === '#top' || (pathname === '/' && /^#\/?(about|skills|projects|certificates|contact)$/.test(hash))) {
        const path = hash === '#top' ? pathname : hash.replace(/^#\/?/, '/');
        return <Navigate to={path + location.search} replace />;
    }

    if (pathname.replace(/\/$/, '') === '/admin') {
        return <React.Suspense fallback={<p className="admin-loading">Opening admin…</p>}>
            <Admin />
        </React.Suspense>;
    }

    return (
        <MotionConfig reducedMotion="user">
            {intro && <SignatureIntro onFinish={() => setIntro(false)} />}
            <div className={light ? 'site light' : 'site'} id="top" inert={intro ? '' : undefined}>
                <LazyMotion features={domAnimation} strict>
                    <AnimatePresence mode="wait" initial={false}>
                        <Page key={pathname} location={location} light={light} toggle={() => setLight(!light)} />
                    </AnimatePresence>
                </LazyMotion>
            </div>
        </MotionConfig>
    );
}
