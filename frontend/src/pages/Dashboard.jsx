import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from '../components/Icon.jsx';

function greetingKey() {
    const hour = new Date().getHours();
    if (hour < 12) return 'dashboard.greetingMorning';
    if (hour < 18) return 'dashboard.greetingAfternoon';
    return 'dashboard.greetingEvening';
}

export default function Dashboard() {
    const { t } = useTranslation();
    const { user } = useAuth();
    const [data, setData] = useState(null);

    useEffect(() => {
        // Загружаем всё параллельно; если один запрос упал — остальное всё равно показываем
        Promise.allSettled([
            api.get('/profile/overview'),
            api.get('/opportunities/recommended'),
            api.get('/interview/progress')
        ]).then(([overview, opportunities, interview]) => setData({
            overview: overview.status === 'fulfilled' ? overview.value.data : null,
            opportunities: opportunities.status === 'fulfilled' ? opportunities.value.data : [],
            interview: interview.status === 'fulfilled' ? interview.value.data : null
        }));
    }, []);

    if (!data) return <div className="empty">{t('common.loading')}</div>;

    const { overview, opportunities, interview } = data;
    const firstName = user?.fullName?.split(' ')[0] ?? '';
    const completion = overview?.completionPercent ?? 0;
    const target = overview?.targetMatch ?? null;
    const skillsCount = overview?.skills?.length ?? 0;
    const answers = interview?.totalAttempts ?? 0;
    const goodMatches = opportunities.filter((o) => o.matchPercent >= 50).length;

    // Karyera hazırlığı = среднее из того, что уже известно
    const parts = [completion, target?.matchPercent, answers > 0 ? interview.readinessPercent : null]
        .filter((v) => v != null);
    const readiness = Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);

    const readinessHint = !overview?.targetProfession
        ? t('dashboard.readinessHintTarget')
        : completion < 100
            ? t('dashboard.readinessHintProfile')
            : (target?.matchPercent ?? 0) < 60
                ? t('dashboard.readinessHintGaps')
                : t('dashboard.readinessHintGood');

    // Следующие шаги зависят от реального состояния пользователя
    const steps = [];
    if (!overview?.targetProfession)
        steps.push({ title: t('dashboard.stepTarget'), text: t('dashboard.stepTargetText'), to: '/profile' });
    if (skillsCount < 5)
        steps.push({ title: t('dashboard.stepCv'), text: t('dashboard.stepCvText'), to: '/profile' });
    const gap = target?.gaps?.[0];
    if (gap)
        steps.push({
            title: t('dashboard.stepLearn', { skill: gap.skillName }),
            text: t('dashboard.stepLearnText', { current: gap.currentLevel, required: gap.requiredLevel }),
            to: '/learning'
        });
    if (answers === 0)
        steps.push({ title: t('dashboard.stepInterview'), text: t('dashboard.stepInterviewText'), to: '/interview' });
    if (goodMatches > 0)
        steps.push({ title: t('dashboard.stepApply'), text: t('dashboard.stepApplyText', { count: goodMatches }), to: '/experience' });
    steps.push({ title: t('dashboard.stepPortfolio'), text: t('dashboard.stepPortfolioText'), to: '/portfolio' });

    return (
        <>
            <div className="page-title">
                <h1>{t(greetingKey(), { name: firstName })}</h1>
                <p>{t('dashboard.subtitle')}</p>
            </div>

            {/* Hazırlıq + hədəf peşə */}
            <div className="row">
                <div className="card" style={{ flex: 1.7, display: 'flex', gap: 14, alignItems: 'center' }}>
                    <div className="ring" style={{ '--p': readiness }}><span>{readiness}</span></div>
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <b style={{ fontSize: 13 }}>{t('dashboard.readinessTitle')}</b>
                            <b style={{ fontSize: 18 }}>{readiness} / 100</b>
                        </div>
                        <div className="bar"><i style={{ width: `${readiness}%` }} /></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                            <span className="small">{readinessHint}</span>
                            <Link to="/profile" className="btn sm">{t('dashboard.details')}</Link>
                        </div>
                    </div>
                </div>

                <div className="card" style={{ flex: 1 }}>
                    <div className="card-head"><h3>{t('dashboard.targetTitle')}</h3></div>
                    {target ? (
                        <>
                            <b style={{ fontSize: 15 }}>{target.name}</b>
                            <div className="bar"><i style={{ width: `${target.matchPercent}%` }} /></div>
                            <div className="small" style={{ marginBottom: 6 }}>
                                {t('dashboard.targetMatch', { percent: target.matchPercent })}
                                {target.gaps?.length > 0 && ` · ${t('dashboard.gapsCount', { count: target.gaps.length })}`}
                            </div>
                            <Link to="/profile" className="small">{t('dashboard.details')} →</Link>
                        </>
                    ) : (
                        <>
                            <p className="small" style={{ margin: '0 0 10px' }}>{t('dashboard.noTarget')}</p>
                            <Link to="/profile" className="btn sm">{t('dashboard.chooseTarget')}</Link>
                        </>
                    )}
                </div>
            </div>

            {/* Növbəti addımlar + tövsiyələr */}
            <div className="row">
                <div className="card" style={{ flex: 1 }}>
                    <div className="card-head"><h3>{t('dashboard.nextSteps')}</h3></div>
                    {steps.slice(0, 3).map((step) => (
                        <Link key={step.title} to={step.to} className="list-item">
                            <span className="dot" />
                            <div><b>{step.title}</b><span className="small">{step.text}</span></div>
                            <span className="arrow">→</span>
                        </Link>
                    ))}
                </div>

                <div className="card" style={{ flex: 1 }}>
                    <div className="card-head">
                        <h3>{t('dashboard.recommended')}</h3>
                        <Link to="/experience">{t('common.seeAll')} →</Link>
                    </div>
                    {opportunities.length === 0 && <div className="empty">{t('dashboard.noRecommendations')}</div>}
                    {opportunities.slice(0, 2).map(({ opportunity: o, matchPercent }) => (
                        <div key={o.id} className="list-item">
                            <div className="thumb">{o.organization[0]}</div>
                            <div>
                                <span className="tag">{t('dashboard.matchTag', { percent: matchPercent })}</span>
                                <b style={{ marginTop: 4 }}>{o.title}</b>
                                <span className="small">{o.organization} · {o.isRemote ? t('dashboard.remote') : o.location}</span>
                            </div>
                            <a href={o.url} target="_blank" rel="noopener noreferrer" className="btn sm">{t('dashboard.apply')}</a>
                        </div>
                    ))}
                </div>
            </div>

            {/* İrəliləyiş + banner */}
            <div className="row">
                <div className="card" style={{ flex: 1.5 }}>
                    <div className="card-head"><h3>{t('dashboard.progress')}</h3></div>
                    <div style={{ display: 'flex' }}>
                        <div className="stat"><div className="tile"><Icon name="star" /></div><b>{skillsCount}</b><span className="small">{t('dashboard.statSkills')}</span></div>
                        <div className="stat"><div className="tile"><Icon name="interview" /></div><b>{answers}</b><span className="small">{t('dashboard.statAnswers')}</span></div>
                        <div className="stat"><div className="tile"><Icon name="target" /></div><b>{interview?.averageScore ?? 0}</b><span className="small">{t('dashboard.statScore')}</span></div>
                        <div className="stat"><div className="tile"><Icon name="experience" /></div><b>{goodMatches}</b><span className="small">{t('dashboard.statMatches')}</span></div>
                    </div>
                </div>

                <div className="banner">
                    <div>
                        <b>{t('dashboard.bannerTitle')}</b><br />
                        <Link to="/interview" className="btn">{t('dashboard.bannerButton')}</Link>
                    </div>
                    <Icon name="interview" size={56} />
                </div>
            </div>
        </>
    );
}