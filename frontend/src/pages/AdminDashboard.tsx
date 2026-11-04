import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { AdminStats, FlaggedActivity } from '../types';
import { useLang } from '../LanguageContext';

interface Props {
    addToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const AdminDashboard = ({ addToast }: Props) => {
    const { t } = useLang();
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [flagged, setFlagged] = useState<FlaggedActivity[]>([]);
    const [loading, setLoading] = useState(true);
    const [reviewing, setReviewing] = useState<number | null>(null);

    const fetchAll = async () => {
        try {
            const [statsRes, flaggedRes] = await Promise.all([
                api.getAdminStats(),
                api.getFlagged()
            ]);
            setStats(statsRes);
            setFlagged(flaggedRes);
        } catch (e: unknown) {
            addToast(e instanceof Error ? e.message : t('adminLoadFailed'), 'error');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchAll(); }, []);

    const handleReview = async (activityId: number, action: string) => {
        setReviewing(activityId);
        try {
            await api.reviewActivity(activityId, action);
            addToast(`Activity #${activityId} ${action === 'approve' ? t('adminApproved') : t('adminRejected')}`);
            fetchAll();
        } catch (e: unknown) {
            addToast(e instanceof Error ? e.message : t('adminReviewFailed'), 'error');
        } finally { setReviewing(null); }
    };

    if (loading) return <div className="page-loader"><div className="spinner"></div><p>{t('adminLoading')}</p></div>;
    if (!stats) return <div className="page-loader"><p>{t('adminLoadError')}</p></div>;

    const treeEquiv = (stats.total_co2_saved / 22).toFixed(0);

    const energyPct = 45;
    const transportPct = 30;
    const recyclePct = 25;

    return (
        <div style={{ padding: '2rem' }}>
            <header style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#ff4444', textShadow: '0 0 20px rgba(255,68,68,0.3)' }}>
                    {t('adminTitle')}
                </h1>
                <p style={{ color: 'var(--text-muted)' }}>{t('adminSubtitle')}</p>
            </header>

            <div className="stats-grid">
                <div className="glass-card stat-item" style={{ borderTop: '4px solid #ff4444' }}>
                    <span className="stat-value">{stats.total_co2_saved.toLocaleString()} kg</span>
                    <span className="stat-label">{t('adminGlobalCO2')}</span>
                </div>
                <div className="glass-card stat-item" style={{ borderTop: '4px solid var(--primary)' }}>
                    <span className="stat-value">{treeEquiv}</span>
                    <span className="stat-label">{t('adminTreesEquiv')}</span>
                </div>
                <div className="glass-card stat-item" style={{ borderTop: '4px solid var(--secondary)' }}>
                    <span className="stat-value">{stats.total_users}</span>
                    <span className="stat-label">{t('adminTotalUsers')}</span>
                </div>
                <div className="glass-card stat-item" style={{ borderTop: '4px solid #ffbb00' }}>
                    <span className="stat-value">{stats.flagged_count}</span>
                    <span className="stat-label">{t('adminPendingReviews')}</span>
                </div>
            </div>

            <div style={{ marginTop: '3rem', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                <div className="glass-card">
                    <h2 style={{ color: '#ff4444' }}>{t('adminFlagged')}</h2>
                    {flagged.length === 0 ? (
                        <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>{t('adminNone')}</p>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', color: 'var(--text-muted)', borderBottom: '1px solid var(--glass-border)' }}>
                                    <th style={{ padding: '1rem' }}>{t('adminUser')}</th>
                                    <th style={{ padding: '1rem' }}>{t('adminActivity')}</th>
                                    <th style={{ padding: '1rem' }}>{t('adminFlagReason')}</th>
                                    <th style={{ padding: '1rem' }}>{t('adminStatus')}</th>
                                    <th style={{ padding: '1rem' }}>{t('adminAction')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {flagged.map(act => (
                                    <tr key={act.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                        <td style={{ padding: '1rem' }}>{act.username}</td>
                                        <td style={{ padding: '1rem' }}>{act.activity_type} ({act.value})</td>
                                        <td style={{ padding: '1rem', color: '#ff8888', fontSize: '0.85rem' }}>{act.flag_reason}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                display: 'inline-block', padding: '0.25rem 0.6rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600,
                                                background: act.review_status === 'approved' ? 'rgba(0,255,136,0.15)' : act.review_status === 'rejected' ? 'rgba(255,68,68,0.15)' : 'rgba(255,187,0,0.15)',
                                                color: act.review_status === 'approved' ? 'var(--primary)' : act.review_status === 'rejected' ? '#ff4444' : '#ffbb00'
                                            }}>
                                                {act.review_status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            {act.review_status === 'pending' ? (
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button
                                                        disabled={reviewing === act.id}
                                                        onClick={() => handleReview(act.id, 'approve')}
                                                        style={{ background: 'var(--primary)', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', color: '#000', fontWeight: 600 }}
                                                    >
                                                        {reviewing === act.id ? '...' : t('adminApprove')}
                                                    </button>
                                                    <button
                                                        disabled={reviewing === act.id}
                                                        onClick={() => handleReview(act.id, 'reject')}
                                                        style={{ background: '#ff4444', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', color: '#fff', fontWeight: 600 }}
                                                    >
                                                        {reviewing === act.id ? '...' : t('adminReject')}
                                                    </button>
                                                </div>
                                            ) : (
                                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('adminReviewed')}</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="glass-card">
                    <h2>{t('adminDistribution')}</h2>
                    <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                                <span>{t('adminRenewable')}</span>
                                <span style={{ fontWeight: 600 }}>{energyPct}%</span>
                            </div>
                            <div style={{ height: '8px', background: 'var(--glass)', borderRadius: '4px' }}>
                                <div style={{ width: `${energyPct}%`, height: '100%', background: 'var(--secondary)', borderRadius: '4px', transition: 'width 1s ease' }}></div>
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                                <span>{t('adminTransport')}</span>
                                <span style={{ fontWeight: 600 }}>{transportPct}%</span>
                            </div>
                            <div style={{ height: '8px', background: 'var(--glass)', borderRadius: '4px' }}>
                                <div style={{ width: `${transportPct}%`, height: '100%', background: 'var(--primary)', borderRadius: '4px', transition: 'width 1s ease' }}></div>
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                                <span>{t('adminWaste')}</span>
                                <span style={{ fontWeight: 600 }}>{recyclePct}%</span>
                            </div>
                            <div style={{ height: '8px', background: 'var(--glass)', borderRadius: '4px' }}>
                                <div style={{ width: `${recyclePct}%`, height: '100%', background: '#ffbb00', borderRadius: '4px', transition: 'width 1s ease' }}></div>
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                        <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>{t('adminPlatformSummary')}</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-muted)' }}>{t('adminTotalListings')}</span>
                                <span style={{ fontWeight: 600 }}>{stats.total_listings}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-muted)' }}>{t('adminTransactions')}</span>
                                <span style={{ fontWeight: 600 }}>{stats.total_transactions}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-muted)' }}>{t('adminCreditsIssued')}</span>
                                <span style={{ fontWeight: 600 }}>{stats.total_credits_issued}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
