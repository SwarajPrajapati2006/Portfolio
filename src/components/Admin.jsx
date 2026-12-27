import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, LogOut, Plus, Pencil, Trash2, Layers } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { usePortfolio, portraits, initial, mediaUrl, originalResume } from '../portfolio';
import { categories, projectLinks, httpsLink, youtubeEmbed, starterProjects } from './work';
import '../styles/admin.css';
import { CertificateImage } from './Certificate';
import { validateUpload } from '../security';
import { setShowcase, showcaseProjects } from '../showcase';
import ShowcasePanel from './ShowcasePanel';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const owner = import.meta.env.VITE_PORTFOLIO_OWNER_ID;
const db = url && key ? createClient(url, key, {
    auth: { detectSessionInUrl: false, storage: window.sessionStorage },
}) : null;

const sections = { projects: 'Projects', showcase: '3D showcase', resume: 'Résumé', certificates: 'Certificates', skills: 'Skills', profile: 'Photos' };
const itemNames = { projects:'project', certificates:'certificate', skills:'skill' };
const photoNames = { hero_image: 'Homepage background', about_image: 'About portrait' };
const images = 'image/jpeg,image/png,image/webp';
const bucket = 'portfolio-media';

function Login() {
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    async function login(event) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setBusy(true);
        setMessage('');
        try {
            const { error } = await db.auth.signInWithPassword({
                email: form.get('email').trim(), password: form.get('password'),
            });
            if (error) throw error;
        } catch {
            setMessage('Sign-in failed. Check your email and password or try again later.');
        } finally { setBusy(false); }
    }
    return <section className="login-panel">
        <img src="/brand/sp-144.png" width="64" alt="SP"/>
        <small>Swaraj Prajapati / Private access</small>
        <h1>Portfolio <i>admin</i></h1>
        <form method="post" onSubmit={login}>
            <label>Email<input name="email" type="email" autoComplete="username" required /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
            {message && <p role="alert">{message}</p>}
            <button className="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in →'}</button>
        </form>
    </section>;
}

export default function Admin() {
    const [user, setUser] = useState(undefined);
    const [error, setError] = useState('');
    useEffect(() => {
        const robots = document.querySelector('meta[name="robots"]');
        const previous = robots?.content;
        if (robots) robots.content = 'noindex,nofollow';
        const subscription = db?.auth.onAuthStateChange((event, session) => {
            setUser(session?.user ?? null);
        });
        return () => {
            if (robots) robots.content = previous;
            subscription?.data.subscription.unsubscribe();
        };
    }, []);

    async function logout() {
        const result = await db.auth.signOut({ scope: 'local' });
        setError(result.error?.message || '');
    }
    return <main className="admin" id="top">
        <header>
            <Link to="/"><img src="/brand/sp-144.png" width="34" height="34" alt=""/>View portfolio <ArrowUpRight size={16}/></Link>
            {user && <button onClick={logout}><LogOut size={16}/> Sign out</button>}
        </header>
        {error && <p role="alert">{error}</p>}
        {!db || !owner ? <p>Set the three Supabase environment variables in .env.example before signing in.</p>
            : user === undefined ? <p>Checking session…</p>
            : !user ? <Login/>
            : user.id !== owner ? <p role="alert">This account cannot edit the portfolio. Sign out and use the owner account.</p>
            : <Dashboard/>}
    </main>;
}

