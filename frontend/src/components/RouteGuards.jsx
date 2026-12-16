import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext.jsx';

/** Только для вошедших пользователей */
export function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    const { t } = useTranslation();
    if (loading) return <div className="page-loading">{t('common.loading')}</div>;
    return user ? children : <Navigate to="/login" replace />;
}

/** Только для гостей: вошедших перекидывает на дашборд */
export function GuestRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return null;
    return user ? <Navigate to="/dashboard" replace /> : children;
}