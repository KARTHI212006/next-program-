import React, { useState } from 'react';
import { REAL_GAMES } from '../data/gameData';
import { Star, ThumbsUp, MessageSquare, ShieldCheck, Flame, Users, Send } from 'lucide-react';
import { getGameReviews, addGameReview, toggleReviewHelpful } from '../services/rewardService';

const Community = () => {
    const [selectedGameId, setSelectedGameId] = useState(REAL_GAMES[0]?.id || 1);
    const [reviews, setReviews] = useState(getGameReviews(selectedGameId));
    const [newReviewText, setNewReviewText] = useState('');
    const [newRating, setNewRating] = useState(5);

    const selectedGame = REAL_GAMES.find((g) => g.id === parseInt(selectedGameId)) || REAL_GAMES[0];

    const handleGameChange = (id) => {
        setSelectedGameId(id);
        setReviews(getGameReviews(id));
    };

    const handleSubmitReview = (e) => {
        e.preventDefault();
        if (!newReviewText.trim()) return;
        const updated = addGameReview(selectedGameId, {
            author: 'ProGamerX',
            rating: newRating,
            text: newReviewText
        });
        setReviews(updated);
        setNewReviewText('');
    };

    const handleLike = (reviewId) => {
        const updated = toggleReviewHelpful(selectedGameId, reviewId);
        setReviews(updated);
    };

    return (
        <div style={{ padding: '40px 24px', maxWidth: '1200px', margin: '0 auto', color: '#fff' }}>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '2.5rem', margin: '0 0 10px 0', background: 'linear-gradient(135deg, #00ffff, #7000ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    GAMER COMMUNITY & REVIEWS HUB
                </h1>
                <p style={{ color: '#aaa', fontSize: '1rem' }}>Read verified reviews, discuss gameplay tactics, rate titles & earn NXT Coins!</p>
            </div>

            {/* Game Selector bar */}
            <div style={{ padding: '16px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '16px', border: '1px solid rgba(0,255,204,0.3)', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ color: '#00ffcc', fontWeight: '700', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>SELECT COMMUNITY FEED:</span>
                <select
                    value={selectedGameId}
                    onChange={(e) => handleGameChange(e.target.value)}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: '10px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', fontSize: '0.95rem' }}
                >
                    {REAL_GAMES.map((g) => (
                        <option key={g.id} value={g.id}>{g.title} ({g.rating} ⭐)</option>
                    ))}
                </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '32px' }}>
                {/* Main Feed */}
                <div>
                    {/* Write Review Card */}
                    <div style={{ padding: '24px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.1)', marginBottom: '32px' }}>
                        <h3 style={{ margin: '0 0 14px 0', color: '#fff', fontSize: '1.2rem' }}>Write a Review for {selectedGame.title}</h3>
                        <form onSubmit={handleSubmitReview}>
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', alignItems: 'center' }}>
                                <span style={{ color: '#aaa', fontSize: '0.85rem' }}>Your Rating:</span>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        size={20}
                                        onClick={() => setNewRating(star)}
                                        fill={star <= newRating ? '#ffb703' : 'none'}
                                        color="#ffb703"
                                        style={{ cursor: 'pointer' }}
                                    />
                                ))}
                            </div>
                            <textarea
                                value={newReviewText}
                                onChange={(e) => setNewReviewText(e.target.value)}
                                placeholder="What did you think of the story, graphics, and performance? Earn +50 Coins upon review submit!"
                                rows={3}
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    borderRadius: '12px',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(255, 255, 255, 0.15)',
                                    color: '#fff',
                                    outline: 'none',
                                    fontSize: '0.9rem',
                                    resize: 'none',
                                    marginBottom: '12px'
                                }}
                            />
                            <button
                                type="submit"
                                style={{
                                    padding: '10px 20px',
                                    borderRadius: '10px',
                                    background: 'linear-gradient(135deg, #00ffff, #7000ff)',
                                    border: 'none',
                                    color: '#0f172a',
                                    fontWeight: '900',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                }}
                            >
                                <Send size={16} /> Submit Review (+50 Coins)
                            </button>
                        </form>
                    </div>

                    {/* Review List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {reviews.length === 0 ? (
                            <div style={{ padding: '30px', textAlign: 'center', color: '#aaa', background: 'rgba(255,255,255,0.02)', borderRadius: '16px' }}>
                                Be the first gamer to write a review for {selectedGame.title}!
                            </div>
                        ) : (
                            reviews.map((r) => (
                                <div key={r.id} style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <img src={r.avatar} alt={r.author} style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }} />
                                            <div>
                                                <div style={{ color: '#fff', fontWeight: '700', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    {r.author}
                                                    {r.verified && (
                                                        <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '6px', background: 'rgba(0,255,136,0.15)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.3)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <ShieldCheck size={12} /> Verified Purchase
                                                        </span>
                                                    )}
                                                </div>
                                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{r.date}</span>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '2px' }}>
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} size={16} fill={i < r.rating ? '#ffb703' : 'none'} color="#ffb703" />
                                            ))}
                                        </div>
                                    </div>

                                    <p style={{ color: '#e2e8f0', fontSize: '0.92rem', lineHeight: '1.5', margin: '0 0 14px 0' }}>{r.text}</p>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                        <button
                                            onClick={() => handleLike(r.id)}
                                            style={{
                                                background: 'rgba(255,255,255,0.05)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: '8px',
                                                padding: '6px 12px',
                                                color: '#00ffcc',
                                                fontSize: '0.8rem',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px'
                                            }}
                                        >
                                            <ThumbsUp size={14} /> Helpful ({r.helpfulCount || 0})
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Sidebar Stats */}
                <div>
                    <div style={{ padding: '24px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '20px', border: '1px solid rgba(0, 255, 204, 0.3)', marginBottom: '24px' }}>
                        <h4 style={{ color: '#00ffcc', margin: '0 0 12px 0', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Flame size={18} /> Community Leaderboard
                        </h4>
                        {[
                            { name: 'CyberKnight99', reviews: 28, rank: '🥇' },
                            { name: 'ShadowGamer', reviews: 22, rank: '🥈' },
                            { name: 'VortexPlayer', reviews: 19, rank: '🥉' }
                        ].map((user) => (
                            <div key={user.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.88rem' }}>
                                <span>{user.rank} {user.name}</span>
                                <span style={{ color: '#aaa' }}>{user.reviews} reviews</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Community;
