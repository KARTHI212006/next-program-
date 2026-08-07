import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getGames } from '../services/gameService';
import Hero from '../components/Hero';
import GameCard from '../components/GameCard';
import { REAL_GAMES } from '../data/gameData';
import { Zap, Star, Flame, Clock, Sparkles, Filter, Newspaper, Mail, Send, ChevronRight, CheckCircle, Bell } from 'lucide-react';
import { motion } from 'framer-motion';
import '../styles/glass.css';

const Store = () => {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);
    const [notifiedGames, setNotifiedGames] = useState([]);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const query = searchParams.get('q')?.toLowerCase() || '';

    useEffect(() => {
        getGames().then(data => {
            setGames(data);
            setLoading(false);
        });
    }, []);

    const categories = ['All', 'Action', 'Open World', 'RPG', 'Racing', 'Horror', 'Adventure', 'Sci-Fi'];

    const filteredGames = useMemo(() => {
        let result = games;
        if (query) {
            result = result.filter(game =>
                (game.title?.toLowerCase() || '').includes(query) ||
                (game.description?.toLowerCase() || '').includes(query) ||
                (game.genre || []).some(g => (g?.toLowerCase() || '').includes(query))
            );
        }
        if (selectedCategory !== 'All') {
            result = result.filter(game =>
                (game.genre || []).some(g => (g?.toLowerCase() || '') === selectedCategory.toLowerCase())
            );
        }
        return result;
    }, [games, query, selectedCategory]);

    const flashSaleGames = useMemo(() => REAL_GAMES.slice(0, 4), []);
    const topRatedGames = useMemo(() => REAL_GAMES.filter(g => g.rating >= 4.7).slice(0, 4), []);
    const upcomingGames = useMemo(() => [
        { id: 101, title: 'GTA VI', date: 'Fall 2026', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&auto=format&fit=crop&q=80', genre: 'Open World' },
        { id: 102, title: 'The Witcher 4: Polaris', date: 'Q4 2026', image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&auto=format&fit=crop&q=80', genre: 'RPG' },
        { id: 103, title: 'Elder Scrolls VI', date: '2027', image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=500&auto=format&fit=crop&q=80', genre: 'Action RPG' }
    ], []);

    const handleSubscribe = (e) => {
        e.preventDefault();
        if (!newsletterEmail.trim()) return;
        setSubscribed(true);
        setTimeout(() => setSubscribed(false), 4000);
        setNewsletterEmail('');
    };

    const toggleNotify = (gameId) => {
        if (notifiedGames.includes(gameId)) {
            setNotifiedGames(notifiedGames.filter(id => id !== gameId));
        } else {
            setNotifiedGames([...notifiedGames, gameId]);
            alert('You will receive a notification as soon as pre-orders go live!');
        }
    };

    return (
        <div style={{ maxWidth: '1350px', margin: '0 auto', padding: '0 24px 60px 24px', color: '#fff' }}>
            {/* AAA Hero Banner Slider */}
            <Hero />

            {/* ⚡ Flash Sale Section with Countdown */}
            <section style={{ marginBottom: '48px', padding: '28px', background: 'linear-gradient(135deg, rgba(255,0,128,0.15), rgba(112,0,255,0.2))', borderRadius: '24px', border: '1px solid rgba(255,0,128,0.4)', boxShadow: '0 10px 40px rgba(0,0,0,0.6)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
                    <div>
                        <span style={{ color: '#ff0080', fontWeight: '900', fontSize: '0.8rem', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Zap size={16} fill="#ff0080" /> LIMITED TIME OFFER
                        </span>
                        <h2 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.8rem', margin: '4px 0 0 0', color: '#fff' }}>
                            WEEKEND FLASH SALE — UP TO 70% OFF
                        </h2>
                    </div>

                    {/* Countdown Timer */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(0,0,0,0.5)', padding: '10px 18px', borderRadius: '16px', border: '1px solid rgba(255,0,128,0.3)' }}>
                        <Clock size={20} color="#ff0080" />
                        <span style={{ color: '#aaa', fontSize: '0.85rem' }}>Ends In:</span>
                        <span style={{ color: '#ff0080', fontWeight: '900', fontSize: '1.1rem', fontFamily: 'Orbitron, sans-serif' }}>02d : 10h : 45m</span>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
                    {flashSaleGames.map((game) => (
                        <GameCard
                            key={game.id}
                            id={game.id}
                            title={game.title}
                            image={game.image}
                            price={game.price}
                            discount={game.discount || 50}
                            onSelectGame={(g) => navigate(`/game/${g.id}`)}
                        />
                    ))}
                </div>
            </section>

            {/* 🎮 Popular Categories Hub */}
            <section style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '1.3rem', color: '#fff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Filter size={18} color="#00ffcc" /> Popular Game Genres
                    </h3>
                </div>

                <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '10px' }}>
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            style={{
                                whiteSpace: 'nowrap',
                                padding: '10px 20px',
                                borderRadius: '14px',
                                background: selectedCategory === cat ? 'linear-gradient(135deg, #00ffff, #7000ff)' : 'rgba(255,255,255,0.04)',
                                border: selectedCategory === cat ? 'none' : '1px solid rgba(255,255,255,0.1)',
                                color: selectedCategory === cat ? '#0f172a' : '#fff',
                                fontWeight: '700',
                                fontSize: '0.88rem',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </section>

            {/* 🔥 Main Store Catalog Grid */}
            <section style={{ marginBottom: '48px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h2 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.8rem', margin: 0, color: '#fff' }}>
                        {query ? `Search Results for "${query}"` : selectedCategory !== 'All' ? `${selectedCategory} Games` : 'Featured & Trending Games'}
                    </h2>
                    <span style={{ color: '#aaa', fontSize: '0.85rem' }}>Showing {filteredGames.length} titles</span>
                </div>

                {loading ? (
                    <div style={{ color: 'white', textAlign: 'center', padding: '60px' }}>Loading NXT Store catalog...</div>
                ) : filteredGames.length === 0 ? (
                    <div style={{ color: '#aaa', textAlign: 'center', padding: '60px', background: 'rgba(255,255,255,0.02)', borderRadius: '20px' }}>
                        No games found matching your selection. Try clearing filters.
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
                        {filteredGames.map((game) => (
                            <GameCard
                                key={game.id}
                                id={game.id}
                                title={game.title}
                                image={game.image}
                                price={game.price}
                                discount={game.discount}
                                onSelectGame={(g) => navigate(`/game/${g.id}`)}
                            />
                        ))}
                    </div>
                )}
            </section>

            {/* 🤖 AI Recommended For You Strip */}
            <section style={{ marginBottom: '48px', padding: '24px', background: 'rgba(112,0,255,0.12)', borderRadius: '20px', border: '1px solid rgba(112,0,255,0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d8b4fe', fontWeight: '700', fontSize: '0.9rem', marginBottom: '14px' }}>
                    <Sparkles size={18} color="#00ffcc" /> AI ENGINE RECOMMENDATIONS FOR YOU
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                    {topRatedGames.map((g) => (
                        <div
                            key={g.id}
                            onClick={() => navigate(`/game/${g.id}`)}
                            style={{ padding: '12px', background: 'rgba(0,0,0,0.4)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}
                        >
                            <img src={g.image} alt={g.title} style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '10px', marginBottom: '8px' }} />
                            <div style={{ fontWeight: '700', fontSize: '0.88rem', color: '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{g.title}</div>
                            <div style={{ fontSize: '0.78rem', color: '#00ffcc', marginTop: '4px' }}>⭐ {g.rating} • ₹{Math.round(g.price * 80)}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 🚀 Upcoming Releases */}
            <section style={{ marginBottom: '48px' }}>
                <h3 style={{ fontSize: '1.4rem', color: '#fff', marginBottom: '20px', fontFamily: 'Orbitron, sans-serif' }}>Upcoming Blockbuster Releases</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                    {upcomingGames.map((ug) => (
                        <div key={ug.id} style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '18px', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: '16px', alignItems: 'center' }}>
                            <img src={ug.image} alt={ug.title} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '12px' }} />
                            <div style={{ flex: 1 }}>
                                <h4 style={{ margin: '0 0 4px 0', color: '#fff', fontSize: '1rem' }}>{ug.title}</h4>
                                <div style={{ fontSize: '0.78rem', color: '#00ffcc', marginBottom: '8px' }}>Target Release: {ug.date}</div>
                                <button
                                    onClick={() => toggleNotify(ug.id)}
                                    style={{
                                        padding: '6px 12px',
                                        borderRadius: '8px',
                                        background: notifiedGames.includes(ug.id) ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.08)',
                                        border: notifiedGames.includes(ug.id) ? '1px solid #00ff88' : '1px solid rgba(255,255,255,0.15)',
                                        color: notifiedGames.includes(ug.id) ? '#00ff88' : '#fff',
                                        fontSize: '0.78rem',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    <Bell size={12} /> {notifiedGames.includes(ug.id) ? 'Notified ✓' : 'Notify Me'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 📰 Gaming News */}
            <section style={{ marginBottom: '48px' }}>
                <h3 style={{ fontSize: '1.4rem', color: '#fff', marginBottom: '20px', fontFamily: 'Orbitron, sans-serif', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Newspaper color="#00ffcc" size={22} /> Gaming News & Patch Notes
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                    {[
                        { title: 'Cyberpunk 2077 Patch 2.2 Released', desc: 'Adds full ray tracing overdrive optimizations & new vehicle customizer.', date: 'Today' },
                        { title: 'NXT Esports Tournament Announced', desc: 'Compete for ₹500,000 prize pool in GTA V Heist Championship.', date: '2 days ago' },
                        { title: 'Red Dead Redemption 2 60FPS Mod', desc: 'Community patch unlocks ultra-fluid gameplay performance.', date: '3 days ago' }
                    ].map((news, idx) => (
                        <div key={idx} style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '18px', border: '1px solid rgba(255,255,255,0.08)' }}>
                            <div style={{ fontSize: '0.75rem', color: '#00ffcc', fontWeight: '700', marginBottom: '6px' }}>{news.date}</div>
                            <h4 style={{ margin: '0 0 8px 0', color: '#fff', fontSize: '1rem' }}>{news.title}</h4>
                            <p style={{ color: '#aaa', fontSize: '0.85rem', margin: 0, lineHeight: '1.5' }}>{news.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 📧 Newsletter Subscription */}
            <section style={{ padding: '36px', background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(112, 0, 255, 0.3))', borderRadius: '24px', border: '1px solid rgba(0, 255, 204, 0.3)', textAlign: 'center', marginBottom: '48px' }}>
                <Mail size={36} color="#00ffcc" style={{ marginBottom: '12px' }} />
                <h2 style={{ fontFamily: 'Orbitron, sans-serif', color: '#fff', margin: '0 0 8px 0' }}>JOIN NXT STORE VIP CLUB</h2>
                <p style={{ color: '#aaa', fontSize: '0.9rem', marginBottom: '20px' }}>Subscribe to get exclusive 70% off discount codes, flash sales, & free DLC drops directly in your inbox.</p>

                {subscribed ? (
                    <div style={{ color: '#00ff88', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <CheckCircle size={20} /> Thank you for subscribing to NXT VIP Club!
                    </div>
                ) : (
                    <form onSubmit={handleSubscribe} style={{ display: 'flex', maxWidth: '460px', margin: '0 auto', gap: '10px' }}>
                        <input
                            type="email"
                            placeholder="Enter your email address..."
                            value={newsletterEmail}
                            onChange={(e) => setNewsletterEmail(e.target.value)}
                            style={{ flex: 1, padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', outline: 'none' }}
                        />
                        <button type="submit" style={{ padding: '12px 24px', borderRadius: '12px', background: 'linear-gradient(135deg, #00ffff, #7000ff)', border: 'none', color: '#0f172a', fontWeight: '900', cursor: 'pointer', fontFamily: 'Orbitron, sans-serif' }}>
                            SUBSCRIBE
                        </button>
                    </form>
                )}
            </section>

            {/* AAA Store Footer */}
            <footer style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '32px', display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.85rem', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                    <h4 style={{ color: '#00ffcc', margin: '0 0 8px 0', fontFamily: 'Orbitron, sans-serif' }}>NXT STORE</h4>
                    <p style={{ margin: 0 }}>© 2026 NXT STORE Inc. All rights reserved. Next Level Gaming Platform.</p>
                </div>
                <div style={{ display: 'flex', gap: '24px' }}>
                    <span style={{ cursor: 'pointer' }}>Privacy Policy</span>
                    <span style={{ cursor: 'pointer' }}>Terms of Service</span>
                    <span style={{ cursor: 'pointer' }}>Support Center</span>
                    <span style={{ cursor: 'pointer' }}>Discord Community</span>
                </div>
            </footer>
        </div>
    );
};

export default Store;
