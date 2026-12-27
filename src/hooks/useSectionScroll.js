import { useLenis } from 'lenis/react';
import { useReducedMotion } from 'framer-motion';

export function useSectionScroll() {
    const lenis = useLenis();
    const reduced = useReducedMotion();
    return id => {
        const section = document.getElementById(id);
        if (!section) return;
        section.tabIndex = -1;
        section.focus({ preventScroll: true });
        if (!lenis) {
            section.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
            return;
        }
        const distance = Math.abs(section.getBoundingClientRect().top);
        lenis.scrollTo(section, {
            immediate: reduced,
            duration: Math.min(1.45, .65 + distance / window.innerHeight * .35),
            easing: t => (1 - Math.cos(Math.PI * t)) / 2,
        });
    };
}
