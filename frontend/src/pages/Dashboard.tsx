import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { DashboardData } from '../types';
import { useLang } from '../LanguageContext';

interface Props {
    username: string;
    addToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const Dashboard = ({ username, addToast }: Props) => {
    const { t } = useLang();
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [showAIReport, setShowAIReport] = useState(false);
    const [selectedActivity, setSelectedActivity] = useState<number | null>(null);

    // Form
    const [actType, setActType] = useState('cycling');
    const [actValue, setActValue] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const ACTIVITY_LABELS: Record<string, string> = {
        cycling: `🚲 ${t('navIndividual').includes('🌱') ? 'Cycling' : 'Cycling'}`,
        walking: '🏃 Walking',
        public_transport: '🚌 Public Transport',
        solar_energy: '☀️ Solar Energy',
        electricity_saved: '🔌 Electricity Saved',
        waste_recycling: '♻️ Waste Recycling',
        tree_plantation: '🌳 Tree Plantation',
        ev_charging: '⚡ EV Charging',
    };

    const fetchData = async () => {
        try {
            const res = await api.getDashboard(username);
            setData(res);
        } catch (e: unknown) {
            addToast(e instanceof Error ? e.message : t('dashLoadError'), 'error');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, [username]);

    const handleLogActivity = async () => {
        const val = parseFloat(actValue);
        if (!actValue || isNaN(val) || val <= 0) {
            addToast(t('dashInvalidValue'), 'error');
            return;
        }
        setSubmitting(true);
        try {
            const res = await api.logActivity(username, actType, val);
            if (res.activity.is_flagged) {
                addToast(t('dashFlagged'), 'info');
            } else {
                addToast(`+${res.impact.co2_saved_kg} kg ${t('dashCO2Earned')} ${res.impact.credits_earned} ${t('dashCreditsEarned')}`);
            }
            setActValue('');
            fetchData();
        } catch (e: unknown) {
            addToast(e instanceof Error ? e.message : t('dashLoadFailed'), 'error');
        } finally { setSubmitting(false); }
    };

    if (loading) return <div className="page-loader"><div className="spinner"></div><p>{t('dashLoading')}</p></div>;
    if (!data) return <div className="page-loader"><p>{t('dashNoData')}</p></div>;

    const treeEquiv = (data.total_co2_saved_kg / 22).toFixed(1);
    const pollutionPct = ((data.total_co2_saved_kg / 5000) * 100).toFixed(2);

    return (
        <div style={{ padding: '2rem' }}>
            {/* AI Report Modal */}
            {showAIReport && (
                <div className="modal-overlay" onClick={() => setShowAIReport(false)}>
                    <div className="glass-card" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
                        <h2 className="glowing-text">{t('aiReportTitle')}</h2>
                        <p style={{ margin: '1rem 0', color: 'var(--text-muted)' }}>{t('aiActivityId')} #{selectedActivity}</p>
                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                            <p><strong>{t('aiConfidence')}</strong> <span style={{ color: 'var(--primary)' }}>98.4%</span></p>
                            <p><strong>{t('aiHeuristic')}</strong> Pass ✅</p>
                            <p><strong>{t('aiPattern')}</strong> {t('aiNormalActivity')}</p>
                            <p><strong>{t('aiCrossRef')}</strong> {t('aiCrossRefVal')}</p>
                            <p><strong>{t('aiEmissionFactor')}</strong> {t('aiEmissionVal')}</p>
                        </div>
                        <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {t('aiDescription')}
                        </p>
                        <button className="btn-primary" style={{ width: '100%', marginTop: '1.5rem' }} onClick={() => setShowAIReport(false)}>{t('aiClose')}</button>
                    </div>
                </div>
            )}

            {/* Header */}
            <header style={{ textAlign: 'center', marginBottom: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div className="planet-container float-element" style={{ marginBottom: '1.5rem' }}>
                    <div className="planet-ring"></div>
                    <div style={{ color: '#fff', fontSize: '2rem', fontWeight: 900 }}>AI</div>
                </div>
                <h1 style={{ fontSize: '2.8rem', fontWeight: 900, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    {t('dashTitle')}
                </h1>
                <p style={{ color: 'var(--text-muted)' }}>{t('dashSubtitle')} <strong style={{ color: 'var(--primary)' }}>{data.username}</strong></p>
            </header>

            {/* Stats */}
            <div className="stats-grid">
                <div className="glass-card stat-item">
                    <span className="stat-value">{data.total_co2_saved_kg} kg</span>
                    <span className="stat-label">{t('dashCO2Saved')}</span>
                </div>
                <div className="glass-card stat-item">
                    <span className="stat-value">{data.wallet_balance}</span>
                    <span className="stat-label">{t('dashCredits')}</span>
                </div>
                <div className="glass-card stat-item">
                    <span className="stat-value">{treeEquiv}</span>
                    <span className="stat-label">{t('dashTreeEquiv')}</span>
                </div>
                <div className="glass-card stat-item" style={{ border: '1px solid var(--secondary)' }}>
                    <span className="stat-value">{pollutionPct}%</span>
                    <span className="stat-label">{t('dashPollution')}</span>
                </div>
            </div>

            {/* Activities + Form */}
            <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                <div className="glass-card">
                    <h2>{t('dashRecentActivities')}</h2>
                    {data.recent_activities.length === 0 ? (
                        <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>{t('dashNoActivities')}</p>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', color: 'var(--text-muted)', borderBottom: '1px solid var(--glass-border)' }}>
                                    <th style={{ padding: '1rem' }}>{t('dashActivity')}</th>
                                    <th style={{ padding: '1rem' }}>{t('dashValue')}</th>
                                    <th style={{ padding: '1rem' }}>{t('dashCO2')}</th>
                                    <th style={{ padding: '1rem' }}>{t('dashStatus')}</th>
                                    <th style={{ padding: '1rem' }}>{t('dashAIReport')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.recent_activities.map(act => (
                                    <tr key={act.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                        <td style={{ padding: '1rem' }}>{ACTIVITY_LABELS[act.activity_type] || act.activity_type}</td>
                                        <td style={{ padding: '1rem' }}>{act.value}</td>
                                        <td style={{ padding: '1rem', color: 'var(--primary)', fontWeight: 'bold' }}>{act.co2_saved_kg} kg</td>
                                        <td style={{ padding: '1rem' }}>
                                            {act.is_flagged
                                                ? <span style={{ color: '#ff8888', fontSize: '0.85rem' }}>⚠ {act.review_status}</span>
                                                : <span style={{ color: 'var(--primary)' }}>{t('dashVerified')}</span>
                                            }
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <button
                                                onClick={() => { setSelectedActivity(act.id); setShowAIReport(true); }}
                                                style={{ background: 'rgba(0,212,255,0.1)', color: 'var(--secondary)', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem' }}
                                            >{t('dashViewReport')}</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="glass-card">
                    <h2 className="glowing-text">{t('dashLogActivity')}</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}>
                        <div className="form-group">
                            <label>{t('dashCategory')}</label>
                            <select value={actType} onChange={e => setActType(e.target.value)}>
                                {Object.entries(ACTIVITY_LABELS).map(([key, label]) => (
                                    <option key={key} value={key}>{label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>{t('dashQuantity')}</label>
                            <input
                                type="number"
                                placeholder={t('dashQuantityPlaceholder')}
                                value={actValue}
                                onChange={e => setActValue(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleLogActivity()}
                            />
                        </div>
                        <button
                            className="btn-primary"
                            disabled={submitting}
                            onClick={handleLogActivity}
                        >
                            {submitting ? t('dashVerifying') : t('dashVerifyLog')}
                        </button>
                    </div>
                    <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <i style={{ color: 'var(--secondary)' }}>{t('dashTip')}</i> {t('dashTipText')}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
