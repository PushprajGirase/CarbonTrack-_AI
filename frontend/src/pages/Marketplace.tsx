import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Listing } from '../types';
import { useLang } from '../LanguageContext';

interface Props {
    username: string;
    addToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const Marketplace = ({ username, addToast }: Props) => {
    const { t } = useLang();
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [showSellModal, setShowSellModal] = useState(false);
    const [sellAmount, setSellAmount] = useState('');
    const [sellPrice, setSellPrice] = useState('25.00');
    const [isListing, setIsListing] = useState(false);
    const [buyingId, setBuyingId] = useState<number | null>(null);

    const fetchListings = async () => {
        try {
            const res = await api.getListings();
            setListings(res);
        } catch (e: unknown) {
            addToast(e instanceof Error ? e.message : t('marketLoadFailed'), 'error');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchListings(); }, []);

    const handleBuy = async (listingId: number) => {
        setBuyingId(listingId);
        try {
            const res = await api.buyCredits(listingId, username);
            addToast(`${t('marketPurchased')} ${res.transaction.amount} ${t('marketCreditsFor')} $${res.transaction.total_price}!`);
            fetchListings();
        } catch (e: unknown) {
            addToast(e instanceof Error ? e.message : t('marketPurchaseFailed'), 'error');
        } finally { setBuyingId(null); }
    };

    const handleSell = async () => {
        const amount = parseFloat(sellAmount);
        const price = parseFloat(sellPrice);
        if (!sellAmount || isNaN(amount) || amount <= 0) { addToast(t('marketInvalidAmount'), 'error'); return; }
        if (!sellPrice || isNaN(price) || price <= 0) { addToast(t('marketInvalidPrice'), 'error'); return; }
        setIsListing(true);
        try {
            const res = await api.sellCredits(username, amount, price);
            addToast(`${t('marketListed')} ${res.listing.amount} ${t('marketCreditsFor')} $${res.listing.price_per_credit}${t('marketPerCreditShort')}`);
            setSellAmount('');
            setShowSellModal(false);
            fetchListings();
        } catch (e: unknown) {
            addToast(e instanceof Error ? e.message : t('marketListFailed'), 'error');
        } finally { setIsListing(false); }
    };

    if (loading) return <div className="page-loader"><div className="spinner"></div><p>{t('marketLoading')}</p></div>;

    const avgPrice = listings.length > 0
        ? (listings.reduce((sum, l) => sum + l.price_per_credit, 0) / listings.length).toFixed(2)
        : '0.00';
    const totalVolume = listings.reduce((sum, l) => sum + l.amount, 0);

    return (
        <div style={{ padding: '2rem' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '3rem', fontSize: '2.5rem', fontWeight: 900, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {t('marketTitle')}
            </h1>

            {/* Market Stats */}
            <div className="stats-grid" style={{ marginBottom: '3rem' }}>
                <div className="glass-card" style={{ textAlign: 'center' }}>
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase' }}>{t('marketAvgPrice')}</h3>
                    <div className="glowing-text" style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>${avgPrice}</div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{t('marketPerCredit')}</p>
                </div>
                <div className="glass-card" style={{ textAlign: 'center' }}>
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase' }}>{t('marketVolume')}</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{totalVolume.toLocaleString()} <span style={{ fontSize: '1rem' }}>TCO₂</span></div>
                    <p style={{ fontSize: '0.8rem' }}>{t('marketVerified')}</p>
                </div>
                <div className="glass-card" style={{ textAlign: 'center', border: '1px solid var(--secondary)' }}>
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase' }}>{t('marketActiveListings')}</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--secondary)' }}>{listings.length}</div>
                    <p style={{ fontSize: '0.8rem' }}>{t('marketLiveNow')}</p>
                </div>
            </div>

            {/* Listings Grid */}
            {listings.length === 0 ? (
                <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <h2 style={{ color: 'var(--text-muted)' }}>{t('marketNoListings')}</h2>
                    <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>{t('marketFirstListing')}</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
                    {listings.map(listing => (
                        <div key={listing.id} className="glass-card" style={{ position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', top: 0, right: 0, padding: '0.7rem 1.2rem', background: 'var(--accent-gradient)', borderRadius: '0 0 0 20px', color: '#000', fontWeight: 800, fontSize: '0.9rem' }}>
                                {listing.amount} TCO₂
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1rem' }}>
                                <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🏢</div>
                                <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{listing.seller_name}</h3>
                            </div>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
                                {t('marketVerifiedBy')} {new Date(listing.timestamp).toLocaleDateString()}
                            </p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '15px' }}>
                                <div>
                                    <span style={{ fontSize: '1.8rem', fontWeight: 900 }}>${listing.price_per_credit}</span>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}> / Credit</span>
                                </div>
                                <button
                                    className="btn-primary"
                                    disabled={buyingId === listing.id}
                                    onClick={() => handleBuy(listing.id)}
                                >
                                    {buyingId === listing.id ? t('marketBuying') : t('marketBuyNow')}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Sell Modal */}
            {showSellModal && (
                <div className="modal-overlay" onClick={() => setShowSellModal(false)}>
                    <div className="glass-card" style={{ maxWidth: '400px', width: '90%' }} onClick={e => e.stopPropagation()}>
                        <h2 className="glowing-text">{t('marketListTitle')}</h2>
                        <p style={{ margin: '1rem 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            {t('marketListDesc')}
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', marginTop: '1.5rem' }}>
                            <div className="form-group">
                                <label>{t('marketAmountLabel')}</label>
                                <input type="number" placeholder={t('marketAmountPlaceholder')} value={sellAmount} onChange={e => setSellAmount(e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label>{t('marketPriceLabel')}</label>
                                <input type="number" value={sellPrice} onChange={e => setSellPrice(e.target.value)} />
                            </div>
                            <button
                                className={`btn-primary ${isListing ? 'pulse-primary' : ''}`}
                                disabled={isListing || !sellAmount}
                                onClick={handleSell}
                            >
                                {isListing ? t('marketVerifyProgress') : t('marketConfirm')}
                            </button>
                            <button
                                onClick={() => setShowSellModal(false)}
                                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem' }}
                            >{t('marketCancel')}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Sell CTA */}
            <div className="glass-card" style={{ marginTop: '4rem', textAlign: 'center', border: '1px dashed var(--glass-border)' }}>
                <h2>{t('marketSellCredits')}</h2>
                <p style={{ margin: '1rem 0', color: 'var(--text-muted)' }}>{t('marketSellDesc')}</p>
                <button onClick={() => setShowSellModal(true)} className="btn-primary" style={{ background: 'transparent', border: '2px solid var(--primary)', color: 'var(--primary)' }}>
                    {t('marketCreateListing')}
                </button>
            </div>
        </div>
    );
};

export default Marketplace;