function Dashboard() {
    const content = usePortfolio();
    const [tab, setTab] = useState('projects');
    const [editing, setEditing] = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const rows = content[tab];
    const skill = tab === 'skills';
    const profile = tab === 'profile';
    const project = tab === 'projects';
    const showcase = tab === 'showcase';
    const featured = showcaseProjects(content.projects);
    const resume = tab === 'resume';
    const table = project || showcase || resume ? 'profile' : tab;
    const version = content.profile.projects_version;

    function switchTab(key) {
        if (key === tab && showcase) return;
        if (showcase && editing && !window.confirm('Discard your unpublished showcase changes?')) return;
        setTab(key);
        edit(null);
    }
    function edit(row) {
        setEditing(project && row ? {...row, version} : row);
        setError('');
        setMessage('');
        window.scrollTo({top:0,behavior:'instant'});
    }
    async function run(operation, success) {
        setBusy(true);
        setMessage('');
        setError('');
        try {
            const {data,error} = await operation();
            if (error) throw error;
            content.setContent(current => ({...current, [table]:data}));
            setEditing(null);
            setMessage(success);
        } catch (err) {
            setError(err.message || 'Could not save. Check the connection and try again.');
        } finally { setBusy(false); }
    }
    async function publishProjects(projects) {
        const {data,error} = await db.from('profile')
            .update({projects, projects_version:version + 1})
            .eq('id',1).eq('projects_version',version).select().maybeSingle();
        if (error) throw error;
        if (!data) throw new Error('Projects changed in another tab. Reload before editing again.');
        return {data};
    }
    async function save(prepare) {
        await run(async () => {
            if (project && editing.version !== version) throw new Error('Projects changed. Reopen this project to edit the latest version.');
            const changes = await prepare();
            if (project) {
                const next = editing.id
                    ? rows.map(r => r.id === editing.id ? {...r,...changes} : r)
                    : [{...changes,id:crypto.randomUUID()}, ...rows];
                return publishProjects(next);
            }
            let query;
            if (table === 'profile') query = db.from(table).update(changes).eq('id',1);
            else if (editing.id) query = db.from(tab).update(changes).eq('id',editing.id);
            else query = db.from(tab).insert({ ...changes, position:(rows.at(-1)?.position ?? -1)+1 });
            const {data, error} = await query.select().single();
            if (error) throw error;
            if (table === 'profile') return {data};
            return { data:editing.id ? rows.map(r => r.id === editing.id ? data : r) : [...rows,data] };
        }, 'Saved to the portfolio.');
    }
    function remove(row) {
        if (!window.confirm('Remove “' + (row.title || row.name) + '” from the portfolio? Uploaded files will remain in Storage.')) return;
        run(async () => {
            if (project) return publishProjects(rows.filter(r => r.id !== row.id));
            const {error} = await db.from(tab).delete().eq('id', row.id).select('id').single();
            return {error, data:rows.filter(r => r.id !== row.id)};
        }, 'Removed from the portfolio.');
    }
    function importDefaults() {
        if (project) return run(() => publishProjects(starterProjects), 'Restored the original projects.');
        run(() => db.from(tab).insert(initial[tab]).select().order('position'), 'Imported existing ' + tab + '.');
    }

    return <section className="dashboard">
        <small>Swaraj Prajapati / Portfolio admin</small>
        <h1>Manage <i>content</i></h1>
        <div className="admin-tabs">
            {Object.entries(sections).map(([key, label]) => <button key={key} disabled={busy}
                aria-pressed={tab===key} onClick={() => switchTab(key)}>
                {label} {Array.isArray(content[key]) && <span>{content[key].length}</span>}
            </button>)}
        </div>
        {content.status !== 'ready' ? <p>{content.status === 'loading' ? 'Loading…' :
            'Supabase is unavailable. Reload this page before editing.'}</p>
        : (project || showcase || resume) && (version === undefined || !('resume_url' in content.profile))
            ? <p role="alert">The database needs the update in supabase/projects-resume.sql.</p> : <>
            {message && <p role="status">{message}</p>}
            {(!editing || showcase) && error && <p role="alert">{error}</p>}
            {showcase ? <ShowcasePanel projects={content.projects} version={version} draft={editing} busy={busy}
                change={draft => { setEditing(draft); setError(''); setMessage(''); }}
                publish={ids => run(() => publishProjects(setShowcase(content.projects, ids)), 'Showcase published to the homepage.')}
                goToProjects={() => switchTab('projects')} />
            : resume ? <ResumePanel key={content.resumeUrl} url={content.resumeUrl} busy={busy} save={save}/>
            : editing ? <Editor tab={tab} row={editing} busy={busy} onSave={save}
                cancel={() => edit(null)} report={setError} error={error}/>
            : profile ? Object.entries(photoNames).map(([field,label]) =>
                <div className="admin-row" key={field}>
                    <img src={mediaUrl(rows[field]) || portraits[field]} alt=""/>
                    <strong>{label}</strong>
                    <button onClick={() => edit({field, original:rows[field]})}><Pencil size={16}/> Replace</button>
                </div>)
            : <>
                {!rows.length && <p>No {tab} published. Add one or restore the original list.</p>}
                <div className="admin-actions">
                    <button disabled={busy} className="primary" onClick={() => edit({})}>
                        <Plus size={17}/> Add {itemNames[tab]}
                    </button>
                    {project && <button disabled={busy} onClick={() => switchTab('showcase')}>
                        <Layers size={16}/> Manage 3D showcase
                    </button>}
                    {!rows.length && <button disabled={busy} onClick={importDefaults}>
                        Import {project ? starterProjects.length : initial[tab].length} existing {tab}
                    </button>}
                </div>
                {rows.map(row => <div key={row.id} className="admin-row">
                    {project ? <img loading="lazy" src={mediaUrl(row.image, 'thumb')} alt=""/> :
                        skill ? mediaUrl(row.icon) && <img src={mediaUrl(row.icon)} alt=""/> : <CertificateImage cert={row}/>}
                    <div><strong>{row.title || row.name}</strong>
                        {project && featured.includes(row) && <span className="showcase-badge">Showcase {featured.indexOf(row) + 1}</span>}
                        <p>{project ? categories[row.category] : skill ? row.percent+'%' : [row.issuer, row.date].filter(Boolean).join(' · ')}</p></div>
                    <button disabled={busy} onClick={() => edit(row)}><Pencil size={16}/> Edit</button>
                    <button disabled={busy} aria-label={'Remove '+(row.title || row.name)} onClick={() => remove(row)}>
                        <Trash2 size={16}/>
                    </button>
                </div>)}
            </>}
        </>}
    </section>;
}
async function upload(file, folder) {
    const ext = await validateUpload(file, folder);
    const path = folder + '/' + crypto.randomUUID() + '.' + ext;
    const storage = db.storage.from(bucket);
    const {error} = await storage.upload(path, file, {contentType:file.type, upsert:false});
    if (error) throw error;
    return storage.getPublicUrl(path).data.publicUrl;
}

