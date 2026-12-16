import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api, { getErrorMessage } from '../api/client.js';
import CvUpload from '../components/profile/CvUpload.jsx';
import CvAnalyzing from '../components/profile/CvAnalyzing.jsx';
import CvResult from '../components/profile/CvResult.jsx';
import TargetCard from '../components/profile/TargetCard.jsx';
import { MatchesCard, SkillsCard } from '../components/profile/ProfileCards.jsx';
import '../styles/profile.css';

const MAX_SIZE = 5 * 1024 * 1024;

export default function Profile() {
    const { t, i18n } = useTranslation();
    const [overview, setOverview] = useState(null);
    const [cv, setCv] = useState(null);                 // последний загруженный CV
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(true);
    const [stage, setStage] = useState(null);           // null | 'upload' | 'analyze' | 'match'
    const [translating, setTranslating] = useState(false);
    const [fileName, setFileName] = useState('');
    const [showUpload, setShowUpload] = useState(false);
    const [error, setError] = useState('');

    const loadOverview = useCallback(async () => {
        const { data } = await api.get('/profile/overview');
        setOverview(data);
    }, []);

    // 1. Первая загрузка: обзор профиля и последний CV
    useEffect(() => {
        (async () => {
            try {
                const [{ data: cvs }] = await Promise.all([api.get('/cv'), loadOverview()]);
                setCv(cvs[0] ?? null);
            } catch (err) {
                setError(getErrorMessage(err, t));
            } finally {
                setLoading(false);
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // 2. Анализ на языке сайта: если язык сменился, бэкенд сам сделает анализ заново
    useEffect(() => {
        if (!cv?.isAnalyzed || stage) return;
        let cancelled = false;
        setTranslating(true);
        api.post(`/cv/${cv.id}/analyze`, null, { params: { lang: i18n.language } })
            .then(async ({ data }) => {
                if (cancelled) return;
                setAnalysis(data);
                await loadOverview();   // навыки и совпадения тоже обновляются
            })
            .catch((err) => { if (!cancelled) setError(getErrorMessage(err, t)); })
            .finally(() => { if (!cancelled) setTranslating(false); });
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i18n.language, cv?.id]);

    /** Анализ CV + пересчёт совпадений с профессиями */
    const analyze = async (id, force = false) => {
        setStage('analyze');
        const { data } = await api.post(`/cv/${id}/analyze`, null, { params: { lang: i18n.language, force } });
        setStage('match');
        await loadOverview();
        setAnalysis(data);
    };

    const handleFile = async (file) => {
        setError('');
        if (!file) return;
        if (!file.name.toLowerCase().endsWith('.pdf')) return setError(t('profile.onlyPdf'));
        if (file.size > MAX_SIZE) return setError(t('errors.fileTooLarge'));

        setFileName(file.name);
        setStage('upload');
        try {
            const form = new FormData();
            form.append('file', file);
            const { data: uploaded } = await api.post('/cv/upload', form);
            await analyze(uploaded.id);
            setCv({ id: uploaded.id, fileName: uploaded.fileName, uploadedAt: uploaded.uploadedAt, isAnalyzed: true });
            setShowUpload(false);
        } catch (err) {
            setError(getErrorMessage(err, t, { 400: t('profile.uploadInvalid') }));
        } finally {
            setStage(null);
        }
    };

    /** Повторный анализ того же CV */
    const reanalyze = async () => {
        setError('');
        setFileName(cv.fileName);
        try {
            await analyze(cv.id, true);
        } catch (err) {
            setError(getErrorMessage(err, t));
        } finally {
            setStage(null);
        }
    };

    const setTarget = async (name) => {
        setError('');
        try {
            await api.put('/profile/target', { name });
            await loadOverview();
        } catch (err) {
            setError(getErrorMessage(err, t, { 404: t('profile.professionNotFound') }));
        }
    };

    if (loading) return <div className="empty">{t('common.loading')}</div>;

    const busy = stage !== null;
    const hasResult = cv?.isAnalyzed && !showUpload;

    return (
        <>
            <div className="page-title">
                <h1>{t('profile.title')}</h1>
                <p>{t('profile.subtitle')}</p>
            </div>

            {error && <div className="alert" role="alert">{error}</div>}

            {busy && <CvAnalyzing stage={stage} fileName={fileName} />}

            {!busy && !hasResult && (
                <CvUpload onFile={handleFile} onCancel={cv?.isAnalyzed ? () => setShowUpload(false) : null} />
            )}

            {!busy && hasResult && overview && (
                <>
                    <div className="row">
                        <SkillsCard overview={overview} />
                        <MatchesCard matches={overview.topMatches} target={overview.targetProfession} onSet={setTarget} />
                    </div>

                    <TargetCard overview={overview} onSet={setTarget} />

                    {translating && (
                        <div className="card center-card">
                            <span className="spinner" />
                            <span className="small">{t('profile.translating')}</span>
                        </div>
                    )}
                    {!translating && analysis && (
                        <CvResult analysis={analysis} fileName={cv.fileName}
                                  onUploadNew={() => setShowUpload(true)} onReanalyze={reanalyze} />
                    )}
                </>
            )}
        </>
    );
}