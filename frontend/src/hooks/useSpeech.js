import { useEffect, useRef, useState } from 'react';

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const LOCALES = { az: 'az-AZ', ru: 'ru-RU', en: 'en-US' };

/** Голосовой ввод через браузер. onText получает распознанный кусок текста */
export function useSpeech(onText) {
    const recRef = useRef(null);
    const [listening, setListening] = useState(false);
    const [error, setError] = useState('');

    const start = (lang) => {
        if (!Recognition) return;
        setError('');
        const rec = new Recognition();
        rec.lang = LOCALES[lang] ?? 'en-US';
        rec.continuous = true;
        rec.interimResults = false;
        rec.onresult = (e) => {
            const text = Array.from(e.results).slice(e.resultIndex).map((r) => r[0].transcript).join(' ');
            if (text.trim()) onText(text.trim());
        };
        rec.onerror = (e) => {
            if (e.error !== 'aborted') setError(e.error);   // not-allowed, network, no-speech…
            setListening(false);
        };
        rec.onend = () => setListening(false);
        rec.start();
        recRef.current = rec;
        setListening(true);
    };

    const stop = () => recRef.current?.stop();

    useEffect(() => () => recRef.current?.abort(), []);

    return { supported: !!Recognition, listening, error, start, stop };
}