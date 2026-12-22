import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const routeTitles = {
    '/admin': 'Portfolio admin | Swaraj Prajapati',
    '/': 'Swaraj Prajapati | Full Stack Developer',
    '/about': 'About | Swaraj Prajapati',
    '/skills': 'Skills & Expertise | Swaraj Prajapati',
    '/projects': 'Projects | Swaraj Prajapati',
    '/certificates': 'Certificates | Swaraj Prajapati',
    '/contact': 'Contact | Swaraj Prajapati'
};

export function usePageTitle() {
    const location = useLocation();

    useEffect(() => {
        const pathname = location.pathname.replace(/\/$/, '') || '/';
        const newTitle = routeTitles[pathname] || routeTitles['/'];
        document.title = newTitle;
        const canonical = 'https://swarajprajapati.me' + pathname;
        document.querySelector('link[rel="canonical"]').href = canonical;
        document.querySelector('meta[property="og:url"]').content = canonical;
        document.querySelector('meta[property="og:title"]').content = newTitle;
    }, [location]);
}

export default usePageTitle;
