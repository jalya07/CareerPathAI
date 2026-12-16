import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import az from './az.js';
import en from './en.js';
import ru from './ru.js';

const saved = localStorage.getItem('lang') || 'az';
document.documentElement.lang = saved;

i18n.use(initReactI18next).init({
    resources: { az: { translation: az }, en: { translation: en }, ru: { translation: ru } },
    lng: saved,
    fallbackLng: 'az',
    interpolation: { escapeValue: false }
});

i18n.on('languageChanged', (lng) => {
    localStorage.setItem('lang', lng);
    document.documentElement.lang = lng;
});

export default i18n;