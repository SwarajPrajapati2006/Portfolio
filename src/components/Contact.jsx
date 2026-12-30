import React from 'react';
import { ArrowUpRight, Send } from 'lucide-react';
import { m, useReducedMotion } from 'framer-motion';
import '../styles/contact.css';

const socials = [
    ['GitHub', 'https://github.com/SwarajPrajapati2006'],
    ['LinkedIn', 'https://www.linkedin.com/in/swaraj-prajapati-435410369/'],
    ['YouTube', 'https://www.youtube.com/@77Ff77'],
    ['LeetCode', 'https://leetcode.com/SwarajPrajapati2006'],
];

export default function Contact() {
    const reduced = useReducedMotion();
    const [status, setStatus] = React.useState('');
    const [showPopup, setShowPopup] = React.useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setShowPopup(false);
        setStatus('Sending...');

        const form = e.target;
        const formData = new FormData(form);

        try {
            // Formspree form connected - messages sent to swaraj.prajapati.cg@gmail.com
            const response = await fetch('https://formspree.io/f/mlgpagel', {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                setStatus('');
                setShowPopup(true);
                form.reset();
                setTimeout(() => setShowPopup(false), 5000);
            } else {
                const data = await response.json();
                setStatus(data.errors ? data.errors.map(err => err.message).join(', ') : 'Oops! Something went wrong.');
            }
        } catch (error) {
            setStatus('Connection error. Please try again.');
        }
    };
    return <section className="chapter" id="contact" aria-labelledby="contact-heading">
        <div className="contact-grid">
            <div className="contact-intro">
                <p className="label">Contact me</p>
                <h2 id="contact-heading">Let’s <i>talk.</i></h2>
                <p className="contact-note">Have a project in mind? Tell me what you’re building and how I can help.</p>
                <a className="address" href="mailto:swaraj.prajapati.cg@gmail.com">swaraj.prajapati.cg@gmail.com <ArrowUpRight aria-hidden="true" /></a>
                <div className="resources">
                    {socials.map(([name, href]) => <a key={name} href={href}>{name} ↗</a>)}
                </div>
            </div>
            <m.form method="post" onSubmit={handleSubmit}
                initial={reduced ? false : { opacity: 0, y: 45, rotate: 4 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: .12 }}
                transition={{ duration: reduced ? 0 : .85, ease: [.2,.75,.2,1] }}>
                <div className="postmark">
                    <div>To <i>Swaraj Prajapati</i><small>Ahmedabad, Gujarat</small></div>
                    <span aria-hidden="true">SP</span>
                </div>
                <input type="text" name="_gotcha" hidden tabIndex={-1} autoComplete="off"/>
                <label>Name<input name="name" placeholder="Your name" maxLength={100} required autoComplete="name" /></label>
                <label>Email<input type="email" name="email" placeholder="you@example.com" maxLength={254} required autoComplete="email" /></label>
                <label>Message<textarea name="message" placeholder="Tell me about your idea…" rows="3" maxLength={5000} required /></label>
                <button disabled={status==='Sending...'}>{status==='Sending...' ? 'Sending…' : 'Send message'} <Send size={17} aria-hidden="true" /></button>
                <p role="status">{status || (showPopup && 'Message sent. Thank you!')}</p>
            </m.form>
        </div>
    </section>;
}
