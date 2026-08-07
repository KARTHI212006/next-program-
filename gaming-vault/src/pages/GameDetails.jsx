import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getGameById, addToLibrary, isInLibrary, removeFromLibrary } from '../services/gameService';
import { startDownload } from '../services/downloadService';
import { getGameReviews, addGameReview, toggleReviewHelpful } from '../services/rewardService';
import { REAL_GAMES } from '../data/gameData';
import { Star, ArrowLeft, ShoppingCart, Download, Play, Check, Heart, Share2, ShieldCheck, Flame, Laptop, Cpu, HardDrive, Gamepad2, ThumbsUp, Send, Tv, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const GameDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);
    const [inLibrary, setInLibrary] = useState(false);
    const [inCart, setInCart] = useState(false);
    const [currentScreenshot, setCurrentScreenshot] = useState(0);
    const [wishlist, setWishlist] = useState(false);
    const [activeTab, setActiveTab] = useState('min'); // 'min' | 'rec'
    const [showTrailer, setShowTrailer] = useState(false);

    // Review state
    const [reviews, setReviews] = useState([]);
    const [reviewText, setReviewText] = useState('');
    const [reviewRating, setReviewRating] = useState(5);

    useEffect(() => {
        getGameById(id).then(async (data) => {
            setGame(data);
            if (data) {
                const isinLib = await isInLibrary(data.id);
                setInLibrary(isinLib);
                setReviews(getGameReviews(data.id));
            }
            setLoading(false);
        });
    }, [id]);

    const { user } = useAuth();

    const handleBuy = async () => {
        if (!user) {
            alert('Please login to buy games!');
            navigate('/login');
            return;
        }
        if (game) {
            await addToLibrary(game);
            setInLibrary(true);
            alert('Game added to your library!');
        }
    };

    const handleDownload = () => {
        if (game) {
            startDownload(game);
            alert(`Started download for ${game.title}! Check the Download Manager.`);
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
        const wishlistData = JSON.parse(localStorage.getItem('gaming-vault-wishlist') || '[]');
        if (wishlistData.find(item => item.id === game.id)) {
            localStorage.setItem('gaming-vault-wishlist', JSON.stringify(wishlistData.filter(g => g.id !== game.id)));
            setWishlist(false);
        } else {
            wishlistData.push(game);
            localStorage.setItem('gaming-vault-wishlist', JSON.stringify(wishlistData));
            setWishlist(true);
        }
    };

    const handleAddReview = (e) => {
        e.preventDefault();
        if (!reviewText.trim()) return;
        const updated = addGameReview(game.id, {
            author: user ? user.email.split('@')[0] : 'ProGamerX',
            rating: reviewRating,
            text: reviewText
        });
        setReviews(updated);
        setReviewText('');
    };

    if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>Loading game details...</div>;
    if (!game) return <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>Game not found</div>;

    const similarGames = REAL_GAMES.filter(g => g.id !== game.id).slice(0, 3);

    return (
        <div style={{ position: 'relative', minHeight: '100vh', background: 'var(--bg-primary)', paddingBottom: '60px' }}>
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
                    {/* Left Column - Screenshots & Trailer */}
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
                            {/* Play Trailer Button overlay */}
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

                        {/* Thumbnails */}
                        {game.screenshots && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '24px' }}>
                                {[game.image, ...game.screenshots].slice(0, 4).map((shot, idx) => (
                                    <img
                                        key={idx}
                                        src={shot}
                                        alt="screenshot"
                                        onClick={() => setCurrentScreenshot(idx)}
                                        style={{
                                            width: '100%',
                                            height: '80px',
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

                        {/* Extended Information Grid */}
                        <div style={{ padding: '24px', background: 'rgba(15, 23, 42, 0.85)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)', marginBottom: '24px' }}>
                            <h3 style={{ color: '#fff', margin: '0 0 16px 0', fontSize: '1.15rem' }}>Game Specifications & Metadata</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', fontSize: '0.88rem', color: '#aaa' }}>
                                <div><strong style={{ color: '#fff' }}>Developer:</strong> {game.developer || 'Rockstar Games'}</div>
                                <div><strong style={{ color: '#fff' }}>Publisher:</strong> {game.publisher || 'Take-Two'}</div>
                                <div><strong style={{ color: '#fff' }}>Release Date:</strong> {game.releaseDate || '2022-10-26'}</div>
                                <div><strong style={{ color: '#fff' }}>Game Engine:</strong> RAGE Engine / Unreal 5</div>
                                <div><strong style={{ color: '#fff' }}>Storage Size:</strong> {game.minRequirements?.storage || '120 GB SSD'}</div>
                                <div><strong style={{ color: '#fff' }}>Controller Support:</strong> Full Xbox & DualSense</div>
                                <div><strong style={{ color: '#fff' }}>Supported Languages:</strong> English, Hindi, Spanish, French</div>
                            </div>
                        </div>

                        {/* System Requirements Toggle */}
                        <div style={{ padding: '24px', background: 'rgba(15, 23, 42, 0.85)', borderRadius: '20px', border: '1px solid rgba(0, 255, 204, 0.3)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <h3 style={{ color: '#00ffcc', margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Laptop size={20} /> System Hardware Requirements
                                </h3>
                                <div style={{ display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '8px' }}>
                                    <button onClick={() => setActiveTab('min')} style={{ padding: '4px 12px', borderRadius: '6px', background: activeTab === 'min' ? '#00ffcc' : 'transparent', color: activeTab === 'min' ? '#0f172a' : '#aaa', border: 'none', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem' }}>Minimum</button>
                                    <button onClick={() => setActiveTab('rec')} style={{ padding: '4px 12px', borderRadius: '6px', background: activeTab === 'rec' ? '#00ffcc' : 'transparent', color: activeTab === 'rec' ? '#0f172a' : '#aaa', border: 'none', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem' }}>Recommended</button>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem', color: '#ccc' }}>
                                <div><strong>OS:</strong> {game.minRequirements?.os || 'Windows 10/11 64-bit'}</div>
                                <div><strong>CPU:</strong> {activeTab === 'min' ? (game.minRequirements?.cpu || 'Intel Core i5-2500K') : 'Intel Core i7-8700K'}</div>
                                <div><strong>RAM:</strong> {activeTab === 'min' ? (game.minRequirements?.ram || '8 GB') : '16 GB High Speed RAM'}</div>
                                <div><strong>Graphics:</strong> {activeTab === 'min' ? (game.minRequirements?.gpu || 'NVIDIA GTX 1050 Ti') : 'NVIDIA RTX 3060 / RX 6700'}</div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Title, Pricing, Actions & AI Recommendations */}
                    <div>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                            <span style={{ fontSize: '0.75rem', padding: '4px 10px', borderRadius: '12px', background: 'rgba(0, 255, 204, 0.15)', color: '#00ffcc', border: '1px solid rgba(0, 255, 204, 0.4)', fontWeight: '700' }}>🔥 TRENDING BEST SELLER</span>
                        </div>

                        <h1 style={{ fontSize: '2.8rem', color: '#fff', margin: '0 0 10px 0', fontFamily: 'Orbitron, sans-serif' }}>{game.title}</h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ffb703', fontWeight: '700', fontSize: '1rem' }}>
                                <Star fill="#ffb703" size={18} /> {game.rating} / 5
                            </div>
                            <span style={{ color: '#aaa', fontSize: '0.85rem' }}>({game.ratingCount || 1840} verified ratings)</span>
                        </div>

                        <p style={{ color: '#cbd5e1', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '24px' }}>
                            {game.longDescription || game.description}
                        </p>

                        {/* Price Card */}
                        <div style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(112, 0, 255, 0.2))', borderRadius: '20px', border: '1px solid rgba(0, 255, 204, 0.4)', marginBottom: '24px' }}>
                            <div style={{ fontSize: '0.8rem', color: '#aaa', marginBottom: '4px' }}>DIGITAL EDITION PRICE</div>
                            <div style={{ fontSize: '2.4rem', fontWeight: '900', color: '#00ffcc', fontFamily: 'Orbitron, sans-serif', marginBottom: '16px' }}>
                                ₹{Math.round(game.price * 80)}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {inLibrary ? (
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button
                                            onClick={handleDownload}
                                            style={{ flex: 1, padding: '14px', borderRadius: '12px', background: 'linear-gradient(135deg, #00ff88, #00ffff)', border: 'none', color: '#0f172a', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                                        >
                                            <Download size={18} /> Install & Play Now
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={handleBuy}
                                        style={{ padding: '14px', borderRadius: '12px', background: 'linear-gradient(135deg, #00ffff, #7000ff)', border: 'none', color: '#0f172a', fontWeight: '900', fontSize: '1rem', cursor: 'pointer', fontFamily: 'Orbitron, sans-serif' }}
                                    >
                                        BUY DIGITAL COPY NOW
                                    </button>
                                )}

                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button
                                        onClick={handleAddToCart}
                                        style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'rgba(0, 255, 204, 0.15)', border: '1px solid #00ffcc', color: '#00ffcc', fontWeight: '700', cursor: 'pointer' }}
                                    >
                                        Add to Cart
                                    </button>
                                    <button
                                        onClick={handleWishlist}
                                        style={{ padding: '12px', borderRadius: '12px', background: wishlist ? 'rgba(255,0,85,0.2)' : 'rgba(255,255,255,0.05)', border: wishlist ? '1px solid #ff0055' : '1px solid rgba(255,255,255,0.1)', color: wishlist ? '#ff0055' : '#fff', cursor: 'pointer' }}
                                    >
                                        <Heart size={18} fill={wishlist ? '#ff0055' : 'none'} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* AI Recommendation Engine Box */}
                        <div style={{ padding: '20px', background: 'rgba(112, 0, 255, 0.15)', borderRadius: '18px', border: '1px solid rgba(112, 0, 255, 0.4)', marginBottom: '24px' }}>
                            <h4 style={{ color: '#d8b4fe', margin: '0 0 10px 0', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                🤖 AI ENGINE: Because you are viewing {game.title}...
                            </h4>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                {similarGames.map(sg => (
                                    <div
                                        key={sg.id}
                                        onClick={() => navigate(`/game/${sg.id}`)}
                                        style={{ flex: 1, padding: '8px', background: 'rgba(0,0,0,0.4)', borderRadius: '10px', cursor: 'pointer', textAlign: 'center' }}
                                    >
                                        <img src={sg.image} alt={sg.title} style={{ width: '100%', height: '60px', objectFit: 'cover', borderRadius: '6px', marginBottom: '4px' }} />
                                        <div style={{ fontSize: '0.75rem', color: '#fff', fontWeight: '700', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sg.title}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* User Reviews Section */}
                <div style={{ marginTop: '40px', padding: '28px', background: 'rgba(15, 23, 42, 0.85)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#fff', fontSize: '1.3rem', margin: '0 0 20px 0' }}>Community Reviews & Star Ratings</h3>

                    {/* Submit Review */}
                    <form onSubmit={handleAddReview} style={{ marginBottom: '24px' }}>
                        <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                            {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} size={20} fill={s <= reviewRating ? '#ffb703' : 'none'} color="#ffb703" onClick={() => setReviewRating(s)} style={{ cursor: 'pointer' }} />
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <input
                                type="text"
                                placeholder="Write your thoughts about gameplay, story, or performance..."
                                value={reviewText}
                                onChange={(e) => setReviewText(e.target.value)}
                                style={{ flex: 1, padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', outline: 'none' }}
                            />
                            <button type="submit" style={{ padding: '0 20px', borderRadius: '12px', background: '#00ffcc', border: 'none', color: '#0f172a', fontWeight: '900', cursor: 'pointer' }}>Submit</button>
                        </div>
                    </form>

                    {/* Review List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {reviews.map((r) => (
                            <div key={r.id} style={{ padding: '14px 18px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#fff', fontWeight: '700', fontSize: '0.9rem', marginBottom: '4px' }}>
                                    <span>{r.author}</span>
                                    <span style={{ color: '#ffb703' }}>⭐ {r.rating} / 5</span>
                                </div>
                                <p style={{ color: '#aaa', fontSize: '0.88rem', margin: 0 }}>{r.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Gameplay Trailer Modal */}
            {showTrailer && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 10005, background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(16px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ width: '100%', maxWidth: '840px', position: 'relative' }}>
                        <button onClick={() => setShowTrailer(false)} style={{ position: 'absolute', top: '-40px', right: 0, background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                            <X size={28} />
                        </button>
                        <div style={{ position: 'relative', paddingTop: '56.25%', background: '#000', borderRadius: '16px', overflow: 'hidden', border: '1px solid #00ffcc' }}>
                            <iframe
                                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                                src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
                                title="Game Trailer"
                                allowFullScreen
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GameDetails;
