import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import TopControls from '../components/TopControls.jsx';
import Wave from '../components/Wave.jsx';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import content from './helpContent.js';
import '../styles/help.css';

// Когда видео будет готово: положи файл в public/videos и впиши путь, например '/videos/guide.mp4'
const VIDEO_URL = '/videos/guide.mp4';
const PHONE = '+994502896446';
const PHONE_DISPLAY = '050 289 64 46';
const EMAIL = 'jalahasanli07@gmail.com';
const PLATFORMS = ['iphone', 'android', 'mac', 'windows'];

export default function Help() {
    const { i18n } = useTranslation();
    const { user } = useAuth();
    const [platform, setPlatform] = useState('iphone');
    const c = content[i18n.language] ?? content.az;

    const sections = ['how', 'video', 'install', 'faq', 'costs', 'contact'];

    return (
        <div className="help">
            <Wave className="help-wave" id="helpWave" />

            <header className="help-header">
                <Link to="/" className="logo">
                    <span className="logo-mark"><img src="/logo.png" alt="" /></span>
                    CareerPath AI
                </Link>
                <div className="help-header-right">
                    <TopControls />
                    <Link to={user ? '/dashboard' : '/login'} className="btn sm">{user ? c.cabinet : c.login}</Link>
                </div>
            </header>

            <nav className="help-nav" aria-label="Help sections">
                {sections.map((s) => <a key={s} href={`#${s}`}>{c.nav[s]}</a>)}
            </nav>

            <main className="help-main">
                <section className="help-hero">
                    <h1>{c.heroTitle}</h1>
                    <p>{c.heroText}</p>
                </section>

                {/* 1. Как работает */}
                <section id="how" className="help-section">
                    <h2>{c.howTitle}</h2>
                    <p className="lead">{c.howLead}</p>
                    <div className="steps-grid">
                        {c.steps.map((step, i) => (
                            <div key={step.title} className="card step-card">
                                <div className="step-num">{i + 1}</div>
                                <h3>{step.title}</h3>
                                <p>{step.text}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 2. Видео */}
                <section id="video" className="help-section">
                    <h2>{c.videoTitle}</h2>
                    <p className="lead">{c.videoLead}</p>
                    <div className="video-box">
                        {VIDEO_URL
                            ? <video src={VIDEO_URL} controls preload="metadata" />
                            : <span>▶ {c.videoSoon}</span>}
                    </div>
                </section>

                {/* 3. Установка PWA */}
                <section id="install" className="help-section">
                    <h2>{c.installTitle}</h2>
                    <p className="lead">{c.installLead}</p>
                    <div className="card">
                        <div className="tabs" role="tablist">
                            {PLATFORMS.map((p) => (
                                <button key={p} type="button" role="tab" aria-selected={platform === p}
                                        className={`tb ${platform === p ? 'on' : ''}`} onClick={() => setPlatform(p)}>
                                    {c.platforms[p].name}
                                </button>
                            ))}
                        </div>
                        <ol className="install-steps">
                            {c.platforms[platform].steps.map((s) => <li key={s}>{s}</li>)}
                        </ol>
                    </div>
                </section>

                {/* 4. Вопросы */}
                <section id="faq" className="help-section">
                    <h2>{c.faqTitle}</h2>
                    <p className="lead">{c.faqLead}</p>
                    <div className="card faq">
                        {c.faq.map((item) => (
                            <details key={item.q}>
                                <summary>{item.q}</summary>
                                <p>{item.a}</p>
                            </details>
                        ))}
                    </div>
                </section>

                {/* 5. Затраты */}
                <section id="costs" className="help-section">
                    <h2>{c.costsTitle}</h2>
                    <p className="lead">{c.costsLead}</p>
                    <div className="card table-wrap">
                        <table className="cost-table">
                            <thead>
                            <tr>{c.costHeaders.map((h) => <th key={h}>{h}</th>)}</tr>
                            </thead>
                            <tbody>
                            {c.costRows.map((row) => (
                                <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
                            ))}
                            <tr className="total">{c.costTotal.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
                            <tr className="per-user">{c.costPerUser.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
                            </tbody>
                        </table>
                    </div>
                    <p className="small" style={{ marginTop: 10, lineHeight: 1.6 }}>{c.costNote}</p>

                    <h3 style={{ margin: '24px 0 0', fontSize: 18 }}>{c.userCostTitle}</h3>
                    <div className="user-costs">
                        {c.userCosts.map((u) => (
                            <div key={u.title} className="card">
                                <span className="small">{u.title}</span>
                                <b className="big">{u.value}</b>
                                <span className="small" style={{ lineHeight: 1.6 }}>{u.text}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 6. Контакты */}
                <section id="contact" className="help-section">
                    <h2>{c.contactTitle}</h2>
                    <p className="lead">{c.contactLead}</p>
                    <div className="contact-grid">
                        <a className="card contact-card" href={`tel:${PHONE}`}>
                            <span className="contact-icon"><Icon name="phone" size={22} /></span>
                            <span className="small">{c.phone}</span>
                            <b>{PHONE_DISPLAY}</b>
                        </a>
                        <a className="card contact-card" href={`https://wa.me/${PHONE.replace('+', '')}`} target="_blank" rel="noopener noreferrer">
                            <span className="contact-icon"><Icon name="chat" size={22} /></span>
                            <span className="small">{c.whatsapp}</span>
                            <b>{c.whatsappText} ↗</b>
                        </a>
                        <a className="card contact-card" href={`mailto:${EMAIL}?subject=${encodeURIComponent(c.emailSubject)}`}>
                            <span className="contact-icon"><Icon name="mail" size={22} /></span>
                            <span className="small">{c.email}</span>
                            <b>{EMAIL}</b>
                        </a>
                    </div>
                    <p className="small" style={{ marginTop: 12 }}>{c.support}</p>
                </section>
            </main>

            <footer className="help-footer">{c.footer}</footer>
        </div>
    );
}