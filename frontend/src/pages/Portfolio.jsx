import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import api, { getErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/portfolio.css';

// Проекты и отметки храним в браузере, отдельно для каждого пользователя
const storageKey = (user) => `careerpath.portfolio.${user?.id ?? user?.email ?? 'guest'}`;
const load = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* хранилище недоступно */ } };

function ProjectCard({ project: p, done, open, onToggleOpen, onToggleTask }) {
    const { t } = useTranslation();
    const total = p.tasks.length;
    const percent = total ? Math.round((100 * done.length) / total) : 0;

    return (
        <div className={`card pf-card ${open ? 'open' : ''}`}>
            <div className={`pf-pic level-${p.level}`}>
                <span className="tag">{t(`portfolio.level_${p.level}`, p.level)}</span>
                <b>{p.title}</b>
                <span className="small">{t('portfolio.weeks', { count: p.estimatedWeeks })}</span>
            </div>

            <p className="pf-desc">{p.description}</p>
            <div className="tags">{p.skills.map((s) => <span key={s} className="tag soft">{s}</span>)}</div>

            <div className="pf-progress">
                <div className="bar"><i style={{ width: `${percent}%` }} /></div>
                <span className="small">{t('portfolio.progress', { done: done.length, total })}</span>
            </div>

            <button type="button" className="btn outline sm" onClick={onToggleOpen}>
                {open ? t('portfolio.hideTasks') : t('portfolio.showTasks')}
            </button>

            {open && (
                <div>
                    <h4 className="sub-title">{t('portfolio.tasks')}</h4>
                    <ul className="task-list">
                        {p.tasks.map((task) => (
                            <li key={task.step}>
                                <label>
                                    <input type="checkbox" checked={done.includes(task.step)} onChange={() => onToggleTask(task.step)} />
                                    <span>
                    <b>{task.step}. {task.title}</b>
                    <span className="small">{task.description}</span>
                  </span>
                                </label>
                            </li>
                        ))}
                    </ul>

                    <h4 className="sub-title">{t('portfolio.deliverables')}</h4>
                    <ul className="check-list">{p.deliverables.map((d) => <li key={d}>{d}</li>)}</ul>

                    <div className="why">
                        <b>{t('portfolio.why')}</b>
                        <p className="small">{p.whyItMatters}</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function Portfolio() {
    const { t, i18n } = useTranslation();
    const { user } = useAuth();
    const key = storageKey(user);

    const [saved, setSaved] = useState(() => load(key));  // { profession, lang, projects, done }
    const [profession, setProfession] = useState('');
    const [open, setOpen] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const update = (next) => { setSaved(next); save(key, next); };

    const generate = async (e) => {
        e?.preventDefault();
        setError('');
        setBusy(true);
        try {
            const { data } = await api.post('/portfolio/projects', {
                profession: profession.trim() || saved?.profession || null,
                count: 3,
                lang: i18n.language
            });
            update({ profession: data.profession, lang: i18n.language, projects: data.projects, done: {} });
            setOpen(null);
        } catch (err) {
            setError(getErrorMessage(err, t, { 400: t('portfolio.noProfession') }));
        } finally {
            setBusy(false);
        }
    };

    const toggleTask = (projectIndex, step) => {
        const list = saved.done[projectIndex] ?? [];
        const nextList = list.includes(step) ? list.filter((s) => s !== step) : [...list, step];
        update({ ...saved, done: { ...saved.done, [projectIndex]: nextList } });
    };

    const projects = saved?.projects ?? [];
    const completed = projects.filter((p, i) => p.tasks.length > 0 && (saved.done[i]?.length ?? 0) === p.tasks.length).length;

    return (
        <>
            <div className="page-title">
                <h1>{t('portfolio.title')}</h1>
                <p>{t('portfolio.subtitle')}</p>
            </div>

            {error && <div className="alert" role="alert">{error}</div>}

            <form className="card pf-setup" onSubmit={generate}>
                <div className="field">
                    <label htmlFor="pf-profession">{t('interview.profession')}</label>
                    <input id="pf-profession" className="input" maxLength={150} value={profession}
                           onChange={(e) => setProfession(e.target.value)}
                           placeholder={saved?.profession ?? t('interview.professionPlaceholder')} />
                </div>
                <button className="btn" disabled={busy}>
                    {busy ? t('portfolio.generating') : projects.length ? t('portfolio.regenerate') : t('portfolio.generate')}
                </button>
            </form>
            {busy && <p className="small" style={{ margin: 0 }}>{t('portfolio.generatingHint')}</p>}

            {projects.length > 0 && (
                <div className="pf-summary">
                    <span className="tag">{saved.profession}</span>
                    <span className="small">{t('portfolio.summary', { done: completed, total: projects.length })}</span>
                    {saved.lang !== i18n.language && (
                        <span className="small">· {t('portfolio.otherLanguage')}</span>
                    )}
                </div>
            )}

            {projects.length === 0 && !busy && (
                <div className="card empty">{t('portfolio.empty')}</div>
            )}

            {projects.length > 0 && (
                <div className="pf-grid">
                    {projects.map((p, i) => (
                        <ProjectCard key={p.title} project={p} done={saved.done[i] ?? []} open={open === i}
                                     onToggleOpen={() => setOpen(open === i ? null : i)}
                                     onToggleTask={(step) => toggleTask(i, step)} />
                    ))}
                </div>
            )}
        </>
    );
}