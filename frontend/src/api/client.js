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
export function getErrorMessage(error, fallback) {
    const data = error.response?.data;
    if (data?.message) return data.message;
    if (data?.errors) {
        const first = Object.values(data.errors).flat()[0];
        if (first) return typeof first === 'string' ? first : first.description;
    }
    if (Array.isArray(data) && data[0]?.description) return data[0].description;
    return fallback;
}

export default api;