function useFilePreview(file) {
    const [preview,setPreview] = useState('');
    useEffect(() => {
        if (!file) { setPreview(''); return; }
        const local = URL.createObjectURL(file);
        setPreview(local);
        return () => URL.revokeObjectURL(local);
    }, [file]);
    return preview;
}

function ResumePanel({url,busy,save}) {
    const [file,setFile] = useState(null);
    const preview = useFilePreview(file);
    function remove() {
        if (window.confirm('Remove both résumé links from your portfolio? Anyone with the direct PDF URL can still open it.')) {
            save(() => ({resume_url:null}));
        }
    }
    return <section className="resume-panel">
        <h2>Résumé</h2>
        <p>{url ? 'Published in the navigation and About section.' : 'Your résumé links are hidden.'}</p>
        <div className="admin-actions">
            {url && <a href={url} target="_blank" rel="noreferrer">View current PDF <ArrowUpRight size={16}/></a>}
            {url && <button disabled={busy} onClick={remove}><Trash2 size={16}/> Remove</button>}
            {url !== originalResume && <button disabled={busy} onClick={() => {
                if (window.confirm('Publish the original résumé again?')) save(() => ({resume_url:originalResume}));
            }}>Restore original PDF</button>}
        </div>
        <form onSubmit={event => {
            event.preventDefault();
            save(async () => ({resume_url:await upload(file,'resume')}));
        }}>
            <fieldset disabled={busy}>
                <label>{url ? 'Replace résumé' : 'Upload résumé'}
                    <input type="file" required accept="application/pdf,.pdf" onChange={e => setFile(e.target.files[0] || null)}/>
                </label>
                <p>Public PDF · Up to 10 MB. Previous files remain accessible by direct URL.</p>
                <div className="admin-actions">
                    <button className="primary" disabled={!file} type="submit">{busy ? 'Saving…' : 'Save & publish'}</button>
                    {preview && file?.type === 'application/pdf' && <a href={preview} target="_blank" rel="noreferrer">Preview selected PDF ↗</a>}
                </div>
            </fieldset>
        </form>
    </section>;
}

