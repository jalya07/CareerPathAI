import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const STEPS = ['read', 'skills', 'match', 'gaps'];
const STAGE_INDEX = { upload: 0, analyze: 1, match: 2 };
const STAGE_TARGET = [25, 70, 95]; // до скольких % доходит полоска на каждом этапе

export default function CvAnalyzing({ stage, fileName }) {
    const { t } = useTranslation();
    const current = STAGE_INDEX[stage];
    const [percent, setPercent] = useState(3);

    // Полоска плавно растёт до цели текущего этапа и ждёт реального ответа
    useEffect(() => {
        const id = setInterval(() => setPercent((p) => (p < STAGE_TARGET[current] ? p + 1 : p)), 150);
        return () => clearInterval(id);
    }, [current]);

    const status = (i) => {
        if (i < current) return 'done';
        if (i === current || (current === 2 && i === 3)) return 'progress';
        return 'waiting';
    };

    return (
        <>
            <div className="card">
                <div className="list-item" style={{ borderTop: 0, padding: 0 }}>
                    <div className="thumb sm">PDF</div>
                    <div><b>{fileName}</b><span className="small">{t('profile.uploaded')}</span></div>
                </div>
            </div>

            <div className="row">
                <div className="card" style={{ flex: 1.4 }}>
                    <div className="card-head"><h3>{t('profile.analyzingTitle')}</h3><b>{percent}%</b></div>
                    <div className="bar"><i style={{ width: `${percent}%` }} /></div>
                    {STEPS.map((step, i) => {
                        const st = status(i);
                        return (
                            <div key={step} className="list-item">
                                <div className={`thumb sm step-${st}`}>{st === 'done' ? '✓' : i + 1}</div>
                                <div><b>{t(`profile.step_${step}`)}</b><span className="small">{t(`profile.status_${st}`)}</span></div>
                                {st === 'progress' && <span className="spinner" />}
                            </div>
                        );
                    })}
                </div>

                <div className="card center-card" style={{ flex: 1 }}>
                    <div className="spinner big" />
                    <b>{t('profile.keepOpen')}</b>
                    <span className="small">{t('profile.keepOpenText')}</span>
                </div>
            </div>
        </>
    );
}