import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../Icon.jsx';

export default function CvUpload({ onFile, onCancel }) {
    const { t } = useTranslation();
    const inputRef = useRef(null);
    const [drag, setDrag] = useState(false);

    const openPicker = () => inputRef.current?.click();

    return (
        <div className="row">
            <div className={`card dropzone ${drag ? 'drag' : ''}`} style={{ flex: 1.6 }}
                 role="button" tabIndex={0} onClick={openPicker}
                 onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && openPicker()}
                 onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                 onDragLeave={() => setDrag(false)}
                 onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files[0]); }}>
                <div className="tile-big"><Icon name="upload" size={28} /></div>
                <b style={{ fontSize: 18 }}>{t('profile.dropTitle')}</b>
                <span className="small">{t('profile.dropHint')}</span>
                <span className="btn sm">{t('profile.chooseFile')}</span>
            </div>

            {/* input вынесен из зоны, чтобы клик не срабатывал дважды */}
            <input ref={inputRef} type="file" accept="application/pdf,.pdf" hidden
                   onChange={(e) => { onFile(e.target.files[0]); e.target.value = ''; }} />

            <div className="card" style={{ flex: 1 }}>
                <div className="card-head"><h3>{t('profile.tipsTitle')}</h3></div>
                {[1, 2, 3].map((n) => (
                    <div key={n} className="list-item">
                        <div className="thumb sm">{n}</div>
                        <div><b>{t(`profile.tip${n}`)}</b><span className="small">{t(`profile.tip${n}Text`)}</span></div>
                    </div>
                ))}
                <p className="small" style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 10 }}>
                    <Icon name="lock" size={14} /> {t('profile.privacy')}
                </p>
                {onCancel && <button type="button" className="btn outline sm" onClick={onCancel}>{t('common.cancel')}</button>}
            </div>
        </div>
    );
}