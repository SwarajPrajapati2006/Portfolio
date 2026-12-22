import React from 'react';
import { useSectionScroll } from '../hooks/useSectionScroll';

export default function Footer({light,toggle}) {
    const scrollTo = useSectionScroll();
    return <footer>
        <span>© {new Date().getFullYear()} Swaraj Prajapati</span>
        <button onClick={toggle}>{light ? 'Dark' : 'Light'} mode</button>
        <button onClick={() => scrollTo('top')}>Back to top ↑</button>
    </footer>;
}
