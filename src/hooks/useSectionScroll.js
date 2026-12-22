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
        if (lenis) lenis.scrollTo(section, { immediate: reduced, duration: 1.15, easing: t => 1 - (1 - t) ** 4 });
        else section.scrollIntoView();
    };
}
