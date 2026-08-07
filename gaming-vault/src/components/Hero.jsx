import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Plus, ChevronLeft, ChevronRight, Star, Sparkles, Heart, Check, X, Gamepad2, Monitor, ShieldCheck, Flame, Download, Users, Award } from 'lucide-react';
import { REAL_GAMES } from '../data/gameData';
import { useNavigate } from 'react-router-dom';

const Hero = () => {
    const navigate = useNavigate();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showTrailer, setShowTrailer] = useState(false);
    const [wishlisted, setWishlisted] = useState(false);

    // Featured AAA Games for Cinematic Hero Slider
    const heroGames = [
        REAL_GAMES[0] || { id: 1, title: 'Red Dead Redemption 2', price: 59.99, rating: 4.8, developer: 'Rockstar Games', publisher: 'Rockstar Games', releaseDate: '2018-10-26', genre: ['Action', 'Open World'], image: 'https://cdn.akamai.steamstatic.com/steam/apps/1174180/header.jpg', background: 'https://cdn.akamai.steamstatic.com/steam/apps/1174180/page_bg_generated_v6b.jpg', description: "Experience Rockstar's epic tale of outlaws and revenge set in the Wild West during America's decline." },
        REAL_GAMES[1] || { id: 2, title: 'Cyberpunk 2077', price: 49.99, rating: 4.6, developer: 'CD PROJEKT RED', publisher: 'CD PROJEKT RED', releaseDate: '2020-12-10', genre: ['RPG', 'Cyberpunk'], image: 'https://cdn.akamai.steamstatic.com/steam/apps/1091500/header.jpg', background: 'https://cdn.akamai.steamstatic.com/steam/apps/1091500/page_bg_generated_v6b.jpg', description: "An open-world action RPG set in Night City, a megalopolis obsessed with power, glamour and body modification." },
        REAL_GAMES[2] || { id: 3, title: 'Grand Theft Auto V', price: 29.99, rating: 4.7, developer: 'Rockstar Games', publisher: 'Rockstar Games', releaseDate: '2015-04-14', genre: ['Action', 'Crime'], image: 'https://cdn.akamai.steamstatic.com/steam/apps/271590/header.jpg', background: 'https://cdn.akamai.steamstatic.com/steam/apps/271590/page_bg_generated_v6b.jpg', description: "Explore the award-winning world of Los Santos and Blaine County in the ultimate Grand Theft Auto V experience." }
    ];

    const currentGame = heroGames[currentIndex];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % heroGames.length);
        }, 7000);
        return () => clearInterval(timer);
    }, [heroGames.length]);

    const handleNext = () => setCurrentIndex((prev) => (prev + 1) % heroGames.length);
    const handlePrev = () => setCurrentIndex((prev) => (prev - 1 + heroGames.length) % heroGames.length);

    const handleWishlist = () => {
        const wishlist = JSON.parse(localStorage.getItem('gaming-vault-wishlist') || '[]');
        if (wishlist.find(g => g.id === currentGame.id)) {
            localStorage.setItem('gaming-vault-wishlist', JSON.stringify(wishlist.filter(g => g.id !== currentGame.id)));
            setWishlisted(false);
        } else {
            wishlist.push(currentGame);
            localStorage.setItem('gaming-vault-wishlist', JSON.stringify(wishlist));
            setWishlisted(true);
        }
    };

    return (
        <div style={{ position: 'relative', width: '100%', marginBottom: '60px', marginTop: '80px' }}>
            <AnimatePresence mode="wait">
                <motion.section
                    key={currentGame.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    style={{
                        minHeight: '80vh',
                        position: 'relative',
                        display: 'grid',
                        gridTemplateColumns: '1.2fr 0.8fr',
                        alignItems: 'center',
                        gap: '40px',
                        borderRadius: '32px',
                        overflow: 'hidden',
                        border: '1px solid rgba(0, 255, 204, 0.35)',
                        boxShadow: '0 25px 70px rgba(0,0,0,0.9), 0 0 40px rgba(0,255,204,0.18)',
                        backgroundImage: `linear-gradient(90deg, rgba(15,23,42,0.96) 0%, rgba(15,23,42,0.85) 55%, rgba(15,23,42,0.3) 100%), url(${currentGame.background || currentGame.image})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        padding: '48px 5%'
                    }}
                >
                    {/* Left Column — Title, Details, Platforms & Actions */}
                    <div style={{ zIndex: 2 }}>
                        {/* Badges & Rating */}
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}
                        >
                            <span style={{
                                padding: '6px 14px',
                                borderRadius: '20px',
                                background: 'linear-gradient(135deg, rgba(0,255,204,0.2), rgba(112,0,255,0.3))',
                                border: '1px solid #00ffcc',
                                color: '#00ffcc',
                                fontSize: '0.78rem',
                                fontWeight: '900',
                                letterSpacing: '1px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}>
                                <Flame size={14} color="#ff0080" /> 🔥 TRENDING BEST SELLER
                            </span>
                            <span style={{
                                padding: '6px 12px',
                                borderRadius: '20px',
                                background: 'rgba(255, 183, 3, 0.15)',
                                border: '1px solid #ffb703',
                                color: '#ffb703',
                                fontSize: '0.78rem',
                                fontWeight: '700',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                            }}>
                                <Award size={14} /> ⭐ Editor's Choice
                            </span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ffb703', fontWeight: '700', fontSize: '0.9rem' }}>
                                <Star fill="#ffb703" size={18} /> {currentGame.rating} / 5
                            </div>
                        </motion.div>

                        {/* Title */}
                        <motion.h1
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            style={{
                                fontSize: '3.8rem',
                                fontWeight: '900',
                                color: '#fff',
                                fontFamily: 'Orbitron, sans-serif',
                                margin: '0 0 16px 0',
                                lineHeight: '1.08',
                                textShadow: '0 0 35px rgba(0,0,0,0.9)'
                            }}
                        >
                            {currentGame.title}
                        </motion.h1>

                        {/* Metadata Details */}
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.35 }}
                            style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '16px', flexWrap: 'wrap' }}
                        >
                            <span>Developer: <strong style={{ color: '#fff' }}>{currentGame.developer}</strong></span>
                            <span>•</span>
                            <span>Release: <strong style={{ color: '#fff' }}>{currentGame.releaseDate}</strong></span>
                        </motion.div>

                        {/* Description */}
                        <motion.p
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            style={{
                                color: '#cbd5e1',
                                fontSize: '1.05rem',
                                lineHeight: '1.6',
                                marginBottom: '24px',
                                maxWidth: '580px',
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                            }}
                        >
                            {currentGame.description}
                        </motion.p>

                        {/* Platform Icons Support */}
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.45 }}
                            style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}
                        >
                            <span style={{ fontSize: '0.8rem', color: '#aaa', fontWeight: '700' }}>PLATFORMS:</span>
                            <div style={{ display: 'flex', gap: '10px', color: '#00ffcc' }}>
                                <span title="Windows PC" style={{ padding: '6px 10px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem' }}>
                                    <Monitor size={14} /> Windows
                                </span>
                                <span title="Gamepad Controller Supported" style={{ padding: '6px 10px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem' }}>
                                    <Gamepad2 size={14} /> Full Controller
                                </span>
                            </div>
                        </motion.div>

                        {/* Action Buttons */}
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}
                        >
                            <button
                                onClick={() => navigate(`/game/${currentGame.id}`)}
                                style={{
                                    padding: '16px 32px',
                                    borderRadius: '14px',
                                    background: 'linear-gradient(135deg, #00ffff, #7000ff)',
                                    border: 'none',
                                    color: '#0f172a',
                                    fontWeight: '900',
                                    fontSize: '1.05rem',
                                    cursor: 'pointer',
                                    fontFamily: 'Orbitron, sans-serif',
                                    boxShadow: '0 0 30px rgba(0,255,204,0.5)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px'
                                }}
                            >
                                🎮 BUY NOW — ₹{Math.round(currentGame.price * 80)}
                            </button>

                            <button
                                onClick={() => setShowTrailer(true)}
                                style={{
                                    padding: '16px 24px',
                                    borderRadius: '14px',
                                    background: 'rgba(15, 23, 42, 0.85)',
                                    backdropFilter: 'blur(10px)',
                                    border: '1px solid rgba(0, 255, 204, 0.4)',
                                    color: '#00ffcc',
                                    fontWeight: '700',
                                    fontSize: '0.95rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                <Play size={18} fill="#00ffcc" /> Watch Gameplay Trailer
                            </button>

                            <button
                                onClick={handleWishlist}
                                style={{
                                    padding: '16px',
                                    borderRadius: '14px',
                                    background: wishlisted ? 'rgba(255,0,85,0.2)' : 'rgba(255,255,255,0.08)',
                                    border: wishlisted ? '1px solid #ff0055' : '1px solid rgba(255,255,255,0.15)',
                                    color: wishlisted ? '#ff0055' : '#fff',
                                    cursor: 'pointer'
                                }}
                            >
                                <Heart size={20} fill={wishlisted ? '#ff0055' : 'none'} />
                            </button>
                        </motion.div>
                    </div>

                    {/* Right Column — Featured Artwork Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 }}
                        style={{ position: 'relative', display: 'flex', justifyContent: 'center', zIndex: 2 }}
                    >
                        <div style={{
                            width: '100%',
                            maxWidth: '380px',
                            height: '460px',
                            borderRadius: '24px',
                            overflow: 'hidden',
                            position: 'relative',
                            border: '2px solid rgba(0, 255, 204, 0.4)',
                            boxShadow: '0 20px 50px rgba(0,0,0,0.9), 0 0 35px rgba(0, 255, 204, 0.3)'
                        }}>
                            <img
                                src={currentGame.image}
                                alt={currentGame.title}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <div style={{
                                position: 'absolute',
                                bottom: 0,
                                inset: 'auto 0 0 0',
                                padding: '20px',
                                background: 'linear-gradient(0deg, rgba(15,23,42,0.95), transparent)',
                                color: '#fff'
                            }}>
                                <div style={{ fontSize: '0.8rem', color: '#00ffcc', fontWeight: '900' }}>NXT CERTIFIED AAA</div>
                                <div style={{ fontSize: '1.2rem', fontWeight: '800' }}>{currentGame.title}</div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Slide Navigation Buttons */}
                    <button
                        onClick={handlePrev}
                        style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3 }}
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <button
                        onClick={handleNext}
                        style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3 }}
                    >
                        <ChevronRight size={24} />
                    </button>

                    {/* Slide Dots */}
                    <div style={{ position: 'absolute', bottom: '24px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', zIndex: 3 }}>
                        {heroGames.map((g, idx) => (
                            <div
                                key={g.id}
                                onClick={() => setCurrentIndex(idx)}
                                style={{
                                    width: currentIndex === idx ? '32px' : '10px',
                                    height: '10px',
                                    borderRadius: '5px',
                                    background: currentIndex === idx ? '#00ffcc' : 'rgba(255,255,255,0.3)',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                            />
                        ))}
                    </div>
                </motion.section>
            </AnimatePresence>

            {/* Featured Platform Stats Bar (Below Hero) */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '20px',
                marginTop: '32px'
            }}>
                <div style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '18px', border: '1px solid rgba(0, 255, 204, 0.2)', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ padding: '12px', borderRadius: '14px', background: 'rgba(0, 255, 204, 0.1)', color: '#00ffcc' }}>
                        <Gamepad2 size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '1.3rem', fontWeight: '900', color: '#fff', fontFamily: 'Orbitron, sans-serif' }}>10,000+</div>
                        <div style={{ fontSize: '0.8rem', color: '#aaa' }}>AAA Digital Games</div>
                    </div>
                </div>

                <div style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '18px', border: '1px solid rgba(112, 0, 255, 0.2)', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ padding: '12px', borderRadius: '14px', background: 'rgba(112, 0, 255, 0.15)', color: '#d8b4fe' }}>
                        <Users size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '1.3rem', fontWeight: '900', color: '#fff', fontFamily: 'Orbitron, sans-serif' }}>2M+</div>
                        <div style={{ fontSize: '0.8rem', color: '#aaa' }}>Active Gamers</div>
                    </div>
                </div>

                <div style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '18px', border: '1px solid rgba(255, 183, 3, 0.2)', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ padding: '12px', borderRadius: '14px', background: 'rgba(255, 183, 3, 0.15)', color: '#ffb703' }}>
                        <Star size={24} fill="#ffb703" />
                    </div>
                    <div>
                        <div style={{ fontSize: '1.3rem', fontWeight: '900', color: '#fff', fontFamily: 'Orbitron, sans-serif' }}>4.9 / 5</div>
                        <div style={{ fontSize: '0.8rem', color: '#aaa' }}>Average Store Rating</div>
                    </div>
                </div>

                <div style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '18px', border: '1px solid rgba(0, 255, 136, 0.2)', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ padding: '12px', borderRadius: '14px', background: 'rgba(0, 255, 136, 0.15)', color: '#00ff88' }}>
                        <Download size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '1.3rem', fontWeight: '900', color: '#fff', fontFamily: 'Orbitron, sans-serif' }}>Instant</div>
                        <div style={{ fontSize: '0.8rem', color: '#aaa' }}>Fast & Secure Downloads</div>
                    </div>
                </div>
            </div>

            {/* Gameplay Trailer Video Modal */}
            {showTrailer && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 10005, background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(16px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ width: '100%', maxWidth: '860px', position: 'relative' }}>
                        <button onClick={() => setShowTrailer(false)} style={{ position: 'absolute', top: '-40px', right: 0, background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                            <X size={28} />
                        </button>
                        <div style={{ position: 'relative', paddingTop: '56.25%', background: '#000', borderRadius: '16px', overflow: 'hidden', border: '1px solid #00ffcc' }}>
                            <iframe
                                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                                src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
                                title="Hero Trailer"
                                allowFullScreen
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Hero;
