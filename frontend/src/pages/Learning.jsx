import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api, { getErrorMessage } from '../api/client.js';
import CourseCard, { formatAzn, priceLabel } from '../components/learning/CourseCard.jsx';
import '../styles/learning.css';

const TYPES = ['all', 'Course', 'Certificate', 'Bootcamp'];
const PRICES = ['all', 'free', 'paid'];
const letter = (s) => s.replace(/[^\p{L}\p{N}]/gu, '')[0] ?? '?';

export default function Learning() {
    const { t } = useTranslation();
    const [params, setParams] = useSearchParams();
    const skill = params.get('skill') || '';

    const [plan, setPlan] = useState(null);
    const [planError, setPlanError] = useState('');
    const [planLoading, setPlanLoading] = useState(true);
    const [mode, setMode] = useState('free');        // free | certified

    const [type, setType] = useState('all');
    const [price, setPrice] = useState('all');
    const [courses, setCourses] = useState([]);
    const [coursesLoading, setCoursesLoading] = useState(true);
    const catalogRef = useRef(null);

    // План обучения под целевую профессию
    useEffect(() => {
        api.get('/courses/plan')
            .then(({ data }) => setPlan(data))
            .catch((err) => setPlanError(err.response?.status === 400 ? 'noTarget' : getErrorMessage(err, t)))
            .finally(() => setPlanLoading(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Каталог: перезагружаем при смене фильтров
    useEffect(() => {
        setCoursesLoading(true);
        const query = {};
        if (skill) query.skill = skill;
        if (type !== 'all') query.type = type;
        if (price !== 'all') query.free = price === 'free';
        api.get('/courses', { params: query })
            .then(({ data }) => setCourses(data))
            .catch(() => setCourses([]))
            .finally(() => setCoursesLoading(false));
    }, [skill, type, price]);

    // Пришли из профиля по кнопке «Найти курс» — прокручиваем к каталогу
    useEffect(() => {
        if (skill) catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [skill]);

    // Для каждого пробела выбираем курс в зависимости от режима
    const chosen = plan
        ? plan.items.map((i) => ({
            ...i,
            course: mode === 'free' ? (i.freeOption ?? i.paidOption) : (i.paidOption ?? i.freeOption)
        }))
        : [];
    const summary = plan ? (mode === 'free' ? plan.freePlan : plan.certifiedPlan) : null;
    const freeShare = chosen.length
        ? Math.round((100 * chosen.filter((c) => c.course.isFree).length) / chosen.length)
        : 0;

    return (
        <>
            <div className="page-title">
                <h1>{t('learning.title')}</h1>
                <p>{t('learning.subtitle')}</p>
            </div>

            {/* ---------- План обучения ---------- */}
            {planLoading && <div className="card empty">{t('learning.planLoading')}</div>}

            {planError === 'noTarget' && (
                <div className="card">
                    <p className="small" style={{ margin: '0 0 10px' }}>{t('learning.noTarget')}</p>
                    <Link to="/profile" className="btn sm">{t('dashboard.chooseTarget')}</Link>
                </div>
            )}
            {planError && planError !== 'noTarget' && <div className="alert">{planError}</div>}

            {plan && (
                <div className="row">
                    <div className="card" style={{ flex: 1.4 }}>
                        <div className="card-head">
                            <h3>{t('learning.planTitle', { profession: plan.profession })}</h3>
                            <div className="seg" role="group">
                                <button type="button" className={mode === 'free' ? 'on' : ''} onClick={() => setMode('free')}>
                                    {t('learning.freePath')}
                                </button>
                                <button type="button" className={mode === 'certified' ? 'on' : ''} onClick={() => setMode('certified')}>
                                    {t('learning.certPath')}
                                </button>
                            </div>
                        </div>

                        {chosen.length === 0 && <div className="empty">{t('learning.noGaps')}</div>}
                        {chosen.map((i) => (
                            <div key={i.skillName} className="list-item">
                                <div className="thumb sm">{letter(i.skillName)}</div>
                                <div>
                                    <b>{i.course.title}</b>
                                    <span className="small">
                    {i.skillName} · {i.currentLevel} → {i.requiredLevel} · {i.course.provider}
                  </span>
                                </div>
                                <span className={`tag ${i.course.isFree ? 'free-tag' : ''}`}>{priceLabel(i.course, t)}</span>
                                <a className="btn outline sm" href={i.course.url} target="_blank" rel="noopener noreferrer">
                                    {t('learning.open')}
                                </a>
                            </div>
                        ))}

                        {plan.skillsWithoutCourses.length > 0 && (
                            <div style={{ marginTop: 10 }}>
                                <p className="small" style={{ margin: '0 0 6px' }}>{t('learning.noCourses')}</p>
                                <div className="tags">
                                    {plan.skillsWithoutCourses.map((s) => (
                                        <a key={s} className="tag" target="_blank" rel="noopener noreferrer"
                                           href={`https://www.coursera.org/search?query=${encodeURIComponent(s)}`}>
                                            {s} ↗
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="card total-card" style={{ flex: 1 }}>
                        <div className="card-head">
                            <h3>{t('learning.total')}</h3>
                            <span className="small">{mode === 'free' ? t('learning.freePath') : t('learning.certPath')}</span>
                        </div>
                        <b className="total-sum">{formatAzn(summary.totalAzn)} AZN</b>
                        <span className="small">{t('learning.estimate')}</span>
                        <div className="bar"><i style={{ width: `${freeShare}%` }} /></div>
                        <span className="small">{t('learning.freeShare', { percent: freeShare })}</span>
                        <div className="total-stats">
                            <div><b>{summary.courseCount}</b><span className="small">{t('learning.courses')}</span></div>
                            <div><b>{summary.totalWeeks}</b><span className="small">{t('learning.weeksTotal')}</span></div>
                            <div><b>{plan.matchPercent}%</b><span className="small">{t('learning.currentMatch')}</span></div>
                        </div>
                        <p className="small" style={{ margin: '6px 0 0' }}>
                            {t('learning.compare', {
                                free: formatAzn(plan.freePlan.totalAzn),
                                cert: formatAzn(plan.certifiedPlan.totalAzn)
                            })}
                        </p>
                    </div>
                </div>
            )}

            {/* ---------- Каталог ---------- */}
            <div ref={catalogRef} className="card-head" style={{ marginTop: 8 }}>
                <h3>{t('learning.catalog')}</h3>
                <span className="small">{t('learning.found', { count: courses.length })}</span>
            </div>

            <div className="filters">
                <div className="tabs">
                    {TYPES.map((x) => (
                        <button key={x} type="button" className={`tb ${type === x ? 'on' : ''}`} onClick={() => setType(x)}>
                            {t(`learning.type_${x}`)}
                        </button>
                    ))}
                </div>
                <div className="tabs">
                    {PRICES.map((x) => (
                        <button key={x} type="button" className={`tb ${price === x ? 'on' : ''}`} onClick={() => setPrice(x)}>
                            {t(`learning.price_${x}`)}
                        </button>
                    ))}
                </div>
                {skill && (
                    <button type="button" className="tb on" onClick={() => setParams({})}>
                        {t('learning.skillFilter', { skill })} ✕
                    </button>
                )}
            </div>

            {coursesLoading && <div className="empty">{t('common.loading')}</div>}
            {!coursesLoading && courses.length === 0 && (
                <div className="card empty">
                    {skill ? t('learning.noCoursesForSkill', { skill }) : t('learning.noCoursesFound')}
                    {skill && (
                        <> <a target="_blank" rel="noopener noreferrer"
                              href={`https://www.coursera.org/search?query=${encodeURIComponent(skill)}`}>Coursera ↗</a></>
                    )}
                </div>
            )}
            {!coursesLoading && courses.length > 0 && (
                <div className="course-grid">
                    {courses.map((c) => <CourseCard key={c.id} course={c} />)}
                </div>
            )}
        </>
    );
}