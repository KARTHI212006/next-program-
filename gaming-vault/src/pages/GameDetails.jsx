import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getGameById, isInLibrary, addToLibrary } from '../services/gameService';
import { REAL_GAMES } from '../data/gameData';
import HardwareCheckerModal from '../components/HardwareCheckerModal';
import CheckoutModal from '../components/CheckoutModal';
import MediaCenter from '../components/MediaCenter';
import { startDownload } from '../services/downloadService';
import { Star, Heart, ShoppingCart, ArrowLeft, Check, Shield, Award, Play, X, Sparkles, Laptop, Download, ThumbsUp, MessageSquare, ExternalLink, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';
import '../styles/glass.css';

const GameDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);
    const [inWishlist, setInWishlist] = useState(false);
    const [inLibrary, setInLibrary] = useState(false);
    const [activeTab, setActiveTab] = useState('min');
    const [showTrailer, setShowTrailer] = useState(false);
    const [showCheckout, setShowCheckout] = useState(false);
    const [showHwChecker, setShowHwChecker] = useState(false);
    const [currentScreenshot, setCurrentScreenshot] = useState(0);

    useEffect(() => {
        getGameById(id).then((data) => {
            setGame(data || REAL_GAMES[0]);
            setLoading(false);
        });

        const wishlist = JSON.parse(localStorage.getItem('gaming-vault-wishlist') || '[]');
        setInWishlist(wishlist.some(g => g.id === parseInt(id)));

        isInLibrary(id).then(setInLibrary);
    }, [id]);

    const handleWishlistToggle = () => {
        let wishlist = JSON.parse(localStorage.getItem('gaming-vault-wishlist') || '[]');
        if (inWishlist) {
            wishlist = wishlist.filter(g => g.id !== parseInt(id));
            setInWishlist(false);
        } else {
            if (game) wishlist.push(game);
            setInWishlist(true);
        }
        localStorage.setItem('gaming-vault-wishlist', JSON.stringify(wishlist));
    };

    const handleAddToCart = () => {
        let cart = JSON.parse(localStorage.getItem('gaming-vault-cart') || '[]');
        if (!cart.some(g => g.id === parseInt(id))) {
            if (game) cart.push(game);
            localStorage.setItem('gaming-vault-cart', JSON.stringify(cart));
            alert('Game added to shopping cart!');
        } else {
            alert('Game is already in your cart!');
        }
    };

    const handleBuy = () => setShowCheckout(true);

    const handleDownload = async () => {
        if (game) {
            startDownload(game);
            alert(`Download for ${game.title} started! Monitor progress in bottom drawer.`);
        }
    };

    if (loading) {
        return (
            <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00ffcc' }}>
                Loading game telemetry...
            </div>
        );
    }

    if (!game) return <div style={{ color: 'white', padding: '40px' }}>Game not found</div>;

    const steamStoreUrl = `https://store.steampowered.com/search/?term=${encodeURIComponent(game.title)}`;
    const epicStoreUrl = `https://store.epicgames.com/en-US/browse?q=${encodeURIComponent(game.title)}`;
    const gogStoreUrl = `https://www.gog.com/en/games?query=${encodeURIComponent(game.title)}`;

    return (
        <div style={{ minHeight: '100vh', color: '#fff', paddingBottom: '80px', position: 'relative' }}>
            {/* Dynamic Background Blur */}
            {game.background && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundImage: `url(${game.background})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    filter: 'blur(35px) brightness(0.15)',
                    zIndex: -1
                }} />
            )}

            <div style={{ maxWidth: '1350px', margin: '0 auto', padding: '2rem' }}>
                <button
                    onClick={() => navigate(-1)}
                    style={{
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '1.5rem',
                        cursor: 'pointer',
                        padding: '0.6rem 1.2rem',
                        borderRadius: '10px'
                    }}
                >
                    <ArrowLeft size={18} /> Back to Store
                </button>

                {/* Main 2-Column Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '2.5rem', alignItems: 'start' }}>
                    {/* Left Column - Screenshots & Specifications */}
                    <div>
                        <div style={{ position: 'relative', marginBottom: '1rem' }}>
                            <motion.img
                                src={game.screenshots?.[currentScreenshot] || game.image}
                                alt={game.title}
                                style={{
                                    width: '100%',
                                    height: '420px',
                                    borderRadius: '18px',
                                    border: '1px solid rgba(0, 255, 204, 0.3)',
                                    objectFit: 'cover',
                                    boxShadow: '0 20px 50px rgba(0,0,0,0.8)'
                                }}
                            />
                            <button
                                onClick={() => setShowTrailer(true)}
                                style={{
                                    position: 'absolute',
                                    top: '50%',
                                    left: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    padding: '14px 24px',
                                    borderRadius: '30px',
                                    background: 'rgba(15, 23, 42, 0.85)',
                                    backdropFilter: 'blur(10px)',
                                    border: '2px solid #00ffcc',
                                    color: '#00ffcc',
                                    fontWeight: '900',
                                    fontSize: '1rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    boxShadow: '0 0 30px rgba(0, 255, 204, 0.5)'
                                }}
                            >
                                <Play size={20} fill="#00ffcc" /> Watch Gameplay Trailer
                            </button>
                        </div>

                        {/* Screenshot Thumbnails */}
                        {game.screenshots && (
                            <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '10px', marginBottom: '24px' }}>
                                {game.screenshots.map((s, idx) => (
                                    <img
                                        key={idx}
                                        src={s}
                                        alt="screenshot"
                                        onClick={() => setCurrentScreenshot(idx)}
                                        style={{
                                            width: '110px',
                                            height: '65px',
                                            borderRadius: '10px',
                                            objectFit: 'cover',
                                            cursor: 'pointer',
                                            border: currentScreenshot === idx ? '2px solid #00ffcc' : '1px solid rgba(255,255,255,0.1)',
                                            opacity: currentScreenshot === idx ? 1 : 0.6
                                        }}
                                    />
                                ))}
                            </div>
                        )}

                        {/* System Hardware Requirements */}
                        <div style={{ padding: '24px', background: 'rgba(15, 23, 42, 0.85)', borderRadius: '20px', border: '1px solid rgba(0, 255, 204, 0.3)', marginBottom: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <h3 style={{ color: '#00ffcc', margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Laptop size={20} /> System Hardware Requirements
                                </h3>
                                <button
                                    onClick={() => setShowHwChecker(true)}
                                    style={{ padding: '6px 14px', borderRadius: '8px', background: 'linear-gradient(135deg, #00ffff, #7000ff)', border: 'none', color: '#0f172a', fontWeight: '900', fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                                >
                                    <Cpu size={14} /> Can My PC Run It?
                                </button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem', color: '#ccc' }}>
                                <div><strong>OS:</strong> {game.minRequirements?.os || 'Windows 10/11 64-bit'}</div>
                                <div><strong>CPU:</strong> {game.minRequirements?.cpu || 'Intel Core i5-2500K / Ryzen 5'}</div>
                                <div><strong>RAM:</strong> {game.minRequirements?.ram || '16 GB High Speed RAM'}</div>
                                <div><strong>Graphics:</strong> {game.minRequirements?.gpu || 'NVIDIA GTX 1060 / RTX 3060'}</div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Title, Pricing, Actions & Official Store Links */}
                    <div>
                        <span style={{ fontSize: '0.75rem', padding: '4px 10px', borderRadius: '12px', background: 'rgba(0, 255, 204, 0.15)', color: '#00ffcc', border: '1px solid rgba(0, 255, 204, 0.4)', fontWeight: '700' }}>🔥 OFFICIAL STORE LISTING</span>
                        <h1 style={{ fontSize: '2.8rem', color: '#fff', margin: '8px 0 10px 0', fontFamily: 'Orbitron, sans-serif' }}>{game.title}</h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ffb703', fontWeight: '700', fontSize: '1rem' }}>
                                <Star fill="#ffb703" size={18} /> {game.rating} / 5
                            </div>
                            <span style={{ color: '#aaa', fontSize: '0.85rem' }}>({game.ratingCount || 1840} verified reviews)</span>
                        </div>

                        <p style={{ color: '#cbd5e1', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '24px' }}>
                            {game.longDescription || game.description}
                        </p>

                        {/* Store Pricing & Official Purchase Links */}
                        <div style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(112, 0, 255, 0.2))', borderRadius: '20px', border: '1px solid rgba(0, 255, 204, 0.4)', marginBottom: '24px' }}>
                            <div style={{ fontSize: '0.8rem', color: '#aaa', marginBottom: '4px' }}>DIGITAL EDITION PRICE</div>
                            <div style={{ fontSize: '2.4rem', fontWeight: '900', color: '#00ffcc', fontFamily: 'Orbitron, sans-serif', marginBottom: '16px' }}>
                                ₹{Math.round(game.price * 80)}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '18px' }}>
                                <button
                                    onClick={handleBuy}
                                    style={{ padding: '14px', borderRadius: '12px', background: 'linear-gradient(135deg, #00ffff, #7000ff)', border: 'none', color: '#0f172a', fontWeight: '900', fontSize: '1rem', cursor: 'pointer', fontFamily: 'Orbitron, sans-serif' }}
                                >
                                    PURCHASE ON NXT STORE
                                </button>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={handleAddToCart} style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'rgba(0, 255, 204, 0.15)', border: '1px solid #00ffcc', color: '#00ffcc', fontWeight: '700', cursor: 'pointer' }}>
                                        Add to Cart
                                    </button>
                                    <button onClick={handleWishlistToggle} style={{ padding: '12px 18px', borderRadius: '12px', background: inWishlist ? 'rgba(255,0,85,0.2)' : 'rgba(255,255,255,0.08)', border: inWishlist ? '1px solid #ff0055' : '1px solid rgba(255,255,255,0.15)', color: inWishlist ? '#ff0055' : '#fff', cursor: 'pointer' }}>
                                        <Heart size={18} fill={inWishlist ? '#ff0055' : 'none'} />
                                    </button>
                                </div>
                            </div>

                            {/* Authorized Store External Purchase Links */}
                            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
                                <div style={{ fontSize: '0.78rem', color: '#aaa', fontWeight: '700', marginBottom: '10px' }}>BUY FROM AUTHORIZED OFFICIAL STORES:</div>
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                    <a href={steamStoreUrl} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.78rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <ExternalLink size={12} /> Steam Store
                                    </a>
                                    <a href={epicStoreUrl} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.78rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <ExternalLink size={12} /> Epic Games Store
                                    </a>
                                    <a href={gogStoreUrl} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.78rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <ExternalLink size={12} /> GOG.com
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* IGN & Steam Style Media Center */}
                <MediaCenter game={game} onBuyClick={handleBuy} onWishlistToggle={handleWishlistToggle} isWishlisted={inWishlist} />
            </div>

            {/* Hardware Checker Modal */}
            <HardwareCheckerModal isOpen={showHwChecker} onClose={() => setShowHwChecker(false)} defaultGame={game} />

            {/* Payment Checkout Modal */}
            <CheckoutModal isOpen={showCheckout} onClose={() => setShowCheckout(false)} cartItems={[game]} totalAmount={Math.round(game.price * 80)} />

            {/* Gameplay Trailer Video Overlay */}
            {showTrailer && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 10005, background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(16px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ width: '100%', maxWidth: '860px', position: 'relative' }}>
                        <button onClick={() => setShowTrailer(false)} style={{ position: 'absolute', top: '-40px', right: 0, background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                            <X size={28} />
                        </button>
                        <div style={{ position: 'relative', paddingTop: '56.25%', background: '#000', borderRadius: '16px', overflow: 'hidden', border: '1px solid #00ffcc' }}>
                            <iframe style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }} src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1" title="Game Trailer" allowFullScreen />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GameDetails;
