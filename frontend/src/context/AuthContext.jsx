import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => !!localStorage.getItem('token'));

    // При открытии сайта проверяем сохранённый токен
    useEffect(() => {
        if (!localStorage.getItem('token')) return;
        api.get('/auth/me')
            .then((res) => setUser(res.data))
            .catch(() => localStorage.removeItem('token'))
            .finally(() => setLoading(false));
    }, []);

    const saveSession = (data) => {
        localStorage.setItem('token', data.token);
        setUser({ id: data.userId, fullName: data.fullName, email: data.email });
    };

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        saveSession(data);
    };

    const register = async (form) => {
        const { data } = await api.post('/auth/register', form);
        saveSession(data);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);