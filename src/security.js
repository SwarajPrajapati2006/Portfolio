// Public data can contain external links. Always re-validate when rendering.
export function httpsLink(value) {
    if (typeof value !== 'string' || !/^https:\/\//i.test(value) || /[\x00-\x1f\\]/.test(value)) return '';
    try {
        const url = new URL(value);
        return !url.username && !url.password ? url.href : '';
    } catch { return ''; }
}

export function youtubeEmbed(value) {
    const link = httpsLink(value);
    if (!link) return '';
    const url = new URL(link);
    const host = url.hostname.replace(/^(www\.|m\.)/, '');
    const [, type, video] = url.pathname.split('/');
    const id = host === 'youtu.be' ? type
        : host === 'youtube.com' && type === 'watch' ? url.searchParams.get('v')
        : ['youtube.com','youtube-nocookie.com'].includes(host) && ['embed','shorts'].includes(type) ? video : '';
    return /^[\w-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id : '';
}

const extensions = new Map([
    ['image/png', 'png'], ['image/jpeg', 'jpg'], ['image/webp', 'webp'], ['application/pdf', 'pdf'],
]);

// Early feedback for the owner. Bucket restrictions and RLS remain the server-side controls.
export async function validateUpload(file, folder) {
    const ext = extensions.get(file?.type);
    const allowed = folder === 'resume' ? ext === 'pdf'
        : ['profile', 'projects', 'skills', 'certificates'].includes(folder)
            && (ext !== 'pdf' || folder === 'certificates');
    if (!ext || !allowed || !file.size) throw new Error('Choose a supported, non-empty file.');
    if (file.size > 10 * 1024 * 1024) throw new Error('Choose a file up to 10 MB.');

    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const startsWith = (...prefix) => prefix.every((b, i) => bytes[i] === b);
    const header = String.fromCharCode(...bytes);
    const matches = {
        png: startsWith(137, 80, 78, 71, 13, 10, 26, 10),
        jpg: startsWith(255, 216, 255),
        webp: header.startsWith('RIFF') && header.slice(8) === 'WEBP',
        pdf: header.startsWith('%PDF-'),
    };
    if (!matches[ext]) throw new Error('The file contents do not match the selected format.');
    if (ext !== 'pdf') {
        const bitmap = await createImageBitmap(file).catch(() => null);
        if (!bitmap) throw new Error('Choose a readable image.');
        bitmap.close();
    }
    return ext;
}
