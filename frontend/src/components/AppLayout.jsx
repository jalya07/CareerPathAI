import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import Wave from './Wave.jsx';
import '../styles/app.css';

export default function AppLayout() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <div className="app">
            <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
            <div className="main">
                <Wave className="main-wave" id="appWave" />
                <Topbar onMenu={() => setMenuOpen(true)} />
                <main className="content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}