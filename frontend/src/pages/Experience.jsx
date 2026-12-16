import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api, { getErrorMessage } from '../api/client.js';
import '../styles/experience.css';

const TYPES = ['all', 'Internship', 'Project', 'Volunteering'];
const letter = (s) => s.replace(/[^\p{L}\p{N}]/gu, '')[0] ?? '?';

function OpportunityCard({ item }) {
    const { t } = useTranslation();
    const { opportunity: o, matchPercent, matchingSkills, missingSkills } = item;

    return (
        <div className="card opp-card">
            <div className="opp-pic">
                <span>{letter(o.organization)}</span>
                <em className="tag">{t(`experience.type_${o.type}`)}</em>
            </div>

            <div className="opp-head">
                <b>{o.title}</b>
                <span className="tag">{t('dashboard.matchTag', { percent: matchPercent })}</span>
            </div>
            <span className="small">{o.organization}</span>

            <div className="tags">
                <span className="tag soft">{o.isRemote ? t('dashboard.remote') : o.location}</span>
                <span className="tag soft">{o.isPaid ? t('experience.paid') : t('experience.unpaid')}</span>
                {o.deadline && (
                    <span className="tag soft">{t('experience.deadline', { date: new Date(o.deadline).toLocaleDateString() })}</span>
                )}
            </div>

            <p className="opp-desc" title={o.description}>{o.description}</p>

            <div className="bar"><i style={{ width: `${matchPercent}%` }} /></div>
            <div className="tags">
                {matchingSkills.map((s) => <span key={s} className="tag ok-tag">✓ {s}</span>)}
                {missingSkills.map((s) => (
                    <Link key={s} to={`/learning?skill=${encodeURIComponent(s)}`} className="tag soft" title={t('experience.learnSkill')}>
                        + {s}
                    </Link>
                ))}
            </div>

            <a className="btn sm opp-apply" href={o.url} target="_blank" rel="noopener noreferrer">
                {t('experience.apply')} ↗
            </a>
        </div>
    );
}

export default function Experience() {
    const { t } = useTranslation();
    const [type, setType] = useState('all');
    const [remoteOnly, setRemoteOnly] = useState(false);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        setLoading(true);
        setError('');
        const params = { limit: 50 };
        if (type !== 'all') params.type = type;
        api.get('/opportunities/recommended', { params })
            .then(({ data }) => setItems(data))
            .catch((err) => setError(getErrorMessage(err, t)))
            .finally(() => setLoading(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type]);

    const visible = remoteOnly ? items.filter((i) => i.opportunity.isRemote) : items;
    // Первым советуем стажировку или работу, а не волонтёрство
    const careerFirst = visible.find((i) =>
        ['Internship', 'Job'].includes(i.opportunity.type) && i.matchPercent > 0);
    const best = careerFirst ?? (visible[0]?.matchPercent > 0 ? visible[0] : null);

    return (
        <>
            <div className="page-title">
                <h1>{t('experience.title')}</h1>
                <p>{t('experience.subtitle')}</p>
            </div>

            {error && <div className="alert" role="alert">{error}</div>}

            {/* Куда подаваться в первую очередь */}
            {!loading && best && (
                <div className="card best-card">
                    <div className="ring" style={{ '--p': best.matchPercent }}><span>{best.matchPercent}%</span></div>
                    <div>
                        <span className="small">{t('experience.bestTitle')}</span>
                        <b style={{ display: 'block', fontSize: 16, margin: '2px 0 4px' }}>
                            {best.opportunity.title} · {best.opportunity.organization}
                        </b>
                        <span className="small">
              {best.missingSkills.length === 0
                  ? t('experience.bestReady')
                  : t('experience.bestMissing', { skills: best.missingSkills.join(', ') })}
            </span>
                    </div>
                    <a className="btn sm" href={best.opportunity.url} target="_blank" rel="noopener noreferrer">
                        {t('experience.apply')} ↗
                    </a>
                </div>
            )}

            <div className="filters">
                <div className="tabs">
                    {TYPES.map((x) => (
                        <button key={x} type="button" className={`tb ${type === x ? 'on' : ''}`} onClick={() => setType(x)}>
                            {t(`experience.tab_${x}`)}
                        </button>
                    ))}
                </div>
                <label className="check">
                    <input type="checkbox" checked={remoteOnly} onChange={(e) => setRemoteOnly(e.target.checked)} />
                    {t('experience.remoteOnly')}
                </label>
            </div>

            {loading && <div className="empty">{t('common.loading')}</div>}
            {!loading && visible.length === 0 && <div className="card empty">{t('experience.empty')}</div>}
            {!loading && visible.length > 0 && (
                <div className="opp-grid">
                    {visible.map((item) => <OpportunityCard key={item.opportunity.id} item={item} />)}
                </div>
            )}

            <p className="small">{t('experience.note')}</p>
        </>
    );
}