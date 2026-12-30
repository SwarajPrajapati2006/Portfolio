import React from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { usePortfolio, mediaUrl, portraits } from '../portfolio';

const ease = [.2, .75, .2, 1];
const viewport = { once: true, amount: .15 };

function DeveloperSeal() {
    return <svg className="bio-seal" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
            <path id="bio-ring" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" />
        </defs>
        <text fill="currentColor" fontSize="10" fontFamily="Arial" letterSpacing="2">
            <textPath href="#bio-ring" textLength="276">FULL STACK DEVELOPER ✦ SWARAJ ✦ </textPath>
        </text>
        <g stroke="currentColor" strokeWidth="4">
            {Array.from({ length: 8 }, (_, i) =>
                <path key={i} transform={`rotate(${i * 22.5} 60 60)`} d="M60 30v60" />
            )}
        </g>
    </svg>;
}

export default function About() {
    const { profile, resumeUrl } = usePortfolio();
    const reduced = useReducedMotion();
    const reveal = delay => reduced ? {} : {
        initial: { opacity: 0, y: 22 },
        whileInView: { opacity: 1, y: 0 },
        viewport,
        transition: { duration: .75, delay, ease },
    };

    return <section id="about" className="bio chapter" aria-labelledby="bio-title">
        <figure>
            <m.div className="bio-frame" viewport={viewport}
                initial={reduced ? false : { clipPath: 'inset(0 0 95% 0)' }}
                whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
                transition={{ duration: reduced ? 0 : 1.1, ease }}>
                <img src={mediaUrl(profile.about_image) || portraits.about_image}
                    alt="Swaraj Prajapati in profile" loading="lazy" />
            </m.div>
            <DeveloperSeal />
            <figcaption><MapPin size={14} aria-hidden="true" /> Ahmedabad, India</figcaption>
        </figure>
        <div className="bio-copy">
            <m.h2 id="bio-title" className="label" {...reveal(0)}>About me</m.h2>
            <m.p className="bio-name" {...reveal(.06)}>Swaraj <i>Prajapati.</i></m.p>
            <m.p className="lead" {...reveal(.12)}>I’m a full-stack developer and computer science engineering student.</m.p>
            <m.div className="bio-story" {...reveal(.18)}>
                <p>I build web apps with React, Node.js and MongoDB. I love working on both sides of the screen, from the way a Kanban card moves to the API that saves its new position.</p>
                <p>I’ve built tools for tracking orders, planning sprints and spotting gaps between a résumé and a job description. I enjoy debugging with a team as much as building on my own.</p>
            </m.div>
            <m.div className="bio-links" {...reveal(.22)}>
                <span>Available for projects · 30–40 hrs/week</span>
                {resumeUrl && <a href={resumeUrl} target="_blank" rel="noreferrer">
                    View résumé <ArrowUpRight size={18} aria-hidden="true" />
                </a>}
            </m.div>
        </div>
    </section>;
}
