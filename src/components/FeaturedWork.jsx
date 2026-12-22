import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInView } from 'framer-motion';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { mediaUrl, usePortfolio } from '../portfolio';
import { ProjectViewer } from './Projects';
import { categories, featuredOrder } from './work';
import '../styles/featured.css';

const number = n => String(n).padStart(2, '0');

function splitTitle(title) {
    const parts = title.trim().split(/\s+|(?<=[a-z])(?=[A-Z])/);
    if (parts.length === 1) return [title, ''];
    const middle = Math.ceil(parts.length / 2);
    return [parts.slice(0, middle).join(' '), parts.slice(middle).join(' ')];
}

export default function FeaturedWork() {
    const { projects } = usePortfolio();
    return projects.length ? <Slider items={featuredOrder(projects)} /> : null;
}

function Slider({ items }) {
    const [current, setCurrent] = useState(0);
    const [selected, setSelected] = useState(null);
    const section = useRef(null);
    const visible = useInView(section, { amount: .1 });
    const touch = useRef(null);
    const count = items.length;

    const index = current % count;
    const item = items[index];
    const [first, last] = splitTitle(item.title);
    const adjacent = by => (index + by + count) % count;
    const step = by => setCurrent(adjacent(by));
    const source = mediaUrl(item.image, 'preview');

    function swipe(event) {
        if (!touch.current) return;
        const dx = event.changedTouches[0].clientX - touch.current.clientX;
        const dy = event.changedTouches[0].clientY - touch.current.clientY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
        touch.current = null;
    }

    return <>
        <section ref={section} id="featured" className={visible ? 'featured' : 'featured waiting'}
            aria-label="Featured projects" aria-roledescription="carousel"
            onKeyDown={event => {
                if (event.key === 'ArrowLeft') step(-1);
                if (event.key === 'ArrowRight') step(1);
            }}
            onTouchStart={e => { touch.current = e.touches[0]; }}
            onTouchEnd={swipe}>
            <div className="feature-backdrop" key={'background-' + item.id}>
                <img src={source} alt="" decoding="async" loading="lazy" />
            </div>
            {count > 1 && [-1, 1].map(by => {
                const other = items[adjacent(by)];
                return <button key={by} className={'film-frame ' + (by < 0 ? 'previous' : 'next')}
                    aria-label={(by < 0 ? 'Previous' : 'Next') + ' project, ' + other.title} onClick={() => step(by)}>
                    <img src={mediaUrl(other.image, 'thumb')} alt="" decoding="async" loading="lazy" />
                </button>;
            })}
            <div className="feature-stage" aria-live="polite" aria-atomic="true">
                <h2 className="feature-title" key={item.id} aria-label={item.title}
                    style={{ '--title-length': Math.max(11, item.title.length) }}>
                    <span><i>{first.slice(0, 1)}</i>{first.slice(1)}</span>
                    <span>{last}</span>
                </h2>
                <button className="feature-open" aria-label={'View project, ' + item.title} onClick={() => setSelected(item)}>
                    <small className="feature-meta"><span>Featured work</span><span>{categories[item.category] || 'Project'}</span></small>
                    <span key={item.id} className="feature-image" data-source={item.image}>
                        <img src={source} alt="" decoding="async" loading="lazy" />
                    </span>
                    <small className="feature-meta"><span>{number(index + 1)}.</span>View project ↗<span>.{number(count)}</span></small>
                </button>
            </div>
            <div className="feature-bar">
                <small>© {new Date().getFullYear()}</small>
                <small>Slider &nbsp;/&nbsp; <Link to="/projects">List</Link></small>
                {count > 1 && <div className="controls">
                    <button aria-label="Previous slide" onClick={() => step(-1)}><ArrowUp /></button>
                    <button aria-label="Next slide" onClick={() => step(1)}><ArrowDown /></button>
                </div>}
                <Link to="/about">About me ↗</Link>
            </div>
        </section>
        {selected && <ProjectViewer item={selected} close={() => setSelected(null)} />}
    </>;
}
