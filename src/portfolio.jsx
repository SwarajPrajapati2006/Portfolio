import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { skills, certificates } from './defaults';
import { starterProjects, projectImages } from './components/work';
import aboutPhoto from './assets/profile-hero.webp';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const owner = import.meta.env.VITE_PORTFOLIO_OWNER_ID;
export const db = url && key ? createClient(url, key, { auth: { detectSessionInUrl: false } }) : null;

export const portraits = { hero_image: '/portrait.webp', about_image: aboutPhoto };
export const originalResume = '/Resume.pdf';
export const initial = {
    skills: skills.map((s, position) => ({ ...s, position })),
    certificates: certificates.map((c, position) => ({
        ...c, position, image: 'builtin:' + position, link: c.link === '#' ? null : c.link,
    })),
    profile: { id: 1 },
};

// Bundled images have hashed filenames in a production build. Resolve them at render time.
export function mediaUrl(value) {
    if (projectImages.has(value)) return projectImages.get(value);
    if (!value || /[\x00-\x1f\\]/.test(value)) return '';
    if (/^builtin:\d+$/.test(value)) return certificates[Number(value.slice(8))]?.image || '';
    if (/^\/[^/\\]/.test(value)) return value;
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' ? parsed.href : '';
    } catch { return ''; }
}

const Portfolio = createContext(null);
export function usePortfolio() { return useContext(Portfolio); }

export function PortfolioProvider({children}) {
    const [content, setContent] = useState(initial);
    const [status, setStatus] = useState('loading');
    const request = useRef(null);

    function updateContent(update) {
        // A focus refresh started by closing the file picker can finish after a save.
        request.current?.abort();
        setContent(update);
        setStatus('ready');
    }

    useEffect(() => {
        if (!db) { setStatus('unconfigured'); return; }
        async function refresh() {
            request.current?.abort();
            const controller = new AbortController();
            request.current = controller;
            const list = name => db.from(name).select('*').order('position').order('id')
                .abortSignal(controller.signal).throwOnError();
            try {
                const [s, c, p] = await Promise.all([
                    list('skills'), list('certificates'),
                    db.from('profile').select('*').eq('id',1).abortSignal(controller.signal).single().throwOnError(),
                ]);
                if (controller.signal.aborted) return;
                setContent({ skills: s.data, certificates: c.data, profile: p.data });
                setStatus('ready');
            } catch {
                if (!controller.signal.aborted) setStatus(previous => previous === 'ready' ? previous : 'offline');
            }
        }
        refresh();
        window.addEventListener('focus',refresh);
        return () => {
            request.current?.abort();
            window.removeEventListener('focus',refresh);
        };
    }, []);

    const projects = content.profile.projects ?? starterProjects;
    const resumeUrl = db ? mediaUrl(content.profile.resume_url) : originalResume;
    return <Portfolio.Provider value={{ ...content, projects, resumeUrl, status, setContent: updateContent }}>
        {children}
    </Portfolio.Provider>;
}
