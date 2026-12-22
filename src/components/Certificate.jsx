import React, { useState } from 'react';
import { usePortfolio, mediaUrl } from '../portfolio';
import Viewer from './Viewer';
import { FileText } from 'lucide-react';

export function CertificateImage({cert, className, size = 'thumb'}) {
    if (cert.image.endsWith('.pdf')) {
        return <span className="pdf-mark"><FileText size={40}/> PDF · {cert.title}</span>;
    }
    return <img className={className} loading="lazy" decoding="async" src={mediaUrl(cert.image, size)} alt={cert.title}/>;
}

export default function Certificate() {
    const { certificates } = usePortfolio();
    const [selected, setActive] = useState(0);
    const [opened, setOpened] = useState(null);
    if (!certificates.length) return <section className="chapter" id="certificates"><h2><i>C</i>ertificates &amp; Awards</h2>
        <p className="empty-list">No certificates published yet.</p></section>;
    const active = Math.min(selected, certificates.length - 1);
    const preview = i => <button className="award-preview" onClick={() => setOpened(certificates[i])}>
        <CertificateImage key={i} cert={certificates[i]}/>
    </button>;
    return <section className="chapter" id="certificates">
        <h2><i>C</i>ertificates &amp; Awards</h2>
        <div className="awards">
            {preview(active)}
            <div className="award-list">
                {certificates.map((cert,i) => <button key={cert.id || cert.image}
                    onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}
                    className={active===i ? 'current' : ''} onClick={() => setOpened(cert)}>
                    <span>{cert.title}</span>
                    <small>{[cert.issuer,cert.date].filter(Boolean).join(' / ') || 'Credential 0'+(i+1)} ↗</small>
                </button>)}
            </div>
            {preview((active+1)%certificates.length)}
        </div>
        {opened && <Viewer title={opened.title} close={() => setOpened(null)}>
            <CertificateImage className="credential" size="original" cert={opened}/>
            <h3>{opened.title}</h3>
            <small>{opened.issuer} {opened.date}</small>
            <p>{opened.description}</p>
            <a className="action" href={mediaUrl(opened.link) || mediaUrl(opened.image)}
                target="_blank" rel="noreferrer">View credential ↗</a>
        </Viewer>}
    </section>;
}
