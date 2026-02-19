import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Heart, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';

const Wishlist = () => {
    const { user } = useAuth();
    const [wishlistItems, setWishlistItems] = useState([]);

    useEffect(() => {
        const wishes = localStorage.getItem('wishlisted_games');
        if (wishes) {
            setWishlistItems(JSON.parse(wishes));
        }
    }, []);

    const removeFromWishlist = (gameId) => {
        const updated = wishlistItems.filter(g => g.id !== gameId);
        setWishlistItems(updated);
        localStorage.setItem('wishlisted_games', JSON.stringify(updated));
    };

    const addToCart = (game) => {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const exists = cart.find(item => item.id === game.id);
        if (!exists) {
            cart.push(game);
            localStorage.setItem('cart', JSON.stringify(cart));
            alert('Added to cart!');
        } else {
            alert('Already in cart!');
        }
    };

    return (
        <div>
            <section style={{ padding: '4rem 2rem', maxWidth: '1400px', margin: '0 auto', marginTop: '80px', minHeight: '60vh' }}>
                <h1 className="gradient-text" style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                    ❤️ My Wishlist
                </h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    {user ? `Your saved games, ${user.user_metadata?.full_name || user.email.split('@')[0]}` : 'Sign in to see your wishlist'}
                </p>

                {!user ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Please sign in to manage your wishlist</p>
                        <Link to="/login" className="btn-primary" style={{ textDecoration: 'none', padding: '0.75rem 2rem', display: 'inline-block' }}>
                            Sign In
                        </Link>
                    </div>
                ) : wishlistItems.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                        <Heart size={64} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <p>Your wishlist is empty. Add games to save them for later!</p>
                        <Link to="/" className="btn-primary" style={{ textDecoration: 'none', padding: '0.75rem 2rem', display: 'inline-block', marginTop: '1rem' }}>
                            Browse Store
                        </Link>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '2rem'
                    }}>
                        {wishlistItems.map((game, index) => (
                            <motion.div
                                key={game.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="glass-card"
                                style={{
                                    padding: '1rem',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '1rem'
                                }}
                            >
                                <Link to={`/game/${game.id}`}>
                                    <img
                                        src={game.image}
                                        alt={game.title}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            const seed = (game.title || 'game').toLowerCase().replace(/[^a-z0-9]+/g, '-');
                                            e.currentTarget.src = `https://picsum.photos/seed/${seed}/800/450`;
                                        }}
                                        style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: '8px' }}
                                    />
                                </Link>

                                <h3 style={{ margin: '0', fontSize: '1.1rem' }}>{game.title}</h3>

                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: '1.3rem', fontWeight: 'bold', background: 'var(--gradient-main)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                        ₹{Math.round(game.price * 83)}
                                    </span>
                                    {game.discount > 0 && (
                                        <span style={{ background: 'var(--accent-secondary)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                                            Save {game.discount}%
                                        </span>
                                    )}
                                </div>

                                <div style={{ display: 'flex', gap: '0.75rem' }}>
                                    <button
                                        onClick={() => addToCart(game)}
                                        className="btn-primary"
                                        style={{ flex: 1, padding: '0.6rem', fontSize: '0.95rem', border: 'none' }}
                                    >
                                        Add to Cart
                                    </button>
                                    <button
                                        onClick={() => removeFromWishlist(game.id)}
                                        style={{
                                            flex: 1,
                                            padding: '0.6rem',
                                            background: 'rgba(255, 0, 0, 0.1)',
                                            border: 'none',
                                            color: '#ff6b6b',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseOver={(e) => e.target.style.background = 'rgba(255, 0, 0, 0.2)'}
                                        onMouseOut={(e) => e.target.style.background = 'rgba(255, 0, 0, 0.1)'}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Wishlist;
