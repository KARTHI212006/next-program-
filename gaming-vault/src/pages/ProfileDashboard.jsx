import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserRewards, addCoins } from '../services/rewardService';
import { getLibrary } from '../services/gameService';
import { User, Trophy, Coins, Zap, ShieldCheck, Download, Gamepad2, ShoppingBag, Award, Star, Edit3, Check, FileText, Sparkles, Copy, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ProfileDashboard = () => {
    const { user } = useAuth();
    const [rewards, setRewards] = useState(getUserRewards());
    const [library, setLibrary] = useState([]);
    const [activeTab, setActiveTab] = useState('badges'); // 'badges' | 'library' | 'history'
    const [isEditing, setIsEditing] = useState(false);
    const [displayName, setDisplayName] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');
    const [copiedId, setCopiedId] = useState(false);

    // Dynamic User Identification
    const userId = user?.id || 'nxt-gamer-7749';
    const userEmail = user?.email || 'gamer@nxtstore.com';
    const initialName = user?.user_metadata?.username || user?.username || 'ProGamerX';
    const initialAvatar = user?.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80';

    useEffect(() => {
        getLibrary().then(setLibrary);
        setRewards(getUserRewards());
        setDisplayName(initialName);
        setAvatarUrl(initialAvatar);
    }, [user]);

    const handleSaveProfile = () => {
        const updatedUser = {
            ...user,
            username: displayName,
            user_metadata: { ...(user?.user_metadata || {}), username: displayName, avatar_url: avatarUrl }
        };
        localStorage.setItem('gaming-vault-current-user', JSON.stringify(updatedUser));
        setIsEditing(false);
        alert('Profile details updated successfully!');
    };

    const handleCopyId = () => {
        navigator.clipboard.writeText(`NXT-${userId.slice(0, 8).toUpperCase()}`);
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 2000);
    };

    return (
        <div style={{ padding: '40px 24px', maxWidth: '1150px', margin: '0 auto', color: '#fff' }}>
            {/* User Hero Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                    padding: '32px',
                    background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(112, 0, 255, 0.3))',
                    border: '1px solid rgba(0, 255, 204, 0.4)',
                    borderRadius: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '24px',
                    marginBottom: '32px',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.8), 0 0 30px rgba(0,255,204,0.15)'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    {/* Avatar & Level Tag */}
                    <div style={{ position: 'relative' }}>
                        <img
                            src={avatarUrl}
                            alt="Profile Avatar"
                            style={{ width: '96px', height: '96px', borderRadius: '50%', border: '3px solid #00ffcc', objectFit: 'cover', boxShadow: '0 0 20px rgba(0,255,204,0.4)' }}
                        />
                        <span style={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            background: '#00ffcc',
                            color: '#0f172a',
                            fontWeight: '900',
                            fontSize: '0.78rem',
                            padding: '3px 10px',
                            borderRadius: '12px',
                            fontFamily: 'Orbitron, sans-serif'
                        }}>
                            LVL {rewards.level || 3}
                        </span>
                    </div>

                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <h2 style={{ margin: 0, fontSize: '2rem', fontFamily: 'Orbitron, sans-serif', color: '#fff' }}>{displayName}</h2>
                            <button
                                onClick={() => setIsEditing(!isEditing)}
                                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#00ffcc', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}
                            >
                                <Edit3 size={16} />
                            </button>
                        </div>

                        {/* User Identifier Tag */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                            <span style={{ color: '#aaa', fontSize: '0.85rem' }}>{userEmail}</span>
                            <span style={{ color: '#64748b' }}>•</span>
                            <button
                                onClick={handleCopyId}
                                style={{ background: 'rgba(0,255,204,0.1)', border: '1px solid rgba(0,255,204,0.3)', color: '#00ffcc', padding: '2px 8px', borderRadius: '6px', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                                <Key size={12} /> NXT-{userId.slice(0, 8).toUpperCase()} {copiedId ? '✓ Copied' : <Copy size={10} />}
                            </button>
                        </div>

                        <div style={{ display: 'flex', gap: '18px', marginTop: '12px' }}>
                            <span style={{ color: '#00ffcc', fontWeight: '700', fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Coins size={18} /> {rewards.coins || 450} NXT Coins
                            </span>
                            <span style={{ color: '#d8b4fe', fontWeight: '700', fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Zap size={18} /> {rewards.xp || 1250} XP
                            </span>
                        </div>
                    </div>
                </div>

                {/* Level Progress Bar */}
                <div style={{ minWidth: '220px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#aaa', marginBottom: '6px' }}>
                        <span>Level {rewards.level || 3} Progress</span>
                        <span>{rewards.xp % 500} / 500 XP</span>
                    </div>
                    <div style={{ width: '100%', height: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px', overflow: 'hidden' }}>
                        <div style={{ width: `${((rewards.xp % 500) / 500) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #7000ff, #00ffff)' }} />
                    </div>
                </div>
            </motion.div>

            {/* Profile Edit Drawer */}
            {isEditing && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.9)', borderRadius: '16px', border: '1px solid rgba(0, 255, 204, 0.3)', marginBottom: '32px' }}>
                    <h4 style={{ color: '#00ffcc', margin: '0 0 12px 0' }}>Edit Gamer Profile</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div>
                            <label style={{ display: 'block', color: '#aaa', fontSize: '0.8rem', marginBottom: '4px' }}>Gamer Handle:</label>
                            <input
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', outline: 'none' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', color: '#aaa', fontSize: '0.8rem', marginBottom: '4px' }}>Avatar Image URL:</label>
                            <input
                                type="text"
                                value={avatarUrl}
                                onChange={(e) => setAvatarUrl(e.target.value)}
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', outline: 'none' }}
                            />
                        </div>
                    </div>
                    <button
                        onClick={handleSaveProfile}
                        style={{ padding: '10px 20px', borderRadius: '10px', background: 'linear-gradient(135deg, #00ffff, #7000ff)', border: 'none', color: '#0f172a', fontWeight: '900', cursor: 'pointer' }}
                    >
                        Save Changes
                    </button>
                </motion.div>
            )}

            {/* Navigation Tabs */}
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
