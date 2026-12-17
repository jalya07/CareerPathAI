import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext.jsx';

const LANGS = ['ru', 'az', 'en'];

export default function TopControls() {
    const { t, i18n } = useTranslation();
    const { theme, setTheme } = useTheme();

    return (
        <div className="controls">
            <div className="pill" role="group" aria-label="Language">
                {LANGS.map((lng) => (
                    <button key={lng} type="button" className={i18n.language === lng ? 'on' : ''}
                            onClick={() => i18n.changeLanguage(lng)}>
                        {lng.toUpperCase()}
                    </button>
                ))}
            </div>
            <div className="pill" role="group" aria-label="Theme">
                <button type="button" className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')}
                        title={t('common.light')} aria-label={t('common.light')}>
                    ☀
                </button>
                <button type="button" className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')}
                        title={t('common.dark')} aria-label={t('common.dark')}>
                    ☾
                </button>
            </div>
        </div>
    );
}