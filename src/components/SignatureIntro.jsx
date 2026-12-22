import React, { useEffect } from 'react';
import { mediaUrl, usePortfolio } from '../portfolio';
import { featuredOrder } from './work';
import '../styles/intro.css';

// Each continuous pen stroke has a start time and duration in seconds.
const speed = 1.65;
const strokes = [
    // Swaraj
    [0.08, .48, 'M89 63 C135 19 75 8 30 35 C-29 72 122 87 95 129 C70 169 -25 151 6 121 C28 99 86 129 123 88'],
    [.54, .24, 'M123 88 C100 157 127 155 151 98 C135 159 171 149 185 105 C194 76 173 84 184 101 Q193 113 214 99'],
    [.77, .17, 'M232 101 C222 73 177 129 199 139 Q212 145 235 93 C221 148 240 151 260 101'],
    [.93, .13, 'M260 101 L252 138 Q267 71 267 94 Q269 114 295 99'],
    [1.05, .17, 'M315 101 C305 73 260 129 282 139 Q295 145 318 93 C304 150 331 145 351 95'],
    [1.21, .21, 'M351 95 C345 150 343 211 311 200 C291 192 333 145 397 112'],
    [1.43, .045, 'M354 72 l2 -3', 7],
    // Prajapati
    [1.52, .18, 'M470 35 C457 74 443 145 424 167'],
    [1.69, .34, 'M399 83 C377 50 529 -13 546 41 C560 86 438 119 449 98 C456 85 505 122 524 96'],
    [2.02, .13, 'M524 96 L514 138 Q530 71 531 94 Q533 114 559 99'],
    [2.14, .16, 'M579 101 C569 73 524 129 546 139 Q559 145 582 93 C568 150 595 145 615 95'],
    [2.29, .19, 'M615 95 C609 150 607 211 575 200 C555 192 613 126 648 103'],
    [2.49, .04, 'M618 72 l2 -3', 7],
    [2.54, .15, 'M669 101 C659 73 614 129 636 139 Q649 145 672 93 C658 148 681 146 699 98'],
    [2.68, .18, 'M699 98 Q685 176 673 198 C676 159 719 65 732 101 C743 132 692 152 702 131 Q706 125 720 134 Q732 143 756 108'],
    [2.85, .16, 'M782 101 C772 73 727 129 749 139 Q762 145 785 93 C771 150 799 146 823 92'],
    [3, .12, 'M823 92 L841 44 C808 133 799 170 863 95'],
    [3.11, .14, 'M863 95 C833 177 904 121 948 102'],
    [3.26, .04, 'M868 72 l2 -3', 7],
    [3.31, .085, 'M788 80 Q845 69 903 76', 3],
    [3.42, .27, 'M135 191 C344 152 804 149 958 179', 2.6],
];

function Filmstrip({ items, side }) {
    const left = side === 'left';
    return <span className={'intro-strip ' + side}>
        {Array.from({ length: 6 }, (_, i) => {
            const offset = (left ? -1 : 1) * (i + 1);
            const project = items[(offset % items.length + items.length) % items.length];
            return <img key={i} src={mediaUrl(project.image, 'thumb')} decoding="async" alt="" />;
        })}
    </span>;
}

export default function SignatureIntro({ onFinish }) {
    const { projects } = usePortfolio();
    const items = featuredOrder(projects);
    useEffect(() => {
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const skip = event => { if (event.key === 'Escape') onFinish(); };
        document.addEventListener('keydown', skip);
        motion.addEventListener('change', onFinish);
        return () => {
            document.removeEventListener('keydown', skip);
            motion.removeEventListener('change', onFinish);
        };
    }, [onFinish]);

    return (
        <button className="signature-intro" aria-label="Swaraj Prajapati — Skip intro" onClick={onFinish}
            onAnimationEnd={event => {
                if (event.target === event.currentTarget) onFinish();
            }}>
            {items.length > 1 && <>
                <Filmstrip side="left" items={items} />
                <Filmstrip side="right" items={items} />
            </>}
            <svg className="autograph" viewBox="-24 -20 1030 292" aria-hidden="true" fill="none" stroke="currentColor"
                strokeLinecap="round" strokeLinejoin="round">
                <g transform="rotate(-4 480 115) translate(40 0) skewX(-17)">
                    {strokes.map(([start, duration, d, width = 4.2]) =>
                        <path key={start} d={d} pathLength="1" strokeWidth={width}
                            style={{ animationDelay: start / speed + 's', animationDuration: duration / speed + 's' }} />
                    )}
                </g>
            </svg>
            <span className="intro-count" aria-hidden="true">
                {[0, 1].map(digit => <span key={digit}>{'0123456789'.split('').map(n => <span key={n}>{n}</span>)}</span>)}
            </span>
            <span className="intro-name" aria-hidden="true">
                <span><i>S</i>waraj</span><span><i>P</i>rajapati</span>
            </span>
            <span className="skip-intro">Skip intro ↗</span>
        </button>
    );
}
