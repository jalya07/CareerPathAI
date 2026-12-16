import axios from 'axios';

const api = axios.create({ baseURL: `${import.meta.env.VITE_API_URL}/api` });

// Добавляем токен к каждому запросу
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Если токен истёк — выходим на страницу входа
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && localStorage.getItem('token')) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

/** Достаёт понятное сообщение об ошибке из ответа API */
/**
 * Понятное сообщение об ошибке на языке интерфейса.
 * overrides — свои тексты для конкретного статуса, например { 400: t('...') }
 */
export function getErrorMessage(error, t, overrides = {}) {
    if (!error.response) return t('errors.network');

    const { status, data } = error.response;
    if (overrides[status]) return overrides[status];

    const raw = JSON.stringify(data ?? '');
    if (raw.includes('Duplicate')) return t('errors.emailTaken');
    if (status === 409) return t('errors.emailTaken');

    if (status === 401) return t('errors.invalidCredentials');
    if (status === 413) return t('errors.fileTooLarge');
    if (status === 502) return t('errors.aiUnavailable');
    if (status === 400) return t('errors.validation');
    if (status >= 500) return t('errors.server');
    return t('errors.generic');
}

export default api;