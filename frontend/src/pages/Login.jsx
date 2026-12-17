import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../api/client.js';
import PasswordInput from '../components/PasswordInput.jsx';

export default function Login() {
    const { t } = useTranslation();
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setBusy(true);
        try {
            await login(form.email.trim(), form.password);
            navigate('/dashboard');
        } catch (err) {
            setError(getErrorMessage(err, t));
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthLayout title={t('auth.welcomeTitle')} subtitle={t('auth.welcomeText')}>
            <h1>{t('auth.signInTitle')}</h1>
            <p className="sub">{t('auth.signInText')}</p>

            {error && <div className="alert" role="alert">{error}</div>}

            <form className="form" onSubmit={onSubmit}>
                <div className="field">
                    <label htmlFor="email">{t('auth.email')}</label>
                    <input id="email" name="email" type="email" className="input" autoComplete="email"
                           placeholder="name@mail.com" value={form.email} onChange={onChange} required />
                </div>
                <div className="field">
                    <label htmlFor="password">{t('auth.password')}</label>
                    <PasswordInput id="password" name="password" autoComplete="current-password"
                                   value={form.password} onChange={onChange} required />
                </div>
                <button className="btn" disabled={busy}>
                    {busy ? t('common.loading') : t('auth.signInButton')}
                </button>
            </form>

            <p className="auth-footer">
                {t('auth.noAccount')} <Link to="/register">{t('auth.createAccount')}</Link>
            </p>
            <p className="auth-footer" style={{ marginTop: 0 }}>
                <Link to="/help">{t('auth.needHelp')}</Link>
            </p>
        </AuthLayout>
    );
}