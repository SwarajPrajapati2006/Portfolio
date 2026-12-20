import React from 'react';
import { motion } from 'framer-motion';
import { usePortfolio, mediaUrl, portraits } from '../portfolio';

export default function About() {
    const { profile, resumeUrl } = usePortfolio();
    return <section id="about" className="bio chapter">
        <motion.figure initial={{clipPath:'inset(0 0 28% 0)'}} whileInView={{clipPath:'inset(0 0 0% 0)'}}
            viewport={{once:true}} transition={{duration:1.15, ease:[.2,.7,.2,1]}}>
            <img src={mediaUrl(profile.about_image) || portraits.about_image} alt="Swaraj Prajapati in profile" loading="lazy"/>
        </motion.figure>
        <motion.div initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.8}}>
            <h2 className="label">About me</h2>
            <p className="lead">I’m Swaraj Prajapati, a computer science engineering student and full-stack developer based in Ahmedabad, India.</p>
            <p>I build web applications with React, Node.js and MongoDB. I like working on both sides of the screen, from the way a Kanban card moves to the API that saves its new position.</p>
            <p>My projects include tools for tracking orders, planning sprints and finding gaps between a résumé and a job description. I enjoy debugging with a team as much as building on my own.</p>
            <p className="lead">Available for project work, 30–40 hours a week.</p>
            {resumeUrl && <a className="action" href={resumeUrl} target="_blank" rel="noreferrer">View résumé ↗</a>}
        </motion.div>
    </section>;
}
