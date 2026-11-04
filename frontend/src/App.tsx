import React, { useState, useEffect, useCallback } from 'react';
import Dashboard from './pages/Dashboard';
import Marketplace from './pages/Marketplace';
import CompanyDashboard from './pages/CompanyDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { api } from './api';
import { UserInfo } from './types';
import { useLang } from './LanguageContext';
import { Language } from './translations';
import './index.css';

interface Toast {
    id: number;
    message: string;
    type: 'success' | 'error' | 'info';
}

const LANGUAGES: { code: Language; label: string; flag: string }[] = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
    { code: 'mr', label: 'मराठी', flag: '🇮🇳' },
];

const App = () => {
    const { lang, setLang, t } = useLang();
    const [user, setUser] = useState<UserInfo | null>(null);
    const [view, setView] = useState('dashboard');
    const [toasts, setToasts] = useState<Toast[]>([]);
    const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
    const [authLoading, setAuthLoading] = useState(false);
    const [showLangMenu, setShowLangMenu] = useState(false);

    // Form state
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('individual');

    useEffect(() => {
        const saved = localStorage.getItem('carbonai_user');
        if (saved) {
            try { setUser(JSON.parse(saved)); } catch { /* ignore */ }
        }
    }, []);

    const addToast = useCallback((message: string, type: Toast['type'] = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
    }, []);

    const handleLogin = async () => {
        if (!username || !password) { addToast(t('authFillFields'), 'error'); return; }
        setAuthLoading(true);
        try {
            const res = await api.login(username, password);
            setUser(res.user);
            localStorage.setItem('carbonai_user', JSON.stringify(res.user));
            addToast(`${t('authWelcomeBack')}, ${res.user.username}!`);
            setUsername(''); setPassword('');
        } catch (e: unknown) {
            addToast(e instanceof Error ? e.message : t('authLoginFailed'), 'error');
        } finally { setAuthLoading(false); }
    };

    const handleRegister = async () => {
        if (!username || !email || !password) { addToast(t('authFillFields'), 'error'); return; }
        setAuthLoading(true);
        try {
            const res = await api.register(username, email, password, role);
            setUser(res.user);
            localStorage.setItem('carbonai_user', JSON.stringify(res.user));
            addToast(`${t('authAccountCreated')}, ${res.user.username}!`);
            setUsername(''); setEmail(''); setPassword('');
        } catch (e: unknown) {
            addToast(e instanceof Error ? e.message : t('authRegisterFailed'), 'error');
        } finally { setAuthLoading(false); }
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('carbonai_user');
        setView('dashboard');
        addToast(t('authLoggedOut'), 'info');
    };

    const currentLang = LANGUAGES.find(l => l.code === lang)!;

    // ── Auth Page ────────────────────────────────────────────────────
    if (!user) {
        return (
            <div className="auth-page">
                <div className="auth-bg-orb auth-bg-orb-1"></div>
                <div className="auth-bg-orb auth-bg-orb-2"></div>

                {/* Language switcher on auth page */}
                <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', zIndex: 100 }}>
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setShowLangMenu(v => !v)}
                            style={{
                                background: 'rgba(255,255,255,0.08)',
                                border: '1px solid rgba(255,255,255,0.15)',
                                borderRadius: '12px',
                                color: '#fff',
                                padding: '0.5rem 1rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                fontSize: '0.9rem',
                                fontWeight: 600,
                                backdropFilter: 'blur(10px)',
                                transition: 'all 0.2s',
                            }}
                        >
                            <span>{currentLang.flag}</span>
                            <span>{currentLang.label}</span>
                            <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>▼</span>
                        </button>
                        {showLangMenu && (
                            <div className="lang-dropdown">
                                {LANGUAGES.map(l => (
                                    <button
                                        key={l.code}
                                        className={`lang-option ${lang === l.code ? 'active' : ''}`}
                                        onClick={() => { setLang(l.code); setShowLangMenu(false); }}
                                    >
                                        <span>{l.flag}</span>
                                        <span>{l.label}</span>
                                        {lang === l.code && <span style={{ marginLeft: 'auto', color: 'var(--primary)' }}>✓</span>}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="auth-container">
                    <div className="auth-brand">
                        <div className="planet-container float-element" style={{ width: '80px', height: '80px', margin: '0 auto 1.5rem' }}>
                            <div className="planet-ring" style={{ width: '120px', height: '25px' }}></div>
                            <div style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 900 }}>AI</div>
                        </div>
                        <h1 className="auth-title">CARBON<span>TRACK</span> AI</h1>
                        <p className="auth-subtitle">{t('authSubtitle')}</p>
                    </div>

                    <div className="glass-card auth-card">
                        <div className="auth-tabs">
                            <button className={`auth-tab ${authMode === 'login' ? 'active' : ''}`} onClick={() => setAuthMode('login')}>{t('authSignIn')}</button>
                            <button className={`auth-tab ${authMode === 'register' ? 'active' : ''}`} onClick={() => setAuthMode('register')}>{t('authCreateAccount')}</button>
                        </div>

                        <div className="auth-form">
                            <div className="form-group">
                                <label>{t('authUsername')}</label>
                                <input type="text" placeholder={t('authUsernamePlaceholder')} value={username} onChange={e => setUsername(e.target.value)} />
                            </div>

                            {authMode === 'register' && (
                                <>
                                    <div className="form-group">
                                        <label>{t('authEmail')}</label>
                                        <input type="email" placeholder={t('authEmailPlaceholder')} value={email} onChange={e => setEmail(e.target.value)} />
                                    </div>
                                    <div className="form-group">
                                        <label>{t('authRole')}</label>
                                        <select value={role} onChange={e => setRole(e.target.value)}>
                                            <option value="individual">{t('authRoleIndividual')}</option>
                                            <option value="company">{t('authRoleCompany')}</option>
                                        </select>
                                    </div>
                                </>
                            )}

                            <div className="form-group">
                                <label>{t('authPassword')}</label>
                                <input type="password" placeholder={t('authPasswordPlaceholder')} value={password} onChange={e => setPassword(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && (authMode === 'login' ? handleLogin() : handleRegister())}
                                />
                            </div>

                            <button
                                className="btn-primary auth-submit"
                                disabled={authLoading}
                                onClick={authMode === 'login' ? handleLogin : handleRegister}
                            >
                                {authLoading ? t('authLoading') : (authMode === 'login' ? t('authSignIn') : t('authCreateAccount'))}
                            </button>

                            {authMode === 'login' && (
                                <p className="auth-hint">
                                    {t('authHint')} <strong>alex</strong> / password &nbsp;|&nbsp; <strong>admin</strong> / admin &nbsp;|&nbsp; <strong>ecocorp</strong> / password
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Toasts */}
                <div className="toast-container">
                    {toasts.map(t => <div key={t.id} className={`toast toast-${t.type}`}>{t.message}</div>)}
                </div>
            </div>
        );
    }

    // ── Main App ─────────────────────────────────────────────────────
    return (
        <div className="app-container">
            <nav className="glass-card nav-bar">
                <div className="nav-brand">
                    <div className="float-element nav-logo"></div>
                    <span className="nav-title">{t('navBrand')}</span>
                </div>
                <div className="nav-links">
                    <button className={`nav-link ${view === 'dashboard' ? 'active' : ''}`} onClick={() => setView('dashboard')}>
                        {t('navIndividual')}
                    </button>
                    <button className={`nav-link ${view === 'company' ? 'active' : ''}`} onClick={() => setView('company')}>
                        {t('navCompany')}
                    </button>
                    <button className={`nav-link ${view === 'admin' ? 'active' : ''}`} onClick={() => setView('admin')}>
                        {t('navAdmin')}
                    </button>
                    <button className={`nav-link ${view === 'marketplace' ? 'active' : ''}`} onClick={() => setView('marketplace')}>
                        {t('navMarketplace')}
                    </button>
                </div>
                <div className="nav-right">
                    {/* Language Switcher */}
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setShowLangMenu(v => !v)}
                            className="lang-toggle-btn"
                            title={t('language')}
                        >
                            <span>{currentLang.flag}</span>
                            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{currentLang.label}</span>
                            <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>▼</span>
                        </button>
                        {showLangMenu && (
                            <div className="lang-dropdown lang-dropdown-right">
                                {LANGUAGES.map(l => (
                                    <button
                                        key={l.code}
                                        className={`lang-option ${lang === l.code ? 'active' : ''}`}
                                        onClick={() => { setLang(l.code); setShowLangMenu(false); }}
                                    >
                                        <span>{l.flag}</span>
                                        <span>{l.label}</span>
                                        {lang === l.code && <span style={{ marginLeft: 'auto', color: 'var(--primary)' }}>✓</span>}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="nav-user-badge">
                        <span>👤 {user.username}</span>
                    </div>
                    <button className="btn-logout" onClick={handleLogout}>{t('navLogout')}</button>
                </div>
            </nav>

            <main style={{ flex: 1 }}>
                {view === 'dashboard' && <Dashboard username={user.username} addToast={addToast} />}
                {view === 'company' && <CompanyDashboard username={user.username} addToast={addToast} />}
                {view === 'admin' && <AdminDashboard addToast={addToast} />}
                {view === 'marketplace' && <Marketplace username={user.username} addToast={addToast} />}
            </main>

            <footer style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                {t('footer')}
            </footer>

            {/* Toasts */}
            <div className="toast-container">
                {toasts.map(t => <div key={t.id} className={`toast toast-${t.type}`}>{t.message}</div>)}
            </div>
        </div>
    );
};

export default App;
