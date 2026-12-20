import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useLenis } from 'lenis/react';

export default function Viewer({title, close, children}) {
    const ref = useRef(null);
    const lenis = useLenis();
    useEffect(() => {
        lenis?.stop();
        return () => lenis?.start();
    }, [lenis]);
    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);
    return <dialog ref={ref} data-lenis-prevent="" aria-label={title} onCancel={close}
        onClick={event => { if (event.target === ref.current) close(); }}>
        <article>
            <button className="close" aria-label="Close" onClick={close}><X size={20}/></button>
            {children}
        </article>
    </dialog>;
}
