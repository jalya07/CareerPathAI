import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../api/client.js';
import { SkillBar } from './ProfileCards.jsx';

export default function TargetCard({ overview, onSet }) {
    const { t } = useTranslation();
    const [name, setName] = useState('');
    const [options, setOptions] = useState([]);
    const [busy, setBusy] = useState(false);

    // Подсказки: профессии, которые уже есть в базе
    useEffect(() => {
        api.get('/professions').then((res) => setOptions(res.data.map((p) => p.name))).catch(() => {});
    }, []);

    const submit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        setBusy(true);
        await onSet(name.trim());
        setBusy(false);
        setName('');
    };

    const tm = overview.targetMatch;

    return (
        <div className="card">
            <div className="card-head">
                <h3>{t('profile.gapTitle')}</h3>
                <span className="small">{t('profile.gapSubtitle')}</span>
            </div>

            <form className="target-form" onSubmit={submit}>
                <input className="input" list="profession-options" maxLength={100} value={name}
                       onChange={(e) => setName(e.target.value)} placeholder={t('profile.targetPlaceholder')} />
                <datalist id="profession-options">
                    {options.map((o) => <option key={o} value={o} />)}
                </datalist>
                <button className="btn" disabled={busy || !name.trim()}>
                    {busy ? t('common.loading') : t('profile.setTarget')}
                </button>
            </form>
            {busy && <p className="small">{t('profile.targetAiHint')}</p>}

            {!tm && <div className="empty">{t('profile.noTargetYet')}</div>}
            {tm && (
                <>
                    <div className="target-summary">
                        <b>{tm.name}</b>
                        <span className="tag">{t('dashboard.targetMatch', { percent: tm.matchPercent })}</span>
                    </div>
                    {tm.gaps.length === 0 && <div className="empty">{t('profile.noGaps')}</div>}
                    {tm.gaps.length > 0 && (
                        <>
                            <div className="small">{t('profile.biggestGaps')}</div>
                            {tm.gaps.map((g) => (
                                <div key={g.skillName} className="gap-row">
                                    <SkillBar name={g.skillName} value={g.currentLevel} required={g.requiredLevel} />
                                    <Link to={`/learning?skill=${encodeURIComponent(g.skillName)}`} className="tag">
                                        {t('profile.findCourse')}
                                    </Link>
                                </div>
                            ))}
                            <p className="small">{t('profile.gapLegend')}</p>
                        </>
                    )}
                </>
            )}
        </div>
    );
}