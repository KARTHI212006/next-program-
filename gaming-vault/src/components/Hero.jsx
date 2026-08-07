import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Plus, ChevronLeft, ChevronRight, Star, Sparkles, Heart, Check, X } from 'lucide-react';
import { REAL_GAMES } from '../data/gameData';
import { useNavigate } from 'react-router-dom';
import { addToLibrary } from '../services/gameService';

const Hero = () => {
    const navigate = useNavigate();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showTrailer, setShowTrailer] = useState(false);
    const [wishlisted, setWishlisted] = useState(false);

    // Pick top AAA games for Hero carousel
    const heroGames = [
        REAL_GAMES[0] || { id: 1, title: 'Red Dead Redemption 2', price: 59.99, rating: 4.8, genre: ['Action', 'Open World'], image: 'https://cdn.akamai.steamstatic.com/steam/apps/1174180/header.jpg', background: 'https://cdn.akamai.steamstatic.com/steam/apps/1174180/page_bg_generated_v6b.jpg', description: "Experience Rockstar's epic tale of outlaws and revenge set in the Wild West during America's decline." },
        REAL_GAMES[1] || { id: 2, title: 'Cyberpunk 2077', price: 49.99, rating: 4.6, genre: ['RPG', 'Cyberpunk'], image: 'https://cdn.akamai.steamstatic.com/steam/apps/1091500/header.jpg', background: 'https://cdn.akamai.steamstatic.com/steam/apps/1091500/page_bg_generated_v6b.jpg', description: "An open-world, action-adventure story set in Night City, a megalopolis obsessed with power, glamour and body modification." },
        REAL_GAMES[2] || { id: 3, title: 'Grand Theft Auto V', price: 29.99, rating: 4.7, genre: ['Action', 'Crime'], image: 'https://cdn.akamai.steamstatic.com/steam/apps/271590/header.jpg', background: 'https://cdn.akamai.steamstatic.com/steam/apps/271590/page_bg_generated_v6b.jpg', description: "Explore the award-winning world of Los Santos and Blaine County in the ultimate Grand Theft Auto V experience." }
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
        <div style={{ position: 'relative', width: '100%', marginBottom: '40px', marginTop: '80px' }}>
            <AnimatePresence mode="wait">
                <motion.section
                    key={currentGame.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    style={{
                        height: '75vh',
                        minHeight: '480px',
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: '28px',
                        overflow: 'hidden',
                        border: '1px solid rgba(0, 255, 204, 0.3)',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.8), 0 0 30px rgba(0,255,204,0.15)',
                        backgroundImage: `linear-gradient(90deg, rgba(15,23,42,0.95) 0%, rgba(15,23,42,0.6) 50%, rgba(15,23,42,0.2) 100%), url(${currentGame.background || currentGame.image})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        padding: '0 5%'
                    }}
                >
                    {/* Hero Content Left Box */}
                    <div style={{ maxWidth: '600px', zIndex: 2 }}>
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}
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
                                <Sparkles size={14} /> FEATURED AAA SPOTLIGHT
                            </span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ffb703', fontWeight: '700', fontSize: '0.85rem' }}>
                                <Star fill="#ffb703" size={16} /> {currentGame.rating} / 5
                            </div>
                        </motion.div>

                        <motion.h1
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            style={{
                                fontSize: '3.6rem',
                                fontWeight: '900',
                                color: '#fff',
                                fontFamily: 'Orbitron, sans-serif',
                                margin: '0 0 16px 0',
                                lineHeight: '1.1',
                                textShadow: '0 0 30px rgba(0,0,0,0.8)'
                            }}
                        >
                            {currentGame.title}
                        </motion.h1>

                        <motion.p
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            style={{
                                color: '#cbd5e1',
                                fontSize: '1.05rem',
                                lineHeight: '1.6',
                                marginBottom: '28px',
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                            }}
                        >
                            {currentGame.description}
                        </motion.p>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}
                        >
                            <button
                                onClick={() => navigate(`/game/${currentGame.id}`)}
                                style={{
                                    padding: '14px 28px',
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #00ffff, #7000ff)',
                                    border: 'none',
                                    color: '#0f172a',
                                    fontWeight: '900',
                                    fontSize: '1rem',
                                    cursor: 'pointer',
                                    fontFamily: 'Orbitron, sans-serif',
                                    boxShadow: '0 0 25px rgba(0,255,204,0.5)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                BUY NOW — ₹{Math.round(currentGame.price * 80)}
                            </button>

                            <button
                                onClick={() => setShowTrailer(true)}
                                style={{
                                    padding: '14px 24px',
                                    borderRadius: '12px',
                                    background: 'rgba(15, 23, 42, 0.8)',
                                    backdropFilter: 'blur(10px)',
                                    border: '1px solid rgba(0, 255, 204, 0.4)',
                                    color: '#00ffcc',
                                    fontWeight: '700',
                                    fontSize: '0.92rem',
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
                                    padding: '14px',
                                    borderRadius: '12px',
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

                    {/* Navigation Arrows */}
                    <button
                        onClick={handlePrev}
                        style={{
                            position: 'absolute',
                            left: '20px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '44px',
                            height: '44px',
                            borderRadius: '50%',
                            background: 'rgba(15,23,42,0.8)',
                            border: '1px solid rgba(255,255,255,0.15)',
                            color: '#fff',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 3
                        }}
                    >
                        <ChevronLeft size={24} />
                    </button>

                    <button
                        onClick={handleNext}
                        style={{
                            position: 'absolute',
                            right: '20px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '44px',
                            height: '44px',
                            borderRadius: '50%',
                            background: 'rgba(15,23,42,0.8)',
                            border: '1px solid rgba(255,255,255,0.15)',
                            color: '#fff',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 3
                        }}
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
                                    width: currentIndex === idx ? '28px' : '8px',
                                    height: '8px',
                                    borderRadius: '4px',
                                    background: currentIndex === idx ? '#00ffcc' : 'rgba(255,255,255,0.3)',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                            />
                        ))}
                    </div>
                </motion.section>
            </AnimatePresence>

            {/* Gameplay Trailer Modal */}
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
