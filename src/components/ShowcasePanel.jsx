import React, { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUp, Pause, Play, Plus, X } from 'lucide-react';
import { defaultShowcase, showcaseLimit, showcaseProjects } from '../showcase';
import { ProjectArt } from './FeaturedWork';
import { mediaUrl } from '../portfolio';

export default function ShowcasePanel({ projects, version, draft, change, publish, busy, goToProjects }) {
    const [active, setActive] = useState(0);
    const [stopped, setStopped] = useState(false);
    const reduced = useReducedMotion();
    const paused = stopped || reduced;

    if (draft && draft.version !== version) return <>
        <p role="alert">Projects changed while you were editing. Load the latest selection before publishing.</p>
        <button className="primary" onClick={() => change(null)}>Load latest selection</button>
    </>;
    if (!projects.length) return <>
        <p>Add a project to show it on the homepage.</p>
        <button className="primary" onClick={goToProjects}>Go to projects</button>
    </>;

    const published = showcaseProjects(projects);
    const automatic = draft ? draft.ids === null : !published[0].showcasePosition;
    const slides = !draft ? published : automatic ? defaultShowcase(projects)
        : draft.ids.map(id => projects.find(project => project.id === id));
    const index = Math.min(active, slides.length - 1);
    const item = slides[index];
    const available = projects.filter(project => !slides.includes(project));

    function arrange(next, focus) {
        setActive(focus);
        change({ version, ids: next.map(project => project.id) });
    }
    function swap(from, to) {
        const next = slides.slice();
        [next[from], next[to]] = [next[to], next[from]];
        arrange(next, to);
    }

    return <section className="showcase-panel">
        <h2>Homepage showcase</h2>
        <p>Choose up to three projects to show after About Me. The first opens by default. Your gallery order stays the same.</p>
        <div className="showcase-layout">
            <fieldset disabled={busy}>
                <legend>{automatic ? 'Automatic selection' : 'Custom selection'}{draft && ' · Unsaved'}</legend>
                {slides.map((slide, i) => <div key={i} className="showcase-slot" data-active={i === index}>
                    <button aria-label={'Preview ' + slide.title} aria-pressed={i === index} onClick={() => setActive(i)}>
                        <img src={mediaUrl(slide.image, 'thumb')} alt="" />
                    </button>
                    <label>Slide {i + 1}
                        <select value={slide.id} onFocus={() => setActive(i)} onChange={e => {
                            const next = slides.slice();
                            next[i] = projects.find(p => String(p.id) === e.target.value);
                            arrange(next, i);
                        }}>
                            {[slide, ...available].map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                        </select>
                    </label>
                    <div>
                        <button disabled={i === 0} aria-label={'Move ' + slide.title + ' up'} onClick={() => swap(i, i - 1)}><ArrowUp size={16}/></button>
                        <button disabled={i === slides.length - 1} aria-label={'Move ' + slide.title + ' down'} onClick={() => swap(i, i + 1)}><ArrowDown size={16}/></button>
                        <button disabled={slides.length === 1} aria-label={'Remove ' + slide.title + ' from showcase'}
                            onClick={() => arrange(slides.filter(p => p !== slide), Math.max(0, i - 1))}><X size={16}/></button>
                    </div>
                </div>)}
                {slides.length < showcaseLimit && available.length > 0 &&
                    <button onClick={() => arrange([...slides, available[0]], slides.length)}><Plus size={16}/> Add slide</button>}
                <p>{automatic ? 'Save this order to keep it when you add new projects.' : 'New projects will appear in the gallery only.'}</p>
                <div className="admin-actions">
                    <button className="primary" disabled={!draft && !automatic}
                        onClick={() => publish(draft ? draft.ids : slides.map(p => p.id))}>
                        {busy ? 'Publishing…' : 'Save & publish'}
                    </button>
                    {draft && <button onClick={() => change(null)}>Discard changes</button>}
                    {!automatic && <button onClick={() => { setActive(0); change({version, ids:null}); }}>Use automatic selection</button>}
                </div>
            </fieldset>
            <div className={'showcase-preview' + (paused ? ' paused' : '')}>
                <div>
                    <small>Preview · {index + 1} / {slides.length}</small>
                    {!reduced && <button aria-label={stopped ? 'Play preview' : 'Pause preview'} onClick={() => setStopped(!stopped)}>
                        {stopped ? <Play size={15}/> : <Pause size={15}/>}
                    </button>}
                </div>
                <ProjectArt item={item} paused={paused}/>
                <h3 aria-live="polite">{item.title}</h3>
            </div>
        </div>
    </section>;
}
