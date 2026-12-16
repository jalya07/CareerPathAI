import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../api/client.js';
import PasswordInput from '../components/PasswordInput.jsx';

export default function Register() {
    const { t } = useTranslation();
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const mismatch = form.confirmPassword.length > 0 && form.password !== form.confirmPassword;

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (form.password.length < 8) return setError(t('auth.passwordShort'));
        if (form.password !== form.confirmPassword) return setError(t('auth.passwordsMismatch'));

        setBusy(true);
        try {
            await register({ ...form, fullName: form.fullName.trim(), email: form.email.trim() });
            navigate('/dashboard');
        } catch (err) {
            setError(getErrorMessage(err, t));
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthLayout title={t('auth.joinTitle')} subtitle={t('auth.joinText')}>
            <h1>{t('auth.signUpTitle')}</h1>
            <p className="sub">{t('auth.signUpText')}</p>

            {error && <div className="alert" role="alert">{error}</div>}

            <form className="form" onSubmit={onSubmit}>
                <div className="field">
                    <label htmlFor="fullName">{t('auth.fullName')}</label>
                    <input id="fullName" name="fullName" className="input" autoComplete="name" maxLength={100}
                           value={form.fullName} onChange={onChange} required />
                </div>
                <div className="field">
                    <label htmlFor="email">{t('auth.email')}</label>
                    <input id="email" name="email" type="email" className="input" autoComplete="email"
                           placeholder="name@mail.com" value={form.email} onChange={onChange} required />
                </div>
                <div className="field">
                    <label htmlFor="password">{t('auth.password')}</label>
                    <PasswordInput id="password" name="password" autoComplete="new-password"
                                   value={form.password} onChange={onChange} required />
                    <div className="hint">{t('auth.passwordHint')}</div>
                </div>
                <div className="field">
                    <label htmlFor="confirmPassword">{t('auth.confirmPassword')}</label>
                    <PasswordInput id="confirmPassword" name="confirmPassword" autoComplete="new-password"
                                   value={form.confirmPassword} onChange={onChange} required />
                    {mismatch && <div className="field-error">{t('auth.passwordsMismatch')}</div>}
                </div>
                <button className="btn" disabled={busy}>
                    {busy ? t('common.loading') : t('auth.signUpButton')}
                </button>
            </form>

            <p className="auth-footer">
                {t('auth.haveAccount')} <Link to="/login">{t('auth.signInLink')}</Link>
            </p>
        </AuthLayout>
    );
}