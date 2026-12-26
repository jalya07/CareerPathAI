import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api, { getErrorMessage } from '../api/client.js';
import '../styles/experience.css';

const TYPES = ['all', 'Internship', 'Project', 'Volunteering'];
const letter = (s) => s.replace(/[^\p{L}\p{N}]/gu, '')[0] ?? '?';

// Порядок в списке: сначала открытые наборы, потом скоро открывающиеся
const STATUS_ORDER = { Open: 0, OpeningSoon: 1, AlwaysOpen: 2, Closed: 3, Unknown: 4 };

/** Сколько полных дней от сегодня до даты (дата приходит из API в UTC) */
function daysUntil(iso) {
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((Date.parse(iso) - today) / 86400000);
}

/** Цветной значок статуса набора */
function AvailabilityBadge({ o }) {
    const { t, i18n } = useTranslation();

    switch (o.availability) {
        case 'AlwaysOpen':
            return <span className="tag status green">{t('experience.status_AlwaysOpen')}</span>;
        case 'Open': {
            const days = o.closesAt ? daysUntil(o.closesAt) : null;
            if (days === null) return <span className="tag status green">{t('experience.status_OpenNoDate')}</span>;
            if (days <= 0) return <span className="tag status red">{t('experience.status_OpenToday')}</span>;
            return (
                <span className={`tag status ${days <= 7 ? 'red' : 'green'}`}>
                    {t('experience.status_Open', { count: days })}
                </span>
            );
        }
        case 'OpeningSoon':
            return <span className="tag status amber">{t('experience.status_OpeningSoon', { count: daysUntil(o.opensAt) })}</span>;
        case 'Closed': {
            const month = new Date(o.opensAt).toLocaleDateString(i18n.language, { month: 'long', year: 'numeric', timeZone: 'UTC' });
            return <span className="tag status grey">{t('experience.status_Closed', { month })}</span>;
        }
        default:
            return <span className="tag status grey">{t('experience.status_Unknown')}</span>;
    }
}

/** «Проверено 3 дня назад» */
function CheckedAgo({ date }) {
    const { t } = useTranslation();
    if (!date) return null;
    const days = -daysUntil(date);
    return <span className="small checked">✓ {days <= 0 ? t('experience.checkedToday') : t('experience.checkedAgo', { count: days })}</span>;
}

function OpportunityCard({ item }) {
    const { t } = useTranslation();
    const { opportunity: o, matchPercent, matchingSkills, missingSkills } = item;
    const canApply = ['Open', 'AlwaysOpen'].includes(o.availability);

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

            <AvailabilityBadge o={o} />

            <div className="tags">
                <span className="tag soft">{o.isRemote ? t('dashboard.remote') : o.location}</span>
                <span className="tag soft">{o.isPaid ? t('experience.paid') : t('experience.unpaid')}</span>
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

            <div className="opp-foot">
                <a className="btn sm" href={o.url} target="_blank" rel="noopener noreferrer">
                    {canApply ? t('experience.apply') : t('experience.officialPage')} ↗
                </a>
                <CheckedAgo date={o.lastCheckedAt} />
            </div>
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

    const visible = (remoteOnly ? items.filter((i) => i.opportunity.isRemote) : items)
        // Сначала по статусу набора, внутри статуса — по совпадению навыков
        .slice().sort((a, b) =>
            (STATUS_ORDER[a.opportunity.availability] ?? 9) - (STATUS_ORDER[b.opportunity.availability] ?? 9)
            || b.matchPercent - a.matchPercent);

    // Первым советуем стажировку или работу с открытым (или скоро открывающимся) набором
    const isCareer = (i) => ['Internship', 'Job'].includes(i.opportunity.type) && i.matchPercent > 0;
    const careerFirst =
        visible.find((i) => isCareer(i) && ['Open', 'OpeningSoon'].includes(i.opportunity.availability))
        ?? visible.find(isCareer);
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
                        <div style={{ margin: '4px 0' }}><AvailabilityBadge o={best.opportunity} /></div>
                        <span className="small">
              {best.missingSkills.length === 0
                  ? t('experience.bestReady')
                  : t('experience.bestMissing', { skills: best.missingSkills.join(', ') })}
            </span>
                    </div>
                    <a className="btn sm" href={best.opportunity.url} target="_blank" rel="noopener noreferrer">
                        {['Open', 'AlwaysOpen'].includes(best.opportunity.availability)
                            ? t('experience.apply')
                            : t('experience.officialPage')} ↗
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