import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { categories, projectLinks, httpsLink, youtubeEmbed } from './work';
import { usePortfolio, mediaUrl } from '../portfolio';
import Viewer from './Viewer';

const filters = { all:'All', ...categories };

function positionHint(event) {
    if (event.pointerType !== 'mouse') return;
    const photo = event.currentTarget;
    const { offsetX, offsetY } = event.nativeEvent;
    const { clientWidth, clientHeight } = photo;
    photo.style.setProperty('--hint-x', offsetX + 'px');
    photo.style.setProperty('--hint-y', offsetY + 'px');
    // Keep the pan inside the extra image area provided by the hover zoom.
    photo.style.setProperty('--pan-x', (0.5 - offsetX / clientWidth) * 9 + '%');
    photo.style.setProperty('--pan-y', (0.5 - offsetY / clientHeight) * 9 + '%');
}

function Reel({ items, reverse, playing, select }) {
    const reel = useRef(null);
    const visible = useInView(reel);
    const [held, setHeld] = useState(false);
    const [focused, setFocused] = useState(false);
    const loop = items.length >= 4;
    useEffect(() => {
        if (!visible || !playing || held || focused || !loop) return;
        const el = reel.current;
        let x = el.scrollLeft, last = performance.now(), frame;
        let width = el.scrollWidth / 2;
        const observer = new ResizeObserver(() => { width = el.scrollWidth / 2; });
        observer.observe(el.firstElementChild);
        function tick(now) {
            x += Math.min(50, now - last) * (reverse ? -.036 : .036);
            last = now;
            x = (x + width) % width;
            el.scrollLeft = x;
            frame = requestAnimationFrame(tick);
        }
        frame = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [visible, playing, held, focused, loop, reverse, items.length]);

    return <div ref={reel} className="reel"
        onPointerEnter={e => e.pointerType === 'mouse' && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={e => setFocused(e.target.matches(':focus-visible'))} onBlur={() => setFocused(false)}>
        {[...items, ...(loop ? items : [])].map((item, index) =>
            <button key={index} className="work" tabIndex={index >= items.length ? -1 : 0}
                aria-hidden={index >= items.length || undefined} onClick={() => select(item)}>
                <span className="caption"><span>{String(item.number).padStart(2,'0')}</span>
                    {item.highlight || item.tags.slice(0,2).join(' / ')}</span>
                <span className="work-photo" onPointerMove={positionHint}>
                    <img loading="lazy" decoding="async" src={mediaUrl(item.image, 'preview')} alt=""/>
                    <span>{item.title}</span>
                    <small className="project-hint" aria-hidden="true">View project ↗</small>
                </span>
                <span className="caption">{item.title}<span>↗</span></span>
            </button>
        )}
    </div>;
}

export default function Projects() {
    const reduced = useReducedMotion();
    const [running, setRunning] = useState(!reduced);
    const [filter, setFilter] = useState('all');
    const [selected, setSelected] = useState(null);
    const rows = useRef(null);
    const { projects } = usePortfolio();
    const item = projects.find(p => p.id === selected);
    const shown = projects.map((p,i) => ({...p, number:i+1})).filter(p =>
        filter === 'all' || p.category === filter || (filter === 'hackathon' && p.hackathon));
    const split = Math.ceil(shown.length / 2);
    const groups = filter === 'all' && shown.length >= 8 ? [shown.slice(0,split), shown.slice(split)] : [shown];
    function step(direction) {
        setRunning(false);
        for (const row of rows.current.children) {
            const limit = row.scrollWidth - row.clientWidth;
            let left = row.scrollLeft + direction * row.firstElementChild.offsetWidth;
            if (row.scrollLeft >= limit-1 && direction > 0) left = 0;
            if (row.scrollLeft <= 1 && direction < 0) left = limit;
            row.scrollTo({left,behavior:reduced ? 'instant' : 'smooth'});
        }
    }

    return <section className="chapter" id="projects">
        <div className="work-header">
            <h2><i>P</i>rojects<sup>({shown.length})</sup></h2>
            <div className="filters">{Object.entries(filters).map(([f,label]) =>
                <button key={f} aria-pressed={f===filter} onClick={() => setFilter(f)}>{label}</button>
            )}</div>
            {shown.length > 1 && <div className="controls">
                <button aria-label="Previous projects" onClick={() => step(-1)}><ArrowLeft /></button>
                {groups[0].length >= 4 && <button aria-label={running ? 'Pause projects' : 'Play projects'}
                    onClick={() => setRunning(!running)}>{running ? <Pause /> : <Play />}</button>}
                <button aria-label="Next projects" onClick={() => step(1)}><ArrowRight /></button>
            </div>}
        </div>
        {!shown.length && <p className="empty-list">No projects in this category yet.</p>}
        <div ref={rows} onTouchStart={() => setRunning(false)} onWheel={e => e.deltaX && setRunning(false)}>
            {groups.filter(items => items.length).map((items,i) => <Reel key={filter+i} items={items} reverse={i===1}
                playing={running && !item} select={project => setSelected(project.id)} />)}
        </div>
        {item && <ProjectViewer item={item} close={() => setSelected(null)} />}
    </section>;
}

export function ProjectViewer({ item, close }) {
    const [video, setVideo] = useState(false);
    const demo = youtubeEmbed(item.ytLink);
    return <Viewer title={item.title} close={close}>
        {video && demo ? <iframe src={demo} title={item.title} allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-presentation"
            referrerPolicy="strict-origin-when-cross-origin"/> : <img src={mediaUrl(item.image)} alt={item.title}/>}
        <h3>{item.title}</h3>
        <small>{item.tags.join(' / ')}</small>
        <p>{item.desc}</p>
        <div className="resources">
            {Object.entries(projectLinks).map(([key,label]) => httpsLink(item[key]) &&
                <a key={key} href={httpsLink(item[key])} target="_blank" rel="noreferrer">{label} ↗</a>)}
            {demo && <button onClick={() => setVideo(!video)}>{video ? 'Screenshot' : 'Play demo'}</button>}
        </div>
    </Viewer>;
}
