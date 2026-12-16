import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api, { getErrorMessage } from '../api/client.js';
import { useSpeech } from '../hooks/useSpeech.js';
import '../styles/interview.css';

const MAX_LENGTH = 2000;
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function Interview() {
    const { t, i18n } = useTranslation();
    const [progress, setProgress] = useState(null);
    const [profession, setProfession] = useState('');
    const [count, setCount] = useState(5);
    const [session, setSession] = useState(null);       // { profession, questions }
    const [index, setIndex] = useState(0);
    const [answer, setAnswer] = useState('');
    const [evaluation, setEvaluation] = useState(null);
    const [results, setResults] = useState([]);          // оценки текущей сессии
    const [showTip, setShowTip] = useState(false);
    const [seconds, setSeconds] = useState(0);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const speech = useSpeech((text) => setAnswer((a) => ((a ? `${a} ` : '') + text).slice(0, MAX_LENGTH)));

    const loadProgress = () => api.get('/interview/progress').then(({ data }) => setProgress(data)).catch(() => {});
    useEffect(() => { loadProgress(); }, []);

    const total = session?.questions.length ?? 0;
    const finished = session && index >= total;
    const q = session && !finished ? session.questions[index] : null;

    // Таймер текущего вопроса
    useEffect(() => {
        if (!q || evaluation) return;
        const id = setInterval(() => setSeconds((s) => s + 1), 1000);
        return () => clearInterval(id);
    }, [q, evaluation]);

    const resetQuestion = () => {
        speech.stop();
        setAnswer('');
        setEvaluation(null);
        setShowTip(false);
        setSeconds(0);
    };

    const start = async (e) => {
        e.preventDefault();
        setError('');
        setBusy(true);
        try {
            const { data } = await api.post('/interview/questions', {
                profession: profession.trim() || null, count, lang: i18n.language
            });
            setSession(data);
            setIndex(0);
            setResults([]);
            resetQuestion();
        } catch (err) {
            setError(getErrorMessage(err, t, { 400: t('interview.noProfession') }));
        } finally {
            setBusy(false);
        }
    };

    const submit = async () => {
        speech.stop();
        setError('');
        setBusy(true);
        try {
            const { data } = await api.post('/interview/evaluate', {
                profession: session.profession, question: q.question, answer: answer.trim(), lang: i18n.language
            });
            setEvaluation(data);
            setResults((r) => [...r.filter((x) => x.index !== index), { index, question: q.question, score: data.score }]);
            loadProgress();
        } catch (err) {
            setError(getErrorMessage(err, t, { 400: t('interview.tooShort') }));
        } finally {
            setBusy(false);
        }
    };

    const next = () => { setIndex((i) => i + 1); resetQuestion(); };
    const endSession = () => { resetQuestion(); setSession(null); };

    const avg = results.length ? results.reduce((a, r) => a + r.score, 0) / results.length : 0;

    return (
        <>
            <div className="page-title">
                <h1>{t('interview.title')}</h1>
                <p>{t('interview.subtitle')}</p>
            </div>

            {error && <div className="alert" role="alert">{error}</div>}

            {/* ---------- Настройка + прогресс ---------- */}
            {!session && (
                <div className="row">
                    <form className="card iv-setup" style={{ flex: 1.2 }} onSubmit={start}>
                        <div className="card-head"><h3>{t('interview.setupTitle')}</h3></div>
                        <p className="small" style={{ margin: 0 }}>{t('interview.setupText')}</p>
                        <div className="field">
                            <label htmlFor="iv-profession">{t('interview.profession')}</label>
                            <input id="iv-profession" className="input" maxLength={150} value={profession}
                                   onChange={(e) => setProfession(e.target.value)} placeholder={t('interview.professionPlaceholder')} />
                        </div>
                        <div className="field">
                            <label>{t('interview.count')}</label>
                            <div className="tabs">
                                {[3, 5, 7].map((n) => (
                                    <button key={n} type="button" className={`tb ${count === n ? 'on' : ''}`} onClick={() => setCount(n)}>{n}</button>
                                ))}
                            </div>
                        </div>
                        <button className="btn" disabled={busy}>{busy ? t('interview.generating') : t('interview.start')}</button>
                        {busy && <p className="small" style={{ margin: 0 }}>{t('interview.generatingHint')}</p>}
                    </form>

                    <div className="card" style={{ flex: 1 }}>
                        <div className="card-head"><h3>{t('interview.progressTitle')}</h3></div>
                        {!progress || progress.totalAttempts === 0 ? (
                            <div className="empty">{t('interview.noAttempts')}</div>
                        ) : (
                            <>
                                <div className="cv-score">
                                    <div className="ring lg" style={{ '--p': progress.readinessPercent }}><span>{progress.readinessPercent}%</span></div>
                                    <div>
                                        <b>{t('interview.readiness')}</b>
                                        <p className="small" style={{ margin: '4px 0 0' }}>
                                            {t('interview.stats', { count: progress.totalAttempts, avg: progress.averageScore })}
                                        </p>
                                    </div>
                                </div>
                                <h4 className="sub-title">{t('interview.recent')}</h4>
                                {progress.recent.slice(0, 5).map((a) => (
                                    <div key={a.id} className="list-item">
                                        <div><b>{a.question}</b><span className="small">{a.profession} · {new Date(a.createdAt).toLocaleDateString()}</span></div>
                                        <span className="tag">{a.score}/10</span>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* ---------- Вопрос ---------- */}
            {q && (
                <div className="row">
                    <div className="card iv-card" style={{ flex: 1.6 }}>
                        <div className="card-head">
                            <h3>{t('interview.questionOf', { n: index + 1, total })} · {session.profession}</h3>
                            <span className="small">⏱ {mmss(seconds)}</span>
                        </div>
                        <div className="tags">
                            <span className="tag">{t(`interview.type_${q.type}`, q.type)}</span>
                            <span className="tag soft">{q.skill}</span>
                        </div>
                        <b className="iv-question">“{q.question}”</b>

                        <textarea className="input answer-box" value={answer} maxLength={MAX_LENGTH}
                                  disabled={!!evaluation || busy} placeholder={t('interview.answerPlaceholder')}
                                  onChange={(e) => setAnswer(e.target.value)} />

                        <div className="iv-actions">
                            <span className="small">{answer.length} / {MAX_LENGTH}</span>
                            <div className="iv-buttons">
                                {speech.supported && !evaluation && (
                                    <button type="button" className={`btn outline sm ${speech.listening ? 'rec' : ''}`} disabled={busy}
                                            onClick={() => (speech.listening ? speech.stop() : speech.start(i18n.language))}>
                                        {speech.listening ? t('interview.stopVoice') : t('interview.voice')}
                                    </button>
                                )}
                                {!evaluation && (
                                    <button type="button" className="btn sm" disabled={busy || answer.trim().length < 10} onClick={submit}>
                                        {busy ? t('interview.evaluating') : t('interview.submit')}
                                    </button>
                                )}
                                {evaluation && (
                                    <>
                                        <button type="button" className="btn outline sm" onClick={resetQuestion}>{t('interview.retry')}</button>
                                        <button type="button" className="btn sm" onClick={next}>
                                            {index + 1 < total ? t('interview.next') : t('interview.finish')}
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                        <button type="button" className="link-btn" onClick={endSession}>{t('interview.end')}</button>
                    </div>
                    
                    {speech.error && (
                        <div className="small" style={{ color: 'var(--danger)' }}>
                            {t(`interview.voiceError_${speech.error}`, { defaultValue: t('interview.voiceError') })}
                        </div>
                    )}
                    
                    {!evaluation ? (
                        <div className="card" style={{ flex: 1 }}>
                            <div className="card-head"><h3>{t('interview.hintTitle')}</h3></div>
                            {showTip
                                ? <p className="small" style={{ lineHeight: 1.6 }}>{q.tip}</p>
                                : <button type="button" className="btn outline sm" onClick={() => setShowTip(true)}>{t('interview.showHint')}</button>}
                            <h4 className="sub-title">{t('interview.howTitle')}</h4>
                            <ul className="check-list warn">
                                <li>{t('interview.how1')}</li>
                                <li>{t('interview.how2')}</li>
                                <li>{t('interview.how3')}</li>
                            </ul>
                        </div>
                    ) : (
                        <div className="card" style={{ flex: 1 }}>
                            <div className="card-head"><h3>{t('interview.analysis')}</h3><b>{evaluation.score}/10</b></div>
                            <div className="cv-score">
                                <div className="ring lg" style={{ '--p': evaluation.score * 10 }}><span>{evaluation.score}/10</span></div>
                                <p className="small" style={{ margin: 0, lineHeight: 1.5 }}>{evaluation.feedback}</p>
                            </div>
                            {evaluation.strengths.length > 0 && (
                                <>
                                    <h4 className="sub-title">{t('profile.strengths')}</h4>
                                    <ul className="check-list">{evaluation.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
                                </>
                            )}
                            {evaluation.improvements.length > 0 && (
                                <>
                                    <h4 className="sub-title">{t('profile.improvements')}</h4>
                                    <ul className="check-list warn">{evaluation.improvements.map((s) => <li key={s}>{s}</li>)}</ul>
                                </>
                            )}
                            <details className="sample">
                                <summary>{t('interview.sample')}</summary>
                                <p>{evaluation.sampleAnswer}</p>
                            </details>
                        </div>
                    )}
                </div>
            )}

            {/* ---------- Итог сессии ---------- */}
            {finished && (
                <div className="card">
                    <div className="card-head"><h3>{t('interview.summaryTitle')}</h3><b>{avg.toFixed(1)}/10</b></div>
                    <p className="small">
                        {t(avg >= 7 ? 'interview.summaryGood' : avg >= 4 ? 'interview.summaryMid' : 'interview.summaryLow')}
                    </p>
                    {results.map((r) => (
                        <div key={r.index} className="list-item">
                            <div className="thumb sm">{r.index + 1}</div>
                            <div><b>{r.question}</b></div>
                            <span className="tag">{r.score}/10</span>
                        </div>
                    ))}
                    <div className="actions">
                        <button type="button" className="btn sm" onClick={endSession}>{t('interview.newSession')}</button>
                    </div>
                </div>
            )}
        </>
    );
}