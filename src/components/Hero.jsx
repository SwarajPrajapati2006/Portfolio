import React from 'react';
import { ArrowDown, Github, Linkedin, Mail } from 'lucide-react';
import PortraitLens from './PortraitLens';
import { usePortfolio, mediaUrl, portraits } from '../portfolio';

const marks = Array.from({ length: 17 }, (_, i) => String(i * 50).padStart(3, '0'));

function NumberStrip({ side }) {
    const numbers = side === 'left' ? marks : [...marks].reverse();
    return (
        <div className={'scale scale-' + side} aria-hidden="true">
            <div className="scale-track">
                {numbers.concat(numbers).map((number, index) =>
                    <span key={index}>{number}</span>
                )}
            </div>
        </div>
    );
}

export default function Hero() {
    const { profile } = usePortfolio();
    return (
        <section id="hero" aria-label="Introduction">
            <img className="portrait" src={mediaUrl(profile.hero_image) || portraits.hero_image} alt="" fetchpriority="high" />
            <PortraitLens />
            <NumberStrip side="left" />
            <NumberStrip side="right" />
            <div className="title-lockup">
                <a className="eyebrow" href="#about">About me</a>
                <h1 aria-label="Swaraj Prajapati"><span><i>S</i>waraj</span> <span><i>P</i>rajapati</span></h1>
            </div>
            <div className="roles"><span>Full stack</span><span>Ahmedabad, IN</span><span>Developer</span></div>
            <div className="hero-info">
                <div className="socials">
                    <a href="https://github.com/SwarajPrajapati2006" aria-label="GitHub"><Github /></a>
                    <a href="https://www.linkedin.com/in/swaraj-prajapati-435410369/" aria-label="LinkedIn"><Linkedin /></a>
                    <a href="mailto:swaraj.prajapati.cg@gmail.com" aria-label="Email"><Mail /></a>
                </div>
                <p>CS engineering student<br />Available for project work</p>
            </div>
            <a href="#about" className="down" aria-label="Scroll to About"><ArrowDown size={21} strokeWidth={1.3}/></a>
        </section>
    );
}
