import { useTranslation } from 'react-i18next';

export default function CvResult({ analysis, fileName, onUploadNew, onReanalyze }) {
    const { t } = useTranslation();

    return (
        <div className="card">
            <div className="card-head">
                <h3>{t('profile.cvResultTitle')}</h3>
                <span className="small">{fileName}</span>
            </div>

            <div className="cv-score">
                <div className="ring lg" style={{ '--p': analysis.cvScore }}><span>{analysis.cvScore}</span></div>
                <div>
                    <b>{t('profile.cvScore')}</b>
                    <p className="small" style={{ margin: '4px 0 0', lineHeight: 1.5 }}>{analysis.summary}</p>
                </div>
            </div>

            <div className="row">
                <div style={{ flex: 1 }}>
                    <h4 className="sub-title">{t('profile.strengths')}</h4>
                    <ul className="check-list">{analysis.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
                </div>
                <div style={{ flex: 1 }}>
                    <h4 className="sub-title">{t('profile.improvements')}</h4>
                    <ul className="check-list warn">{analysis.improvements.map((s) => <li key={s}>{s}</li>)}</ul>
                </div>
            </div>

            <h4 className="sub-title">{t('profile.skillsFound', { count: analysis.skills.length })}</h4>
            <div className="tags">{analysis.skills.map((s) => <span key={s.name} className="tag">{s.name}</span>)}</div>

            <div className="actions">
                <button type="button" className="btn sm" onClick={onUploadNew}>{t('profile.uploadNew')}</button>
                <button type="button" className="btn outline sm" onClick={onReanalyze}>{t('profile.reanalyze')}</button>
            </div>
        </div>
    );
}