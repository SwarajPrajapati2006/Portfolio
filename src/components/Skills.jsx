import React, { useState } from 'react';
import { usePortfolio, mediaUrl } from '../portfolio';
import { m, AnimatePresence } from 'framer-motion';

export default function Skills() {
    const { skills, projects } = usePortfolio();
    const [selected, setActive] = useState(0);
    if (!skills.length) return <section className="chapter" id="skills"><h2>Technical <i>S</i>kills</h2>
        <p className="empty-list">No skills published yet.</p></section>;
    const active = Math.min(selected, skills.length - 1);
    const middle = Math.ceil(skills.length / 2);
    const skill = skills[active];
    function list(start, end) {
        return <div className="skill-list">
            {skills.slice(start,end).map((s,i) =>
                <button key={s.name} aria-pressed={active===start+i}
                    onPointerEnter={e => e.pointerType==='mouse' && setActive(start+i)}
                    onFocus={() => setActive(start+i)} onClick={() => setActive(start+i)}>
                    <span>{String(start+i+1).padStart(2,'0')}.</span> {s.name}
                </button>
            )}
        </div>;
    }
    return <section className="chapter" id="skills">
        <h2>Technical <i>S</i>kills</h2>
        <div className="skills-stage">
            {list(0,middle)}
            <div className="showcase">
                <div className="stack">
                    <AnimatePresence initial={false}>
                        {projects.length > 0 && [-1,1,0].map(offset => <m.img key={active+'-'+offset} alt=""
                            className={'layer layer'+offset} loading="lazy"
                            src={mediaUrl(projects[(active+offset+projects.length)%projects.length].image, 'thumb')}
                            initial={{clipPath:'inset(100% 0 0 0)'}} animate={{clipPath:'inset(0% 0 0 0)'}}
                            exit={{clipPath:'inset(0 0 100% 0)'}} transition={{duration:.5,ease:[.22,.7,.2,1]}} />)}
                    </AnimatePresence>
                    <div className="skill-logo">{mediaUrl(skill.icon) &&
                        <img loading="lazy" src={mediaUrl(skill.icon)} alt="" onError={e => e.target.style.display='none'} key={skill.icon}/>}</div>
                </div>
                <p aria-live="polite">{skill.name} &nbsp; / &nbsp; {skill.percent}%</p>
            </div>
            {list(middle,skills.length)}
        </div>
    </section>;
}
