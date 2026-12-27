import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { mediaUrl, usePortfolio } from '../portfolio';
import { ProjectViewer } from './Projects';
import { categories, httpsLink } from './work';
import { showcaseProjects } from '../showcase';
import Orbit from './Orbit';
import LaptopDeck from './LaptopDeck';
import '../styles/featured.css';
import '../styles/devices.css';

const number = n => String(n).padStart(2, '0');

export default function FeaturedWork() {
    const reduced = useReducedMotion();
    const [stopped, setStopped] = useState(false);
    const { projects } = usePortfolio();
    const [current, setCurrent] = useState(0);
    const [selected, setSelected] = useState(null);
    const touch = useRef(null);
    const items = showcaseProjects(projects);
    const count = items.length;
    if (!count) return null;
    const index = current % count;
    const item = items[index];
    const step = by => setCurrent(i => (i + by + count) % count);
    const paused = reduced || stopped || !!selected;

    function swipe(event) {
        const start = touch.current;
        touch.current = null;
        if (!start) return;
        const dx = event.changedTouches[0].clientX - start.clientX;
        const dy = event.changedTouches[0].clientY - start.clientY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    }

    return <>
        <section id="featured" className={paused ? 'featured paused' : 'featured'}
            aria-label="Selected work" aria-roledescription="carousel"
            onKeyDown={event => {
                if (event.key === 'ArrowLeft') step(-1);
                if (event.key === 'ArrowRight') step(1);
            }}
            onTouchStart={e => { touch.current = e.touches[0]; }}
            onTouchCancel={() => { touch.current = null; }} onTouchEnd={swipe}>
            <div className="feature-top">
                <span className="kicker">Selected work</span>
                <Link className="text-link" to="/projects">All projects ({projects.length}) <ArrowUpRight size={16} /></Link>
            </div>
            <div className="feature-copy" aria-live="polite" aria-atomic="true">
                <div key={item.id}>
                    <small>{categories[item.category] || 'Project'}</small>
                    <h2>{item.title}</h2>
                    <p>{item.desc}</p>
                    <small>{item.tags.slice(0, 3).join('   /   ')}</small>
                </div>
                <button className="pill" onClick={() => setSelected(item)}>View project <ArrowUpRight size={17} /></button>
            </div>
            <ProjectArt item={item} paused={paused} open={() => setSelected(item)} />
            <div className="feature-base">
                {count > 1 && <div className="controls">
                    <button aria-label="Previous project" onClick={() => step(-1)}><ArrowLeft /></button>
                    <button aria-label="Next project" onClick={() => step(1)}><ArrowRight /></button>
                    <small>{number(index + 1)} <span>/ {number(count)}</span></small>
                </div>}
                {!reduced && <button className="motion-button" onClick={() => setStopped(value => !value)}
                    aria-label={stopped ? 'Play animation' : 'Pause animation'}>
                    {stopped ? <Play size={14} /> : <Pause size={14} />}
                </button>}
            </div>
        </section>
        {selected && <ProjectViewer item={selected} close={() => setSelected(null)} />}
    </>;
}

export function ProjectArt({ item, paused, open }) {
    const Stage = open ? 'button' : 'div';
    function tilt(event) {
        if (paused || event.pointerType !== 'mouse') return;
        const el = event.currentTarget;
        const box = el.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - .5;
        el.style.setProperty('--yaw', x * 20 + 'deg');
        el.style.setProperty('--pitch', (.5 - (event.clientY - box.top) / box.height) * 9 + 'deg');
        el.style.setProperty('--shine', x * 48 + '%');
    }
    return <div className="feature-art">
        <Orbit paused={paused} project={item.id} />
        <Stage className="laptop-stage" aria-label={open ? 'Open ' + item.title : undefined} onClick={open}
            onPointerMove={tilt} onPointerLeave={e => {
                e.currentTarget.style.removeProperty('--yaw');
                e.currentTarget.style.removeProperty('--pitch');
                e.currentTarget.style.removeProperty('--shine');
            }}>
            <Device key={item.image + ':' + item.device} item={item} />
        </Stage>
    </div>;
}

function Device({ item }) {
    const [aspect, setAspect] = useState(null);
    const shape = aspect === null ? 'loading' : !aspect ? 'failed'
        : ['phone', 'laptop'].includes(item.device) ? item.device : aspect < 1 ? 'phone' : 'laptop';
    const address = httpsLink(item.link);
    return <span className={'device ' + shape} aria-hidden="true">
        {shape === 'phone' && <>
            <span className="phone-body" />
            <span className="phone-rail">
                <span className="action-key" />
                <span className="volume-up" />
                <span className="volume-down" />
            </span>
            <span className="power-key" />
        </>}
        {shape === 'laptop' && <span className="lid-back" />}
        <span className="display">
            {shape === 'laptop' && aspect > 1.8 && <span className="screen-bar">
                <span>{address ? new URL(address).hostname : item.title}</span>
            </span>}
            <img src={mediaUrl(item.image, 'preview')} alt="" decoding="async" loading="lazy"
                onLoad={({ currentTarget: image }) => setAspect(image.naturalWidth / image.naturalHeight)}
                onError={() => setAspect(0)} />
            {shape === 'laptop' && <span className="webcam" />}
            {shape === 'phone' && <span className="camera-island" />}
            {shape === 'failed' && item.title}
        </span>
        {shape === 'laptop' && <span className="keyboard">
            <LaptopDeck />
            <span className="hinge" />
            <span className="deck-front" />
            <span className="deck-side" />
        </span>}
    </span>;
}
