import { useAuth } from '../context/AuthContext.jsx';
import TopControls from './TopControls.jsx';
import Icon from './Icon.jsx';

export default function Topbar({ onMenu }) {
    const { user } = useAuth();

    const initials = (user?.fullName || '?')
        .split(' ').filter(Boolean).slice(0, 2)
        .map((w) => w[0].toUpperCase()).join('');

    return (
        <header className="topbar">
            <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="Menu">
                <Icon name="menu" size={20} />
            </button>
            <div className="topbar-right">
                <TopControls />
                <div className="avatar" title={user?.fullName}>{initials}</div>
            </div>
        </header>
    );
}