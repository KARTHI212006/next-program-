import React, { useState } from 'react';
import { Users, UserPlus, Gift, MessageSquare, Circle, CheckCircle, Search } from 'lucide-react';
import { REAL_GAMES } from '../data/gameData';

const Friends = () => {
    const [friends, setFriends] = useState([
        { id: 1, name: 'VortexGamer', tag: '#1042', status: 'online', game: 'Red Dead Redemption 2', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80' },
        { id: 2, name: 'CyberQueen', tag: '#9921', status: 'in-game', game: 'Cyberpunk 2077', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80' },
        { id: 3, name: 'NightStalker', tag: '#4410', status: 'offline', game: 'Last seen 2h ago', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80' }
    ]);

    const [showGiftModal, setShowGiftModal] = useState(false);
    const [selectedFriend, setSelectedFriend] = useState(null);
    const [selectedGameId, setSelectedGameId] = useState(REAL_GAMES[0]?.id);
    const [giftSuccess, setGiftSuccess] = useState(false);

    const handleGiftSubmit = () => {
        setGiftSuccess(true);
        setTimeout(() => {
            setGiftSuccess(false);
            setShowGiftModal(false);
        }, 2000);
    };

    return (
        <div style={{ padding: '40px 24px', maxWidth: '1100px', margin: '0 auto', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div>
                    <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '2.2rem', margin: 0, background: 'linear-gradient(135deg, #00ffff, #7000ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        FRIENDS & SQUAD HUB
                    </h1>
                    <p style={{ color: '#aaa', margin: '4px 0 0 0' }}>Connect with fellow gamers, check live playing status, & gift titles.</p>
                </div>
                <button style={{ padding: '12px 20px', borderRadius: '12px', background: 'linear-gradient(135deg, #00ffff, #7000ff)', border: 'none', color: '#0f172a', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <UserPlus size={18} /> Add Friend
                </button>
            </div>

            {/* Friends Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                {friends.map((f) => (
                    <div key={f.id} style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '18px', border: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div style={{ position: 'relative' }}>
                                <img src={f.avatar} alt={f.name} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                                <div style={{
                                    position: 'absolute',
                                    bottom: 0,
                                    right: 0,
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    background: f.status === 'online' ? '#00ff88' : f.status === 'in-game' ? '#00ffff' : '#64748b',
                                    border: '2px solid #0f172a'
                                }} />
                            </div>
                            <div>
                                <div style={{ fontWeight: '700', fontSize: '1rem', color: '#fff' }}>
                                    {f.name} <span style={{ color: '#64748b', fontSize: '0.8rem' }}>{f.tag}</span>
                                </div>
                                <div style={{ fontSize: '0.78rem', color: f.status === 'in-game' ? '#00ffff' : '#aaa' }}>
                                    {f.status === 'in-game' ? `Playing ${f.game}` : f.game}
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                setSelectedFriend(f);
                                setShowGiftModal(true);
                            }}
                            style={{
                                padding: '8px 12px',
                                borderRadius: '10px',
                                background: 'rgba(0,255,204,0.15)',
                                border: '1px solid #00ffcc',
                                color: '#00ffcc',
                                cursor: 'pointer',
                                fontSize: '0.8rem',
                                fontWeight: '700',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <Gift size={14} /> Gift Game
                        </button>
                    </div>
                ))}
            </div>

            {/* Gift Modal */}
            {showGiftModal && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ width: '100%', maxWidth: '420px', background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(0, 255, 204, 0.4)', borderRadius: '20px', padding: '24px' }}>
                        <h3 style={{ color: '#fff', margin: '0 0 12px 0' }}>Gift a Game to {selectedFriend?.name}</h3>
                        {giftSuccess ? (
                            <div style={{ textAlign: 'center', padding: '20px', color: '#00ff88', fontWeight: '700' }}>
                                <CheckCircle size={40} style={{ marginBottom: '10px' }} />
                                Gift sent successfully to {selectedFriend?.name}!
                            </div>
                        ) : (
                            <>
                                <label style={{ display: 'block', color: '#aaa', fontSize: '0.85rem', marginBottom: '8px' }}>Select Title to Gift:</label>
                                <select
                                    value={selectedGameId}
                                    onChange={(e) => setSelectedGameId(e.target.value)}
                                    style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', marginBottom: '20px' }}
                                >
                                    {REAL_GAMES.map((g) => (
                                        <option key={g.id} value={g.id}>{g.title} (₹{Math.round(g.price * 80)})</option>
                                    ))}
                                </select>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={() => setShowGiftModal(false)} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff' }}>Cancel</button>
                                    <button onClick={handleGiftSubmit} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: 'linear-gradient(135deg, #00ffff, #7000ff)', border: 'none', color: '#0f172a', fontWeight: '900' }}>Send Gift</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Friends;