function ProjectFields({row}) {
    const [category,setCategory] = useState(row.category || 'fullstack');
    return <>
        <label>Category
            <select name="category" value={category} onChange={e => setCategory(e.target.value)}>
                {Object.entries(categories).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
            </select>
        </label>
        {category !== 'hackathon' && <label className="check">
            <input type="checkbox" name="hackathon" defaultChecked={row.hackathon}/> Also show in Hackathons
        </label>}
        <label>Description<textarea name="desc" rows="4" required defaultValue={row.desc}/></label>
        <label>Technologies, separated by commas<input name="tags" placeholder="React, Node.js, Supabase" defaultValue={row.tags?.join(', ')}/></label>
        <label>Card caption (optional)<input name="highlight" maxLength={55} placeholder="Defaults to the first two technologies" defaultValue={row.highlight}/></label>
        <label>3D showcase frame
            <select name="device" defaultValue={row.device || 'auto'}>
                <option value="auto">Automatic by screenshot orientation</option>
                <option value="laptop">Laptop</option>
                <option value="phone">Phone</option>
            </select>
        </label>
        <details className="project-links">
            <summary>Project links (optional)</summary>
            {Object.entries({...projectLinks,ytLink:'YouTube demo'}).map(([key,label]) =>
                <label key={key}>{label}<input name={key} type="url" placeholder="https://" defaultValue={row[key]}/></label>)}
        </details>
    </>;
}

function Editor({tab,row,busy,onSave,cancel,report,error}) {
    const [file,setFile] = useState(null);
    const preview = useFilePreview(file);
    const skill = tab === 'skills';
    const photo = tab === 'profile';
    const cert = tab === 'certificates';
    const project = tab === 'projects';
    const current = photo ? row.original || portraits[row.field] : row.image || row.icon;
    const pdf = file ? file.type === 'application/pdf' : current?.endsWith('.pdf');
    function submit(event) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const text = name => fields.get(name)?.trim() || '';
        const url = text('url');
        const attachment = fields.get('attachment');
        if (url && !mediaUrl(url)) return report('Enter a valid HTTPS link.');
        if (!photo && !text('title')) return report('Please enter a name.');
        if (attachment?.size && attachment.type !== 'application/pdf') return report('Choose a PDF document.');
        const links = {};
        if (project) {
            if (!text('desc')) return report('Enter a description.');
            for (const [key,label] of Object.entries(projectLinks)) {
                links[key] = httpsLink(text(key));
                if (text(key) && !links[key]) return report('Enter a valid HTTPS URL for ' + label + '.');
            }
            links.ytLink = youtubeEmbed(text('ytLink'));
            if (text('ytLink') && !links.ytLink) return report('Enter a valid YouTube video link.');
        }
        onSave(async () => {
            const uploaded = file ? await upload(file,tab) : null;
            if (photo) return { [row.field]:uploaded };
            if (skill) return { name:text('title'), percent:Number(text('percent')), icon:uploaded || url || null };
            const image = uploaded || row.image;
            if (project) return {
                title:text('title'), desc:text('desc'), category:text('category'), device:text('device'), image, ...links,
                tags:text('tags').split(',').map(tag => tag.trim()).filter(Boolean),
                hackathon:fields.has('hackathon'), highlight:text('highlight'),
            };
            const link = pdf ? image : attachment?.size ? await upload(attachment,tab) : url || null;
            return { title:text('title'), date:text('date'), issuer:text('issuer'),
                description:text('description'), image, link };
        });
    }

    return <form className="editor" onSubmit={submit}>
        <h2>{photo ? photoNames[row.field] : (row.id ? 'Edit ' : 'Add ') + itemNames[tab]}</h2>
        <fieldset disabled={busy}>
            {!photo && <label>{project ? 'Project title' : skill ? 'Skill name' : 'Certificate title'}
                <input name="title" required maxLength={100} defaultValue={row.name || row.title}/>
            </label>}
            {project && <ProjectFields row={row}/>}
            {skill && <label>Proficiency (%)<input name="percent" type="number" min="0" max="100" required defaultValue={row.percent ?? 80}/></label>}
            {cert && <>
                <label>Issuer<input name="issuer" defaultValue={row.issuer}/></label>
                <label>Issue date<input name="date" placeholder="December 2026" defaultValue={row.date}/></label>
                <label>Description<textarea name="description" rows="3" defaultValue={row.description}/></label>
            </>}
            <label>{project ? 'Project screenshot' : cert ? 'Certificate image or PDF' : skill ? 'Skill icon (optional)' : 'New photo'}
                <input type="file" accept={cert ? images+',application/pdf' : images}
                    required={photo || ((cert || project) && !row.image)}
                    onChange={e => setFile(e.target.files[0] || null)}/>
            </label>
            <p>Public upload · PNG, JPG, WebP{cert && ' or PDF'} · Up to 10 MB</p>
            {(preview || current) && (pdf ?
                <a href={preview || mediaUrl(current)} target="_blank" rel="noreferrer">Preview PDF ↗</a>
                : <img className="admin-preview" src={preview || mediaUrl(current)} alt="Preview"/>)}
            {cert && !pdf && <label>Optional PDF for the image<input name="attachment" type="file" accept="application/pdf"/></label>}
            {((cert && !pdf) || (skill && !file)) && <label>{skill ? 'Or use an icon URL' : 'Credential link (used if no PDF is uploaded)'}
                <input name="url" placeholder="https://" defaultValue={skill ? row.icon || '' : row.link === row.image ? '' : row.link || ''}/>
            </label>}
            {error && <p role="alert">{error}</p>}
            <div className="admin-actions">
                <button className="primary" type="submit">{busy ? 'Publishing…' : 'Save & publish'}</button>
                <button type="button" onClick={cancel}>Cancel</button>
                {photo && row.original && <button type="button" onClick={() => onSave(() => ({[row.field]:null}))}>Restore original</button>}
            </div>
        </fieldset>
    </form>;
}
