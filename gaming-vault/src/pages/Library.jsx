import React, { useEffect, useState } from 'react';
import { getLibrary } from '../services/gameService';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Library = () => {
    const [library, setLibrary] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user, loading: authLoading } = useAuth();

    useEffect(() => {
        const fetchLibrary = async () => {
            if (user) {
                setLoading(true);
                try {
                    const data = await getLibrary();
                    setLibrary(data || []);
                } catch (error) {
                    console.error("Error loading library:", error);
                } finally {
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        };

        if (!authLoading) {
            fetchLibrary();
        }
    }, [user, authLoading]);

    if (authLoading || (loading && user)) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', color: 'var(--text-secondary)' }}>
            <div className="loader">Loading your vault...</div>
        </div>
    );

    if (!user) return (
        <div style={{ padding: '4rem 2rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '3rem' }}>
                <LogIn size={48} color="var(--accent-primary)" style={{ marginBottom: '1.5rem' }} />
                <h2 style={{ marginBottom: '1rem' }}>Login to View Library</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    You need to be signed in to access your digital collection and play your games.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <Link to="/login" className="btn-primary">Sign In</Link>
                    <Link to="/register" className="btn-glass">Create Account</Link>
                </div>
            </div>
        </div>
    );

    return (
        <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
                <div>
                    <h1 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>My Library</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>{library.length} games owned</p>
                </div>
                {library.length > 0 && (
                    <Link to="/" className="btn-glass" style={{ marginBottom: '0.5rem' }}>Browse More</Link>
                )}
            </div>

            {library.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px dashed var(--glass-border)' }}>
                    <h2 style={{ marginBottom: '1rem' }}>Your vault is empty</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem' }}>Start building your collection today.</p>
                    <Link to="/" className="btn-primary">
                        Browse the Store
                    </Link>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '2rem'
                }}>
                    {library.map((game, index) => (
                        <motion.div
                            key={game.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="glass-panel"
                            style={{
                                padding: '0',
                                overflow: 'hidden',
                                position: 'relative',
                                cursor: 'default'
                            }}
                        >
                            <div style={{ position: 'relative', height: '380px', overflow: 'hidden' }}>
                                <img
                                    src={game.image}
                                    alt={game.title}
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        const seed = (game.title || 'game').toLowerCase().replace(/[^a-z0-9]+/g, '-');
                                        e.currentTarget.src = `https://picsum.photos/seed/${seed}/800/450`;
                                    }}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                                    className="library-card-img"
                                />

                                {/* Overlay on Hover */}
                                <div style={{
                                    position: 'absolute',
                                    inset: 0,
                                    background: 'rgba(0,0,0,0.6)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    opacity: 0,
                                    transition: 'opacity 0.3s ease',
                                    backdropFilter: 'blur(4px)'
                                }}
                                    className="library-card-overlay"
                                >
                                    <button className="btn-primary" style={{ borderRadius: '50%', width: '64px', height: '64px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(0, 240, 255, 0.4)' }}>
                                        <Play fill="black" size={28} style={{ marginLeft: '4px' }} />
                                    </button>
                                </div>
                            </div>

                            <div style={{
                                padding: '1.25rem',
                                background: 'linear-gradient(to bottom, rgba(255,255,255,0.05), transparent)'
                            }}>
                                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>{game.title}</h3>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        Played: {game.playTime || '0h'}
                                    </span>
                                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--accent-primary)', fontWeight: 'bold' }}>
                                        Ready to play
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            <style>{`
                .library-card-img:hover { transform: scale(1.05); }
                .glass-panel:hover .library-card-overlay { opacity: 1 !important; }
            `}</style>
        </div>
    );
};

export default Library;
