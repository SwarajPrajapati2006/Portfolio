import React, { useEffect, useRef } from 'react';
import { ArrowDown, Github, Linkedin, Mail } from 'lucide-react';
import PortraitLens from './PortraitLens';
import { useSectionScroll } from '../hooks/useSectionScroll';
import { usePortfolio, mediaUrl, portraits } from '../portfolio';

const roles = [
    ['Software', 'Engineer'],
    ['UI/UX', 'Designer'],
    ['System', 'Architecture'],
    ['Full Stack', 'Developer'],
];

export default function Hero({ showFeatured = false }) {
    const { profile, projects } = usePortfolio();
    const nextIsWork = showFeatured && projects.length > 0;
    const scrollTo = useSectionScroll();
    const hero = useRef(null);

    useEffect(() => {
        // A sticky hero stays in the viewport even after the next section covers it.
        const element = hero.current;
        let height = element.offsetHeight;
        function checkScroll() {
            element.classList.toggle('covered', window.scrollY >= height);
        }
        const observer = new ResizeObserver(([entry]) => {
            height = entry.contentRect.height;
            checkScroll();
        });
        observer.observe(element);
        window.addEventListener('scroll', checkScroll, { passive: true });
        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', checkScroll);
        };
    }, []);

    return (
        <section ref={hero} id="hero" aria-label="Introduction">
            <img className="portrait" src={mediaUrl(profile.hero_image) || portraits.hero_image} alt="" fetchpriority="high" />
            <PortraitLens />
            <div className="title-lockup">
                <button className="eyebrow" onClick={() => scrollTo('about')}>About me</button>
                <h1 aria-label="Swaraj Prajapati"><span><i>S</i>waraj</span> <span><i>P</i>rajapati</span></h1>
            </div>
            <div className="roles">
                {roles.map(([first, last]) => (
                    <span key={first}>{first} <span>{last}</span></span>
                ))}
            </div>
            <div className="hero-info">
                <div className="socials">
                    <a href="https://github.com/SwarajPrajapati2006" aria-label="GitHub"><Github /></a>
                    <a href="https://www.linkedin.com/in/swaraj-prajapati-435410369/" aria-label="LinkedIn"><Linkedin /></a>
                    <a href="mailto:swaraj.prajapati.cg@gmail.com" aria-label="Email"><Mail /></a>
                </div>
                <p>CS engineering student<br />Available for project work</p>
            </div>
            <button onClick={() => scrollTo(nextIsWork ? 'featured' : 'about')} className="down"
                aria-label={nextIsWork ? 'Scroll to featured projects' : 'Scroll to About'}>
                <ArrowDown size={21} strokeWidth={1.3}/>
            </button>
        </section>
    );
}
