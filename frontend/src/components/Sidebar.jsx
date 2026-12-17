import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from './Icon.jsx';

const ITEMS = [
    { to: '/dashboard', icon: 'dashboard', key: 'nav.dashboard' },
    { to: '/profile', icon: 'profile', key: 'nav.profile' },
    { to: '/learning', icon: 'learning', key: 'nav.learning' },
    { to: '/experience', icon: 'experience', key: 'nav.experience' },
    { to: '/portfolio', icon: 'portfolio', key: 'nav.portfolio' },
    { to: '/interview', icon: 'interview', key: 'nav.interview' }
];

export default function Sidebar({ open, onClose }) {
    const { t } = useTranslation();
    const { logout } = useAuth();

    return (
        <>
            <div className={`sb-backdrop ${open ? 'show' : ''}`} onClick={onClose} />
            <aside className={`sidebar ${open ? 'open' : ''}`}>
                <div className="logo sidebar-logo">
                    <span className="logo-mark"><img src="/logo.png" alt="" /></span>
                    CareerPath AI
                </div>
                <nav>
                    {ITEMS.map((item) => (
                        <NavLink key={item.to} to={item.to} onClick={onClose}
                                 className={({ isActive }) => `nav-item ${isActive ? 'on' : ''}`}>
                            <Icon name={item.icon} />
                            {t(item.key)}
                        </NavLink>
                    ))}
                </nav>
                <NavLink to="/help" className="nav-item help-link" onClick={onClose}>
                    <Icon name="help" />
                    {t('nav.help')}
                </NavLink>
                <button type="button" className="nav-item logout" onClick={logout}>
                    <Icon name="logout" />
                    {t('common.logout')}
                </button>
            </aside>
        </>
    );
}