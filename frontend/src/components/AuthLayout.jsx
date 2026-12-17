import { useTranslation } from 'react-i18next';
import TopControls from './TopControls.jsx';
import '../styles/auth.css';

export default function AuthLayout({ title, subtitle, children }) {
    const { t } = useTranslation();

    return (
        <div className="auth">
            <svg className="auth-wave" aria-hidden="true" viewBox="0 0 720 300">
                <defs>
                    <linearGradient id="authWave" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" style={{ stopColor: 'var(--primary)', stopOpacity: 0.05 }} />
                        <stop offset=".5" style={{ stopColor: 'var(--primary)', stopOpacity: 0.75 }} />
                        <stop offset="1" style={{ stopColor: 'var(--soft)', stopOpacity: 0.2 }} />
                    </linearGradient>
                </defs>
                <path d="M0 250C130 70 230 290 370 150S590 50 720 100V0H250C170 70 70 140 0 250Z" fill="url(#authWave)" />
                <path d="M70 280C200 140 310 260 440 170S620 120 720 170V300Z" style={{ fill: 'var(--soft)' }} opacity=".55" />
                <path d="M0 230C140 110 270 240 400 120S600 70 720 80" fill="none"
                      style={{ stroke: 'var(--primary)' }} strokeOpacity=".6" strokeWidth="2" />
            </svg>

            <header className="auth-bar">
                <div className="logo">
                    <span className="logo-mark"><img src="/logo.png" alt="" /></span>
                    <span className="logo-text">CareerPath AI</span>
                </div>
                <TopControls />
            </header>

            <section className="auth-left">
                <h2>{title}</h2>
                <p>{subtitle}</p>
                <div className="feature"><span />{t('auth.feature1')}</div>
                <div className="feature"><span />{t('auth.feature2')}</div>
                <div className="feature"><span />{t('auth.feature3')}</div>
            </section>

            <main className="auth-right">
                <div className="auth-card">{children}</div>
            </main>
        </div>
    );
}