import React, { useState } from 'react';
import { REAL_GAMES } from '../data/gameData';
import { ArrowLeftRight, Check, X, Shield, Star, HardDrive, Cpu, Gamepad2 } from 'lucide-react';
import { motion } from 'framer-motion';

const GameCompare = () => {
    const [game1Id, setGame1Id] = useState(REAL_GAMES[0]?.id || 1);
    const [game2Id, setGame2Id] = useState(REAL_GAMES[1]?.id || 2);

    const game1 = REAL_GAMES.find((g) => g.id === parseInt(game1Id)) || REAL_GAMES[0];
    const game2 = REAL_GAMES.find((g) => g.id === parseInt(game2Id)) || REAL_GAMES[1];

    return (
        <div style={{ padding: '40px 24px', maxWidth: '1200px', margin: '0 auto', color: '#fff' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '2.5rem', margin: '0 0 10px 0', background: 'linear-gradient(135deg, #00ffff, #7000ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    GAME COMPARISON STUDIO
                </h1>
                <p style={{ color: '#aaa', fontSize: '1rem' }}>Compare specifications, graphics, storage, ratings, and features side by side.</p>
            </div>

            {/* Selectors */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 1fr', gap: '20px', alignItems: 'center', marginBottom: '32px' }}>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(0,255,204,0.3)' }}>
                    <label style={{ display: 'block', color: '#00ffcc', fontSize: '0.8rem', fontWeight: '700', marginBottom: '8px' }}>FIRST GAME</label>
                    <select
                        value={game1Id}
                        onChange={(e) => setGame1Id(e.target.value)}
                        style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', fontSize: '1rem' }}
                    >
                        {REAL_GAMES.map((g) => (
                            <option key={g.id} value={g.id}>{g.title}</option>
                        ))}
                    </select>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'linear-gradient(135deg, #00ffff, #7000ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f172a', fontWeight: '900', boxShadow: '0 0 20px rgba(0,255,204,0.5)' }}>
                        VS
                    </div>
                </div>

                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(112,0,255,0.3)' }}>
                    <label style={{ display: 'block', color: '#d8b4fe', fontSize: '0.8rem', fontWeight: '700', marginBottom: '8px' }}>SECOND GAME</label>
                    <select
                        value={game2Id}
                        onChange={(e) => setGame2Id(e.target.value)}
                        style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', fontSize: '1rem' }}
                    >
                        {REAL_GAMES.map((g) => (
                            <option key={g.id} value={g.id}>{g.title}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Side-by-Side Comparison Table */}
            <div style={{ background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', overflow: 'hidden' }}>
                {/* Headers */}
                <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 1fr', background: 'rgba(0,0,0,0.4)', borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '20px' }}>
                    <div style={{ fontWeight: '700', color: '#aaa', alignSelf: 'center' }}>CRITERIA</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <img src={game1.image} alt={game1.title} style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '12px' }} />
                        <div>
                            <h3 style={{ margin: 0, color: '#00ffcc', fontSize: '1.2rem' }}>{game1.title}</h3>
                            <span style={{ fontSize: '0.85rem', color: '#aaa' }}>{game1.developer}</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <img src={game2.image} alt={game2.title} style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '12px' }} />
                        <div>
                            <h3 style={{ margin: 0, color: '#d8b4fe', fontSize: '1.2rem' }}>{game2.title}</h3>
                            <span style={{ fontSize: '0.85rem', color: '#aaa' }}>{game2.developer}</span>
                        </div>
                    </div>
                </div>

                {/* Rating Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 1fr', padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}>
                    <div style={{ color: '#aaa', fontWeight: '600' }}>User Rating</div>
                    <div style={{ color: '#ffb703', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Star size={18} fill="#ffb703" /> {game1.rating} / 5 ({game1.ratingCount || 1200} reviews)
                    </div>
                    <div style={{ color: '#ffb703', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Star size={18} fill="#ffb703" /> {game2.rating} / 5 ({game2.ratingCount || 950} reviews)
                    </div>
                </div>

                {/* Price Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 1fr', padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ color: '#aaa', fontWeight: '600' }}>Price (INR)</div>
                    <div style={{ color: '#00ffcc', fontWeight: '700', fontSize: '1.1rem' }}>₹{Math.round(game1.price * 80)}</div>
                    <div style={{ color: '#00ffcc', fontWeight: '700', fontSize: '1.1rem' }}>₹{Math.round(game2.price * 80)}</div>
                </div>

                {/* Genre Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 1fr', padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}>
                    <div style={{ color: '#aaa', fontWeight: '600' }}>Genre</div>
                    <div>{Array.isArray(game1.genre) ? game1.genre.join(', ') : game1.genre}</div>
                    <div>{Array.isArray(game2.genre) ? game2.genre.join(', ') : game2.genre}</div>
                </div>

                {/* Storage Size Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 1fr', padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ color: '#aaa', fontWeight: '600' }}>Storage Size</div>
                    <div>{game1.minRequirements?.storage || '120 GB SSD'}</div>
                    <div>{game2.minRequirements?.storage || '85 GB SSD'}</div>
                </div>

                {/* Minimum GPU Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 1fr', padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}>
                    <div style={{ color: '#aaa', fontWeight: '600' }}>Minimum Graphics</div>
                    <div>{game1.minRequirements?.gpu || 'NVIDIA GTX 1060'}</div>
                    <div>{game2.minRequirements?.gpu || 'NVIDIA GTX 1050 Ti'}</div>
                </div>

                {/* Release Date */}
                <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 1fr', padding: '16px 20px' }}>
                    <div style={{ color: '#aaa', fontWeight: '600' }}>Release Date</div>
                    <div>{game1.releaseDate || '2022-10-14'}</div>
                    <div>{game2.releaseDate || '2023-03-20'}</div>
                </div>
            </div>
        </div>
    );
};

export default GameCompare;
