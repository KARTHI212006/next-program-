import React, { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getGames } from '../services/gameService';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

const HotDeals = () => {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();

    const filteredGames = useMemo(() => {
        return games.filter(game => game.discount && game.discount > 0);
    }, [games]);

    useEffect(() => {
        getGames().then(data => {
            setGames(data);
            setLoading(false);
        });
    }, []);

    return (
        <div>
            <section style={{ padding: '4rem 2rem', maxWidth: '1400px', margin: '0 auto', marginTop: '80px' }}>
                <h1 className="gradient-text" style={{ fontSize: '3rem', marginBottom: '1rem', textAlign: 'center' }}>
                    🔥 Hot Deals
                </h1>
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '2rem', fontSize: '1.1rem' }}>
                    Limited time offers on your favorite games
                </p>

                {loading ? (
                    <div style={{ color: 'white', textAlign: 'center' }}>Loading deals...</div>
                ) : filteredGames.length === 0 ? (
                    <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
                        No discounted games available right now.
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
                                            left: '10px',
                                            background: 'rgba(255, 0, 0, 0.8)',
                                            padding: '8px 12px',
                                            borderRadius: '8px',
                                            fontSize: '1.1rem',
                                            fontWeight: 'bold',
                                            color: 'white'
                                        }}>
                                            -{game.discount}%
                                        </div>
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
                                        <h3 style={{ fontSize: '1.1rem', margin: '0 0 0.5rem 0' }}>{game.title}</h3>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem', height: '35px', overflow: 'hidden' }}>
                                            {game.description}
                                        </p>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
                                            <span style={{
                                                textDecoration: 'line-through',
                                                color: 'var(--text-muted)',
                                                fontSize: '0.9rem'
                                            }}>
                                                ₹{Math.round(game.originalPrice * 83)}
                                            </span>
                                            <span style={{
                                                background: 'var(--gradient-main)',
                                                WebkitBackgroundClip: 'text',
                                                WebkitTextFillColor: 'transparent',
                                                fontWeight: 'bold',
                                                fontSize: '1.2rem'
                                            }}>
                                                ₹{Math.round(game.price * 83)}
                                            </span>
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

export default HotDeals;
