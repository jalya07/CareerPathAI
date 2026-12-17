import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from './components/RouteGuards.jsx';
import AppLayout from './components/AppLayout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import Profile from './pages/Profile.jsx';
import Learning from './pages/Learning.jsx';
import Experience from './pages/Experience.jsx';
import Interview from './pages/Interview.jsx';
import Portfolio from './pages/Portfolio.jsx';
import Help from './pages/Help.jsx';

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
                <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
                <Route path="/help" element={<Help />} />

                <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/learning" element={<Learning />} />
                    <Route path="/experience" element={<Experience />} />
                    <Route path="/portfolio" element={<Portfolio />} />
                    <Route path="/interview" element={<Interview />} />
                </Route>

                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </BrowserRouter>
    );
}