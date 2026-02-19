
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getGameById, addToLibrary, isInLibrary, removeFromLibrary } from '../services/gameService';
import { Star, ArrowLeft, ShoppingCart, Download, Play, Check, Heart, Share2, MoreVertical } from 'lucide-react';
import { motion } from 'framer-motion';

const GameDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);
    const [inLibrary, setInLibrary] = useState(false);
    const [inCart, setInCart] = useState(false);
    const [currentScreenshot, setCurrentScreenshot] = useState(0);
    const [wishlist, setWishlist] = useState(false);
    const [showSpecs, setShowSpecs] = useState(false);

    useEffect(() => {
        getGameById(id).then(async (data) => {
            setGame(data);
            const isinLib = await isInLibrary(data?.id);
            setInLibrary(isinLib);
            setLoading(false);
        });
    }, [id]);

    const handleBuy = async () => {
        if (game) {
            await addToLibrary(game);
            setInLibrary(true);
            alert('Game added to your library!');
        }
    };

    const handleRemove = async () => {
        if (game) {
            await removeFromLibrary(game.id);
            setInLibrary(false);
        }
    };

    const handleAddToCart = () => {
        const cart = JSON.parse(localStorage.getItem('gaming-vault-cart') || '[]');
        if (!cart.find(item => item.id === game.id)) {
            cart.push(game);
            localStorage.setItem('gaming-vault-cart', JSON.stringify(cart));
            setInCart(true);
            alert(`${game.title} added to cart!`);
        }
    };

    const handleWishlist = () => {
        const wishlist = JSON.parse(localStorage.getItem('gaming-vault-wishlist') || '[]');
        if (wishlist.find(item => item.id === game.id)) {
            localStorage.setItem('gaming-vault-wishlist', JSON.stringify(wishlist.filter(g => g.id !== game.id)));
            setWishlist(false);
        } else {
            wishlist.push(game);
            localStorage.setItem('gaming-vault-wishlist', JSON.stringify(wishlist));
            setWishlist(true);
        }
    };

    const handleShare = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        alert('Link copied to clipboard!');
    };

    if (loading) return (
        <div style={{ color: 'white', textAlign: 'center', marginTop: '100px', fontSize: '1.1rem' }}>
            Loading game details...
        </div>
    );
    
    if (!game) return (
        <div style={{ color: 'white', textAlign: 'center', marginTop: '100px', fontSize: '1.1rem' }}>
            Game not found
        </div>
    );

    return (
        <div style={{ position: 'relative', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            {/* Background Backdrop */}
            {game.background && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundImage: `url(${game.background})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    filter: 'blur(30px) brightness(0.15)',
                    zIndex: -1
                }} />
            )}

            <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
                {/* Back Button */}
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={() => navigate(-1)}
                    style={{
                        background: 'rgba(255,255,255,0.1)',
                        backdrop: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '2rem',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '8px',
                        transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => {
                        e.target.style.background = 'rgba(0, 240, 255, 0.1)';
                        e.target.style.borderColor = 'rgba(0, 240, 255, 0.5)';
                    }}
                    onMouseLeave={e => {
                        e.target.style.background = 'rgba(255,255,255,0.1)';
                        e.target.style.borderColor = 'rgba(255,255,255,0.1)';
                    }}
                >
                    <ArrowLeft size={20} /> Back
                </motion.button>

                {/* Main Content Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'start', '@media (max-width: 768px)': { gridTemplateColumns: '1fr' } }}>
                    
                    {/* Left Side - Images */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        {/* Main Screenshot */}
                        <motion.img
                            src={game.screenshots?.[currentScreenshot] || game.image}
                            alt={game.title}
                            style={{
                                width: '100%',
                                borderRadius: '15px',
                                boxShadow: '0 20px 60px rgba(0, 240, 255, 0.2)',
                                border: '2px solid rgba(0, 240, 255, 0.3)',
                                marginBottom: '1rem',
                                minHeight: '450px',
                                objectFit: 'cover'
                            }}
                            layoutId="main-image"
                        />

                        {/* Thumbnail Gallery */}
                        {game.screenshots && game.screenshots.length > 0 && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '0.5rem' }}>
                                {[game.image, ...game.screenshots].slice(0, 5).map((shot, idx) => (
                                    <motion.img
                                        key={idx}
                                        src={shot}
                                        alt={`Screenshot ${idx}`}
                                        onClick={() => setCurrentScreenshot(idx)}
                                        style={{
                                            width: '100%',
                                            height: '80px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            opacity: currentScreenshot === idx ? 1 : 0.6,
                                            border: currentScreenshot === idx ? '2px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.1)',
                                            objectFit: 'cover',
                                            transition: 'all 0.2s'
                                        }}
                                        whileHover={{ opacity: 1, scale: 1.05 }}
                                    />
                                ))}
                            </div>
                        )}
                    </motion.div>

                    {/* Right Side - Details */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        {/* Title and Developer */}
                        <h1 style={{ fontSize: '3rem', lineHeight: 1.1, marginBottom: '0.5rem', fontWeight: 'bold' }}>
                            {game.title}
                        </h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                            <span>{game.developer}</span>
                            <span>•</span>
                            <span>{new Date(game.releaseDate).toLocaleDateString()}</span>
                        </div>

                        {/* Rating and Genre */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255, 215, 0, 0.1)', padding: '0.5rem 1rem', borderRadius: '8px' }}>
                                <Star fill="#ffd700" size={18} color="#ffd700" />
                                <span style={{ fontWeight: 'bold' }}>{game.rating}</span>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>({game.ratingCount || 0} reviews)</span>
                            </div>
                            {game.genre?.map((g, idx) => (
                                <span key={idx} style={{
                                    background: 'rgba(0, 240, 255, 0.1)',
                                    border: '1px solid rgba(0, 240, 255, 0.3)',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '8px',
                                    fontSize: '0.85rem',
                                    fontWeight: '500'
                                }}>
                                    {g}
                                </span>
                            ))}
                        </div>

                        {/* Description */}
                        <p style={{ fontSize: '1rem', lineHeight: 1.8, marginBottom: '2rem', color: '#d0d0d0' }}>
                            {game.longDescription || game.description}
                        </p>

                        {/* Price and Action Buttons */}
                        <motion.div
                            className="glass-panel"
                            style={{
                                padding: '2rem',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(0, 240, 255, 0.2)',
                                marginBottom: '2rem'
                            }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '1rem' }}>
                                <div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Price</div>
                                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', background: 'var(--gradient-main)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                        {game.price === 0 ? 'FREE' : `₹${Math.round(game.price * 83)}`}
                                    </div>
                                    {game.discount > 0 && (
                                        <div style={{ fontSize: '0.9rem', color: 'var(--accent-secondary)', marginTop: '5px' }}>
                                            -{game.discount}% OFF
                                        </div>
                                    )}
                                </div>

                                <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column', flex: 1 }}>
                                    {inLibrary ? (
                                        <button
                                            onClick={handleRemove}
                                            style={{
                                                background: 'rgba(255, 0, 0, 0.1)',
                                                border: '2px solid rgba(255, 0, 0, 0.5)',
                                                color: '#ff6b6b',
                                                padding: '0.75rem 1.5rem',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                fontWeight: 'bold',
                                                fontSize: '1rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '0.5rem',
                                                transition: 'all 0.2s'
                                            }}
                                            onMouseEnter={e => {
                                                e.target.style.background = 'rgba(255, 0, 0, 0.2)';
                                            }}
                                            onMouseLeave={e => {
                                                e.target.style.background = 'rgba(255, 0, 0, 0.1)';
                                            }}
                                        >
                                            <Check size={20} /> In Library
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleBuy}
                                            style={{
                                                background: 'var(--gradient-main)',
                                                border: 'none',
                                                color: '#000',
                                                padding: '0.75rem 1.5rem',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                fontWeight: 'bold',
                                                fontSize: '1rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '0.5rem',
                                                transition: 'transform 0.2s'
                                            }}
                                            onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                                            onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                                        >
                                            <ShoppingCart size={20} /> Buy Now
                                        </button>
                                    )}

                                    <button
                                        onClick={handleAddToCart}
                                        style={{
                                            background: 'rgba(0, 240, 255, 0.1)',
                                            border: '2px solid rgba(0, 240, 255, 0.3)',
                                            color: 'var(--accent-primary)',
                                            padding: '0.6rem 1.2rem',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            fontSize: '0.95rem',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={e => {
                                            e.target.style.background = 'rgba(0, 240, 255, 0.2)';
                                        }}
                                        onMouseLeave={e => {
                                            e.target.style.background = 'rgba(0, 240, 255, 0.1)';
                                        }}
                                    >
                                        <ShoppingCart size={18} style={{ marginRight: '8px' }} /> Add to Cart
                                    </button>
                                </div>
                            </div>
                        </motion.div>

                        {/* Secondary Actions */}
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', justifyContent: 'space-between' }}>
                            <button
                                onClick={handleWishlist}
                                style={{
                                    background: wishlist ? 'rgba(255, 0, 0, 0.2)' : 'rgba(255,255,255,0.05)',
                                    border: wishlist ? '1px solid rgba(255, 0, 0, 0.5)' : '1px solid rgba(255,255,255,0.1)',
                                    color: wishlist ? '#ff6b6b' : 'white',
                                    padding: '0.6rem 1rem',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    transition: 'all 0.2s',
                                    flex: 1
                                }}
                            >
                                <Heart size={18} fill={wishlist ? '#ff6b6b' : 'none'} /> Wishlist
                            </button>

                            <button
                                onClick={handleShare}
                                style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    color: 'white',
                                    padding: '0.6rem 1rem',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    transition: 'all 0.2s',
                                    flex: 1
                                }}
                            >
                                <Share2 size={18} /> Share
                            </button>
                        </div>

                        {/* System Requirements */}
                        <motion.div
                            style={{
                                background: 'rgba(255, 255, 255, 0.03)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                padding: '1.5rem',
                                marginBottom: '2rem'
                            }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            <button
                                onClick={() => setShowSpecs(!showSpecs)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--accent-primary)',
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    marginBottom: '1rem'
                                }}
                            >
                                {showSpecs ? '▼' : '▶'} System Requirements
                            </button>

                            {showSpecs && game.minRequirements && (
                                <div style={{ display: 'grid', gap: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    <div><span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>OS:</span> {game.minRequirements.os}</div>
                                    <div><span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>CPU:</span> {game.minRequirements.cpu}</div>
                                    <div><span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>RAM:</span> {game.minRequirements.ram}</div>
                                    <div><span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>GPU:</span> {game.minRequirements.gpu}</div>
                                </div>
                            )}
                        </motion.div>

                        {/* Tags */}
                        {game.tags && game.tags.length > 0 && (
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {game.tags.map((tag, idx) => (
                                    <span key={idx} style={{
                                        background: 'rgba(112, 0, 255, 0.1)',
                                        border: '1px solid rgba(112, 0, 255, 0.3)',
                                        padding: '0.4rem 0.8rem',
                                        borderRadius: '20px',
                                        fontSize: '0.8rem',
                                        color: 'var(--accent-secondary)'
                                    }}>
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default GameDetails;
