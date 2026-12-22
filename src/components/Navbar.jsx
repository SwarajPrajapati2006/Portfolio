import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../portfolio';

export default function Navbar({ path }) {
    const [open, setOpen] = useState(false);
    const { resumeUrl } = usePortfolio();
    const overPhoto = path === '/' || path === '/about';
    const item = (id, label) =>
        <Link to={'/' + id} aria-label={label} aria-current={path === '/' + id ? 'page' : undefined}>
            <span data-label={label}>{label}</span>
        </Link>;
    return (
        <header className={'mast ' + (overPhoto ? 'over-photo' : '')} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
            <Link to="/" className="signature" aria-label="Swaraj Prajapati home" onClick={() => setOpen(false)}>
                <svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true">
                    <path d="M299 49C264 72 191 42 129 100C97 130 84 184 130 223C160 248 236 292 270 317C297 337 291 367 260 388C307 372 325 343 320 303C312 259 270 235 225 203C186 176 145 149 158 110C173 61 260 62 271 113C278 91 288 67 299 49Z" />
                    <path d="M229 119C287 119 346 116 375 116C444 116 488 150 478 215C467 277 409 311 319 309L318 301C369 298 395 253 405 214C418 154 393 122 337 127C325 153 312 204 298 246L246 207C256 160 285 126 228 122Z" />
                    <path d="M220 295L270 329L244 415C237 443 241 454 272 459L271 462H129L130 459C166 455 175 445 184 413C106 430 39 407 33 354C28 308 83 269 140 262C52 309 88 406 189 400Z" />
                </svg>
                <span><i>S</i>waraj <i>P</i>rajapati</span>
            </Link>
            <span className="edition">Full stack developer</span>
            <button className="menu" aria-controls="navigation" aria-expanded={open}
                onClick={() => setOpen(!open)}>{open ? 'Close −' : 'Menu +'}</button>
            <nav id="navigation" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
                <div>{item('projects', 'Work')}{item('skills', 'Skills')}</div>
                <div>{item('certificates', 'Certificates')}{item('about', 'About')}</div>
                <div>{item('contact', 'Contact')}{resumeUrl && <a href={resumeUrl} aria-label="Resume" target="_blank" rel="noreferrer"><span data-label="Resume ↗">Resume ↗</span></a>}</div>
            </nav>
        </header>
    );
}
