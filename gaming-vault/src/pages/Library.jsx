
import React, { useEffect, useState } from 'react';
import { getLibrary } from '../services/gameService';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

const Library = () => {
    const [library, setLibrary] = useState([]);

    useEffect(() => {
        setLibrary(getLibrary());
    }, []);

    return (
        <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
            <h1 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>My Library</h1>

            {library.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-secondary)' }}>
                    <h2>No games yet</h2>
                    <p>Go to the store to add some games to your vault.</p>
                    <Link to="/" className="btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
                        Browse Store
                    </Link>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                    gap: '2rem'
                }}>
                    {library.map((game, index) => (
                        <motion.div
                            key={game.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="glass-panel"
                            style={{
                                padding: '0',
                                overflow: 'hidden',
                                position: 'relative',
                                group: 'card'
                            }}
                        >
                            <img
                                src={game.image}
                                alt={game.title}
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    const seed = (game.title || 'game').toLowerCase().replace(/[^a-z0-9]+/g, '-');
                                    e.currentTarget.src = `https://picsum.photos/seed/${seed}/800/450`;
                                }}
                                style={{ width: '100%', height: '350px', objectFit: 'cover' }}
                            />

                            <div style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                width: '100%',
                                padding: '1rem',
                                background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)'
                            }}>
                                <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{game.title}</h3>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '5px' }}>
                                    {game.playTime || '0 hrs'} played
                                </div>
                            </div>

                            <div style={{
                                position: 'absolute',
                                top: '0',
                                left: '0',
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'rgba(0,0,0,0.5)',
                                opacity: 0,
                                transition: 'opacity 0.3s',
                                cursor: 'pointer'
                            }}
                                onMouseOver={(e) => e.target.style.opacity = 1}
                                onMouseOut={(e) => e.target.style.opacity = 0}
                            >
                                <button className="btn-primary" style={{ borderRadius: '50%', width: '60px', height: '60px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Play fill="white" size={24} style={{ marginLeft: '4px' }} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Library;
