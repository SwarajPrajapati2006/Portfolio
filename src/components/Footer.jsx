import React from 'react';
export default function Footer({light,toggle}) {
    return <footer>
        <span>© {new Date().getFullYear()} Swaraj Prajapati</span>
        <button onClick={toggle}>{light ? 'Dark' : 'Light'} mode</button>
        <a href="#top">Back to top ↑</a>
    </footer>;
}
