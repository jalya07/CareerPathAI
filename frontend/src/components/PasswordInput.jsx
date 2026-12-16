import { useState } from 'react';
import { useTranslation } from 'react-i18next';

function EyeIcon({ off }) {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {off && <line x1="3" y1="3" x2="21" y2="21" />}
        </svg>
    );
}

/** Поле пароля с кнопкой «показать / скрыть» */
export default function PasswordInput(props) {
    const { t } = useTranslation();
    const [visible, setVisible] = useState(false);

    return (
        <div className="password-wrap">
            <input {...props} type={visible ? 'text' : 'password'} className="input" />
            <button type="button" className="eye" onClick={() => setVisible((v) => !v)}
                    aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}>
                <EyeIcon off={visible} />
            </button>
        </div>
    );
}