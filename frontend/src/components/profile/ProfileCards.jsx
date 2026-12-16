import { useState } from 'react';
import { useTranslation } from 'react-i18next';

/** Полоска навыка. required — отметка «сколько нужно» для профессии */
export function SkillBar({ name, value, required }) {
    return (
        <div className="skill">
            <span title={name}>{name}</span>
            <div className="bar">
                <i style={{ width: `${value}%` }} />
                {required != null && <em style={{ left: `${required}%` }} />}
            </div>
            <b>{required != null ? `${value}/${required}` : `${value}%`}</b>
        </div>
    );
}

export function SkillsCard({ overview }) {
    const { t } = useTranslation();
    const [showAll, setShowAll] = useState(false);
    const skills = showAll ? overview.skills : overview.skills.slice(0, 8);

    return (
        <div className="card" style={{ flex: 1.2 }}>
            <div className="card-head"><h3>{t('profile.yourProfile')}</h3></div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div className="ring lg" style={{ '--p': overview.completionPercent }}><span>{overview.completionPercent}%</span></div>
                <div>
                    <b style={{ fontSize: 22 }}>{overview.completionPercent}%</b><br />
                    <span className="small">{t('profile.completion')}</span>
                </div>
            </div>

            <div className="card-head" style={{ marginTop: 16 }}>
                <h3>{t('profile.yourSkills')}</h3><span className="small">{overview.skills.length}</span>
            </div>
            {overview.skills.length === 0 && <div className="empty">{t('profile.noSkills')}</div>}
            {skills.map((s) => <SkillBar key={s.name} name={s.name} value={s.level} />)}
            {overview.skills.length > 8 && (
                <button type="button" className="link-btn" onClick={() => setShowAll((v) => !v)}>
                    {showAll ? t('profile.showLess') : t('profile.showAll')}
                </button>
            )}
        </div>
    );
}

export function MatchesCard({ matches, target, onSet }) {
    const { t } = useTranslation();
    const [busy, setBusy] = useState(null);

    const choose = async (name) => {
        setBusy(name);
        await onSet(name);
        setBusy(null);
    };

    return (
        <div className="card" style={{ flex: 1 }}>
            <div className="card-head"><h3>{t('profile.topMatches')}</h3></div>
            {matches.length === 0 && <div className="empty">{t('profile.noMatches')}</div>}
            {matches.map((m) => {
                const isTarget = m.name.toLowerCase() === target?.toLowerCase();
                return (
                    <div key={m.name} className="list-item">
                        <div className="thumb sm">{m.name[0]}</div>
                        <div><b>{m.name}</b><span className="small">{m.keySkills.slice(0, 3).join(', ')}</span></div>
                        <span className="tag">{m.matchPercent}%</span>
                        {isTarget
                            ? <span className="tag target-tag">{t('profile.isTarget')}</span>
                            : (
                                <button type="button" className="btn outline sm" disabled={busy !== null} onClick={() => choose(m.name)}>
                                    {busy === m.name ? '…' : t('profile.makeTarget')}
                                </button>
                            )}
                    </div>
                );
            })}
        </div>
    );
}