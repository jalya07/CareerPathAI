import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
    const { t } = useTranslation();
    const { user, logout } = useAuth();

    return (
        <div style={{ padding: 40 }}>
            <h1>{t('dashboard.hello', { name: user.fullName })}</h1>
            <p className="muted">{t('dashboard.subtitle')}</p>
            <button className="btn outline" onClick={logout}>{t('common.logout')}</button>
        </div>
    );
}