import React, { useState, useEffect } from 'react';
import { getUserRewards } from '../services/rewardService';
import { getLibrary } from '../services/gameService';
import { Trophy, Coins, Zap, ShieldCheck, Download, Gamepad2, ShoppingBag, Award, Star } from 'lucide-react';
import { motion } from 'framer-motion';

const ProfileDashboard = () => {
    const [rewards, setRewards] = useState(getUserRewards());
    const [library, setLibrary] = useState([]);
    const [activeTab, setActiveTab] = useState('badges'); // 'badges' | 'library' | 'history'

    useEffect(() => {
        getLibrary().then(setLibrary);
        setRewards(getUserRewards());
    }, []);

    return (
        <div style={{ padding: '40px 24px', maxWidth: '1100px', margin: '0 auto', color: '#fff' }}>
            {/* User Hero Banner */}
            <div style={{
                padding: '32px',
                background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(112, 0, 255, 0.3))',
                border: '1px solid rgba(0, 255, 204, 0.3)',
                borderRadius: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '32px',
                boxShadow: '0 20px 50px rgba(0,0,0,0.6)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ position: 'relative' }}>
                        <img
                            src="https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80"
                            alt="Profile Avatar"
                            style={{ width: '84px', height: '84px', borderRadius: '50%', border: '3px solid #00ffcc', objectFit: 'cover' }}
                        />
                        <span style={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            background: '#00ffcc',
                            color: '#0f172a',
                            fontWeight: '900',
                            fontSize: '0.75rem',
                            padding: '2px 8px',
                            borderRadius: '10px'
                        }}>
                            LVL {rewards.level || 3}
                        </span>
                    </div>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.8rem', fontFamily: 'Orbitron, sans-serif', color: '#fff' }}>ProGamerX</h2>
                        <span style={{ color: '#aaa', fontSize: '0.85rem' }}>VIP Tier • Joined Jan 2026</span>
                        <div style={{ display: 'flex', gap: '16px', marginTop: '10px' }}>
                            <span style={{ color: '#00ffcc', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Coins size={18} /> {rewards.coins || 450} NXT Coins
                            </span>
                            <span style={{ color: '#d8b4fe', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Zap size={18} /> {rewards.xp || 1250} XP
                            </span>
                        </div>
                    </div>
                </div>

                {/* Level Progress Bar */}
                <div style={{ width: '220px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#aaa', marginBottom: '6px' }}>
                        <span>Level {rewards.level || 3} Progress</span>
                        <span>{rewards.xp % 500} / 500 XP</span>
                    </div>
                    <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px', overflow: 'hidden' }}>
                        <div style={{ width: `${((rewards.xp % 500) / 500) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #7000ff, #00ffff)' }} />
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px' }}>
                <button
                    onClick={() => setActiveTab('badges')}
                    style={{
                        padding: '10px 20px',
                        borderRadius: '10px',
                        background: activeTab === 'badges' ? 'rgba(0, 255, 204, 0.15)' : 'transparent',
                        border: activeTab === 'badges' ? '1px solid #00ffcc' : 'none',
                        color: activeTab === 'badges' ? '#00ffcc' : '#aaa',
                        fontWeight: '700',
                        cursor: 'pointer'
                    }}
                >
                    Achievements & Badges ({rewards.achievements?.filter(a => a.unlocked).length})
                </button>
                <button
                    onClick={() => setActiveTab('library')}
                    style={{
                        padding: '10px 20px',
                        borderRadius: '10px',
                        background: activeTab === 'library' ? 'rgba(0, 255, 204, 0.15)' : 'transparent',
                        border: activeTab === 'library' ? '1px solid #00ffcc' : 'none',
                        color: activeTab === 'library' ? '#00ffcc' : '#aaa',
                        fontWeight: '700',
                        cursor: 'pointer'
                    }}
                >
                    Owned Library ({library.length})
                </button>
            </div>

            {/* Tab Contents */}
            {activeTab === 'badges' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {rewards.achievements?.map((ach) => (
                        <div
                            key={ach.id}
                            style={{
                                padding: '20px',
                                background: ach.unlocked ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.02)',
                                borderRadius: '18px',
                                border: ach.unlocked ? '1px solid rgba(0, 255, 204, 0.3)' : '1px solid rgba(255,255,255,0.05)',
                                opacity: ach.unlocked ? 1 : 0.5
                            }}
                        >
                            <div style={{ fontSize: '1.4rem', marginBottom: '8px' }}>{ach.title}</div>
                            <p style={{ color: '#aaa', fontSize: '0.85rem', margin: '0 0 10px 0' }}>{ach.desc}</p>
                            <span style={{ fontSize: '0.75rem', color: ach.unlocked ? '#00ff88' : '#64748b', fontWeight: '700' }}>
                                {ach.unlocked ? `Unlocked on ${ach.date}` : 'Locked'}
                            </span>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
                    {library.map((g) => (
                        <div key={g.id} style={{ padding: '16px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <img src={g.image} alt={g.title} style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '10px', marginBottom: '12px' }} />
                            <h4 style={{ margin: '0 0 4px 0', color: '#fff' }}>{g.title}</h4>
                            <span style={{ fontSize: '0.8rem', color: '#00ffcc' }}>Ready to play</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProfileDashboard;
