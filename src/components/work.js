import bentleyImg from '../assets/bentley.png';
import joshImg from '../assets/josh app.png';
import notesImg from '../assets/sticky notes.png';
import textToSpeechImg from '../assets/text to speech convertor.png';
import worldAtlasImg from '../assets/World Atlas.png';
import foodGalaxyImg from '../assets/Food Galaxy.png';
import gapGraphImg from '../assets/GapGraph.png';
import flowTrackImg from '../assets/Flow-Track.png';
import orderPulseImg from '../assets/Order_pulse.png';

import irctcImg from '../assets/IRctc hackathon.png';

const originals = [
    {
        title: 'Flow-Track',
        desc: 'A robust, enterprise-grade project management and issue tracking system. Features interactive Kanban boards, sprint planners, workflow automation, and deep analytics.',
        tags: ['React', 'Node.js', 'Express', 'MongoDB', 'TailwindCSS'],
        github: 'https://github.com/SwarajPrajapati2006/flowTrack',
        link: 'https://flow-track-tawny.vercel.app',
        image: flowTrackImg,
        readme: 'https://github.com/SwarajPrajapati2006/flowTrack/blob/main/README.md',
        ytLink: 'https://www.youtube.com/embed/KwExE6OuBHU',
        postman: 'https://documenter.getpostman.com/view/50840877/2sBXqKnewR',
        category: 'fullstack'
    },
    {
        title: 'OrderPulse',
        desc: 'A high-performance full-stack inventory and order tracking dashboard designed for scale. Featuring authentication, real-time analytics, status pipelines, and deep telemetry.',
        tags: ['React', 'Node.js', 'MongoDB', 'Express', 'Vite'],
        github: 'https://github.com/SwarajPrajapati2006/amazon_orders_swaraj_prajapati',
        link: 'https://order-pulse-swaraj.vercel.app/login',
        image: orderPulseImg,
        readme: 'https://github.com/SwarajPrajapati2006/amazon_orders_swaraj_prajapati/blob/main/README.md',
        category: 'fullstack'
    },
    {
        title: 'GapGraph AI',
        desc: 'AI-powered career gap analysis tool that helps users identify skill gaps and generate personalized learning roadmaps.',
        tags: ['React', 'Generative AI', 'Analysis'],
        github: 'https://github.com/SwarajPrajapati2006/GapGraph',
        link: 'https://gap-graph.vercel.app/upload',
        image: gapGraphImg,
        readme: 'https://github.com/SwarajPrajapati2006/GapGraph#readme',
        hackathon: true,
        highlight: 'Built in 24hrs · AI/ML Integration',
        category: 'fullstack'
    },
    {
        title: 'Bentley Clone',
        desc: 'A premium, responsive landing page clone of the Bentley Motors website, featuring luxury aesthetics and smooth transitions.',
        tags: ['HTML5', 'CSS3', 'Responsive Design'],
        github: 'https://github.com/SwarajPrajapati2006/Projects',
        link: 'https://luxury-choux-7ba7a1.netlify.app/',
        image: bentleyImg,
        readme: 'https://github.com/SwarajPrajapati2006/Projects/tree/main/Bentley%20clone',
        ytLink: 'https://www.youtube.com/embed/FrVXoVzK4Ys',
        category: 'frontend'
    },
    {
        title: 'World Atlas',
        desc: 'Explore the world with an interactive atlas application displaying country data, flags, and more.',
        tags: ['React', 'TailwindCSS', 'API'],
        github: 'https://github.com/SwarajPrajapati2006/World-Atlas',
        link: 'https://world-atlas-bay.vercel.app',
        image: worldAtlasImg,
        readme: 'https://github.com/SwarajPrajapati2006/World-Atlas#readme',
        ytLink: 'https://www.youtube.com/embed/HeVc8S2kHTI',
        category: 'frontend'
    },
    {
        title: 'Food Galaxy',
        desc: 'A vibrant food discovery platform showcasing various cuisines and recipes with an engaging user interface.',
        tags: ['React', 'CSS', 'Vite'],
        github: 'https://github.com/SwarajPrajapati2006/Food-Galaxy',
        link: 'https://food-galaxy.vercel.app',
        image: foodGalaxyImg,
        readme: 'https://github.com/SwarajPrajapati2006/Food-Galaxy#readme',
        ytLink: 'https://www.youtube.com/embed/Njp-wXsKDq0',
        category: 'frontend'
    },
    {
        title: 'Josh Talks Clone',
        desc: 'A comprehensive clone of the Josh Talks platform, focusing on video presentation and inspiring content layout.',
        tags: ['HTML5', 'CSS3', 'Layout Design'],
        github: 'https://github.com/SwarajPrajapati2006/Projects',
        link: 'https://joshtalks.netlify.app/',
        image: joshImg,
        readme: 'https://github.com/SwarajPrajapati2006/Projects/tree/main/Josh%20Talks%20clone',
        ytLink: 'https://www.youtube.com/embed/sLckr0J4tCg',
        category: 'frontend'
    },
    {
        title: 'Notes App',
        desc: 'A powerful React-based note-taking application features intuitive UI and efficient client-side data management.',
        tags: ['React', 'Vite', 'HMR'],
        github: 'https://github.com/SwarajPrajapati2006/Projects',
        link: 'https://keepnotes56.netlify.app/',
        image: notesImg,
        readme: 'https://github.com/SwarajPrajapati2006/Projects/tree/main/notesapp/notes',
        category: 'frontend'
    },
    {
        title: 'Text to Speech',
        desc: 'A sleek utility tool that converts written text into audible speech using browser synthesis APIs.',
        tags: ['JavaScript', 'Web Speech API', 'UI/UX'],
        github: 'https://github.com/SwarajPrajapati2006/Projects',
        link: 'https://speechconverter1.netlify.app/',
        image: textToSpeechImg,
        readme: 'https://github.com/SwarajPrajapati2006/Projects/tree/main/text_to_speech',
        category: 'frontend'
    },
    {
        title: 'IRCTC Re-Design',
        category: 'hackathon',
        desc: 'A modern, user-friendly redesign of the IRCTC railway booking platform with improved UI/UX, faster navigation, and enhanced accessibility features. Built during a hackathon.',
        tags: ['React', 'Hackathon', 'UI/UX', 'Vercel'],
        github: 'https://github.com/SwarajPrajapati2006/IRCTC-Re-Design',
        link: 'https://irctc-re-design.vercel.app',
        image: irctcImg,
        readme: 'https://github.com/SwarajPrajapati2006/IRCTC-Re-Design/blob/main/README.md',
        ytLink: 'https://www.youtube.com/embed/I-nk-hxC4sA',
        highlight: 'UI/UX Redesign · Railway Booking',
    },
];

// Store stable references instead of the filenames generated by each Vite build.
export const projectImages = new Map();
export const starterProjects = originals.map(({image, ...project}) => {
    const id = project.title.toLowerCase().replaceAll(' ', '-');
    const key = 'project:' + id;
    projectImages.set(key, image);
    return { ...project, id, image:key };
});

export const categories = { fullstack:'Full stack', frontend:'Frontend', hackathon:'Hackathons' };
export const projectLinks = { link:'Live site', github:'GitHub', readme:'Readme', postman:'API docs' };

export function httpsLink(value) {
    if (!value) return '';
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
    } catch { return ''; }
}

export function youtubeEmbed(value) {
    const link = httpsLink(value);
    if (!link) return '';
    const url = new URL(link);
    const host = url.hostname.replace(/^(www\.|m\.)/, '');
    const [,type,video] = url.pathname.split('/');
    const id = host === 'youtu.be' ? type
        : host === 'youtube.com' && type === 'watch' ? url.searchParams.get('v')
        : ['youtube.com','youtube-nocookie.com'].includes(host) && ['embed','shorts'].includes(type) ? video : '';
    return /^[\w-]{11}$/.test(id) ? 'https://www.youtube.com/embed/' + id : '';
}
