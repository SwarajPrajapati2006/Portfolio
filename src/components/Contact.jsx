import React from 'react';
export default function Contact() {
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
return <section className="chapter" id="contact">
        <h2>Get in <i>T</i>ouch</h2>
        <div className="contact-grid">
            <div>
                <p className="label">Ahmedabad, Gujarat</p>
                <a className="address" href="mailto:swaraj.prajapati.cg@gmail.com">swaraj.prajapati.cg@gmail.com</a>
                <div className="resources">
                    <a href="https://github.com/SwarajPrajapati2006">GitHub ↗</a>
                    <a href="https://www.linkedin.com/in/swaraj-prajapati-435410369/">LinkedIn ↗</a>
                    <a href="https://www.youtube.com/@77Ff77">YouTube ↗</a>
                    <a href="https://leetcode.com/SwarajPrajapati2006">LeetCode ↗</a>
                </div>
            </div>
            <form method="post" onSubmit={handleSubmit}>
                <input type="text" name="_gotcha" hidden tabIndex={-1} autoComplete="off"/>
                <label>Name<input name="name" maxLength={100} required autoComplete="name" /></label>
                <label>Email<input type="email" name="email" maxLength={254} required autoComplete="email" /></label>
                <label>Message<textarea name="message" rows="3" maxLength={5000} required /></label>
                <button className="action" disabled={status==='Sending...'}>Send message ↗</button>
                <p role="status">{status || (showPopup && 'Message sent. Thank you!')}</p>
            </form>
        </div>
    </section>;
}
