import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { CompanyStats } from '../types';
import { useLang } from '../LanguageContext';

interface Props {
    username: string;
    addToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const CompanyDashboard = ({ username, addToast }: Props) => {
    const { t } = useLang();
    const [data, setData] = useState<CompanyStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.getCompanyStats(username);
                setData(res);
            } catch (e: unknown) {
                addToast(e instanceof Error ? e.message : t('companyLoadFailed'), 'error');
            } finally { setLoading(false); }
        };
        fetchData();
    }, [username]);

    const handleDownloadReport = () => {
        addToast(t('companyESGToast'), 'success');
    };

    if (loading) return <div className="page-loader"><div className="spinner"></div><p>{t('companyLoading')}</p></div>;
    if (!data) return <div className="page-loader"><p>{t('companyLoadError')}</p></div>;

    const treesSponsored = (data.total_offset * 45).toFixed(0);
    const complianceScore = Math.min(95, Math.round(50 + data.total_offset * 3));

    return (
        <div style={{ padding: '2rem' }}>
            <header style={{ marginBottom: '3rem' }}>
                <h1 className="glowing-text" style={{ fontSize: '2.5rem', fontWeight: 900 }}>{t('companyTitle')}</h1>
                <p style={{ color: 'var(--text-muted)' }}>{t('companySubtitle')} <strong style={{ color: 'var(--secondary)' }}>{data.username}</strong></p>
            </header>

            <div className="stats-grid">
                <div className="glass-card company-variant stat-item">
                    <span className="stat-value">{data.total_offset} TCO₂</span>
                    <span className="stat-label">{t('companyTotalOffset')}</span>
                </div>
                <div className="glass-card company-variant stat-item">
                    <span className="stat-value">{data.credits_held}</span>
                    <span className="stat-label">{t('companyCreditsHeld')}</span>
                </div>
                <div className="glass-card company-variant stat-item">
                    <span className="stat-value">{treesSponsored}</span>
                    <span className="stat-label">{t('companyTreesSponsored')}</span>
                </div>
                <div className="glass-card company-variant stat-item">
                    <span className="stat-value">${data.total_spent.toLocaleString()}</span>
                    <span className="stat-label">{t('companyTotalInvested')}</span>
                </div>
            </div>

            <div style={{ marginTop: '3rem', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                <div className="glass-card">
                    <h2>{t('companyPurchaseHistory')}</h2>
                    {data.recent_purchases.length === 0 ? (
                        <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>{t('companyNoPurchases')}</p>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', color: 'var(--text-muted)', borderBottom: '1px solid var(--glass-border)' }}>
                                    <th style={{ padding: '1rem' }}>{t('companySource')}</th>
                                    <th style={{ padding: '1rem' }}>{t('companyAmount')}</th>
                                    <th style={{ padding: '1rem' }}>{t('companyCost')}</th>
                                    <th style={{ padding: '1rem' }}>{t('companyDate')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.recent_purchases.map(p => (
                                    <tr key={p.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                        <td style={{ padding: '1rem' }}>{p.seller}</td>
                                        <td style={{ padding: '1rem' }}>{p.amount} {t('companyCreditsUnit')}</td>
                                        <td style={{ padding: '1rem', color: 'var(--secondary)', fontWeight: 'bold' }}>${p.total_price}</td>
                                        <td style={{ padding: '1rem' }}>{new Date(p.timestamp).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="glass-card company-variant">
                    <h2>{t('companyESG')}</h2>
                    <p style={{ margin: '1rem 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        {t('companyESGDesc')}
                    </p>
                    <button className="btn-primary" style={{ width: '100%', marginBottom: '1.5rem', background: 'var(--secondary)', color: '#000' }} onClick={handleDownloadReport}>
                        {t('companyDownload')}
                    </button>

                    <div style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.3)', borderRadius: '15px', border: '1px solid var(--glass-border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <span style={{ fontWeight: 600 }}>{t('companyCompliance')}</span>
                            <span style={{ color: 'var(--secondary)', fontWeight: 800 }}>{complianceScore}/100</span>
                        </div>
                        <div style={{ height: '10px', background: 'var(--glass)', borderRadius: '5px', overflow: 'hidden' }}>
                            <div style={{ width: `${complianceScore}%`, height: '100%', background: 'var(--secondary)', boxShadow: '0 0 10px var(--secondary)', borderRadius: '5px', transition: 'width 1s ease' }}></div>
                        </div>
                        <p style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {t('companyTop10')}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompanyDashboard;
