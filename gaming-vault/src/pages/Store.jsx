
import React, { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getGames } from '../services/gameService';
import Hero from '../components/Hero';
import { Star, ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';
import '../styles/glass.css';

const Store = () => {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q')?.toLowerCase() || '';

    const filteredGames = useMemo(() => {
        if (!query) return games;
        return games.filter(game =>
            (game.title?.toLowerCase() || '').includes(query) ||
            (game.description?.toLowerCase() || '').includes(query) ||
            (game.genre || []).some(g => (g?.toLowerCase() || '').includes(query))
        );
    }, [games, query]);

    useEffect(() => {
        getGames().then(data => {
            setGames(data);
            setLoading(false);
        });
    }, []);

    return (
        <div>
            <Hero />

            <section style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
                <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>
                    {query ? `Search Results for "${query}"` : 'Featured Games'}
                </h2>
                {query && <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Found {filteredGames.length} game(s)</p>}

                {loading ? (
                    <div style={{ color: 'white', textAlign: 'center' }}>Loading the vault...</div>
                ) : filteredGames.length === 0 ? (
                    <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
                        No games found matching your search.
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '2rem'
                    }}>
                        {filteredGames.map((game, index) => (
                            <motion.div
                                key={game.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="glass-panel"
                                style={{
                                    padding: '0',
                                    overflow: 'hidden',
                                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                                    cursor: 'pointer'
                                }}
                                whileHover={{ scale: 1.03, boxShadow: '0 10px 30px rgba(0, 255, 255, 0.2)' }}
                            >
                                <Link to={`/game/${game.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                                    <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                                        <img
                                            src={game.image}
                                            alt={game.title}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                const seed = (game.title || 'game').toLowerCase().replace(/[^a-z0-9]+/g, '-');
                                                e.currentTarget.src = `https://picsum.photos/seed/${seed}/800/450`;
                                            }}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                        <div style={{
                                            position: 'absolute',
                                            top: '10px',
                                            right: '10px',
                                            background: 'rgba(0,0,0,0.7)',
                                            padding: '5px 10px',
                                            borderRadius: '15px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            backdropFilter: 'blur(5px)'
                                        }}>
                                            <Star size={14} color="#ffd700" fill="#ffd700" />
                                            <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>{game.rating}</span>
                                        </div>
                                    </div>

                                    <div style={{ padding: '1.5rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                            <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{game.title}</h3>
                                            <span style={{
                                                background: 'var(--gradient-main)',
                                                WebkitBackgroundClip: 'text',
                                                WebkitTextFillColor: 'transparent',
                                                fontWeight: 'bold',
                                                fontSize: '1.1rem'
                                            }}>
                                                ₹{Math.round(game.price * 83)}
                                            </span>
                                        </div>

                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem', height: '40px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {game.description}
                                        </p>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '4px' }}>
                                                {game.genre}
                                            </span>
                                            <button className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                                                View
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Store;
