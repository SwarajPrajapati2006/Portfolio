import React, { useEffect, useRef } from 'react';
import { motion, useSpring } from 'framer-motion';

const follow = { stiffness: 95, damping: 20, mass: 1 };

export default function PortraitLens() {
    const frame = useRef(null);
    const x = useSpring(0, follow);
    const y = useSpring(0, follow);

    useEffect(() => {
        const lens = frame.current;
        const hero = lens.parentElement;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

        function hide() {
            lens.classList.remove('visible');
        }

        function track(event) {
            // The navigation sits above the portrait in a separate element.
            if (reduced.matches || !event.isPrimary ||
                !event.target.closest('#hero, .over-photo')) {
                hide();
                return;
            }
            const bounds = hero.getBoundingClientRect();
            const left = event.clientX - bounds.left;
            const top = event.clientY - bounds.top;
            if (!lens.classList.contains('visible')) {
                x.jump(left);
                y.jump(top);
                lens.classList.add('visible');
            } else {
                x.set(left);
                y.set(top);
            }
        }

        function release(event) {
            if (event.pointerType !== 'mouse') hide();
        }

        window.addEventListener('pointermove', track);
        window.addEventListener('pointerdown', track);
        window.addEventListener('pointerup', release);
        window.addEventListener('pointercancel', hide);
        document.documentElement.addEventListener('pointerleave', hide);
        window.addEventListener('blur', hide);
        reduced.addEventListener('change', hide);
        return () => {
            window.removeEventListener('pointermove', track);
            window.removeEventListener('pointerdown', track);
            window.removeEventListener('pointerup', release);
            window.removeEventListener('pointercancel', hide);
            document.documentElement.removeEventListener('pointerleave', hide);
            window.removeEventListener('blur', hide);
            reduced.removeEventListener('change', hide);
        };
    }, [x, y]);

    return (
        <motion.div ref={frame} className="portrait-lens" aria-hidden="true" style={{ x, y }}>
            {[0, 1, 2, 3].map(corner => (
                <svg key={corner} viewBox="0 0 12 12" fill="none" stroke="currentColor">
                    <path d="M.5 12V4L4 .5H12" />
                </svg>
            ))}
        </motion.div>
    );
}
