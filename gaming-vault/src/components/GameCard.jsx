import React, { useState, useEffect, memo } from 'react';
import { motion } from 'framer-motion';
import { Star, ShoppingCart } from 'lucide-react';

const GameCard = memo(({ id, title, image, price, discount, onSelectGame }) => {
    const [avgRating, setAvgRating] = useState('0.0');

    useEffect(() => {
        const reviews = localStorage.getItem(`reviews_${id}`);
        if (reviews) {
            const parsed = JSON.parse(reviews);
            if (parsed.length > 0) {
                const avg = (parsed.reduce((sum, r) => sum + r.rating, 0) / parsed.length).toFixed(1);
                setAvgRating(avg);
            }
        }
    }, [id]);

    const formattedPrice = price === 0 ? 'Free' : `₹${Math.round(price * 80)}`;
    const originalPrice = discount ? `₹${Math.round(price * (100 / (100 - discount)) * 80)}` : null;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -8 }}
            className="premium-glass game-card-premium"
            onClick={() => onSelectGame && onSelectGame({ id, title, image, price, discount })}
        >
            <div className="game-card-image-wrapper">
                <img
                    src={image}
                    alt={title}
                    loading="lazy"
                    decoding="async"
                    className="game-card-img"
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = `https://picsum.photos/seed/game-${id}/800/450`;
                    }}
                />
                {discount > 0 && (
                    <div className="game-card-badge">-{discount}%</div>
                )}
                <div className="game-card-overlay">
                    <button className="btn-primary-small">View Details</button>
                </div>
            </div>

            <div className="game-card-info">
                <div className="game-card-header">
                    <h3 className="game-card-title">{title}</h3>
                    <div className="game-card-rating">
                        <Star size={14} fill="var(--accent-primary)" color="var(--accent-primary)" />
                        <span>{avgRating !== '0.0' ? avgRating : '4.8'}</span>
                    </div>
                </div>

                <div className="game-card-footer">
                    <div className="game-card-price-container">
                        {originalPrice && (
                            <span className="game-card-original-price">{originalPrice}</span>
                        )}
                        <span className="game-card-current-price">{formattedPrice}</span>
                    </div>
                    <motion.button
                        className="game-card-cart-btn"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <ShoppingCart size={18} />
                    </motion.button>
                </div>
            </div>

            <style>{`
                .game-card-premium {
                    border-radius: 20px;
                    overflow: hidden;
                    cursor: pointer;
                    transition: border-color 0.3s ease, box-shadow 0.3s ease;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    will-change: transform;
                    transform: translateZ(0);
                }

                .game-card-premium:hover {
                    border-color: rgba(0, 240, 255, 0.4);
                    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.4), 0 0 20px rgba(0, 240, 255, 0.1);
                }

                .game-card-image-wrapper {
                    position: relative;
                    height: 180px;
                    overflow: hidden;
                    background: rgba(0,0,0,0.3);
                }

                .game-card-img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: transform 0.5s ease;
                    will-change: transform;
                }

                .game-card-premium:hover .game-card-img {
                    transform: scale(1.08);
                }

                .game-card-badge {
                    position: absolute;
                    top: 12px;
                    left: 12px;
                    background: var(--accent-secondary);
                    color: white;
                    padding: 4px 10px;
                    border-radius: 8px;
                    font-weight: 800;
                    font-size: 0.75rem;
                    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
                }

                .game-card-overlay {
                    position: absolute;
                    inset: 0;
                    background: rgba(0, 0, 0, 0.4);
                    backdrop-filter: blur(4px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    opacity: 0;
                    transition: opacity 0.3s ease;
                }

                .game-card-premium:hover .game-card-overlay {
                    opacity: 1;
                }

                .btn-primary-small {
                    background: var(--gradient-main);
                    color: white;
                    padding: 8px 16px;
                    border-radius: 8px;
                    font-weight: 700;
                    font-size: 0.8rem;
                    border: none;
                    cursor: pointer;
                }

                .game-card-info {
                    padding: 1.25rem;
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                }

                .game-card-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 10px;
                    margin-bottom: 1rem;
                }

                .game-card-title {
                    font-size: 1.1rem;
                    font-weight: 700;
                    color: white;
                    line-height: 1.2;
                }

                .game-card-rating {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    background: rgba(255, 255, 255, 0.05);
                    padding: 4px 8px;
                    border-radius: 8px;
                    font-size: 0.8rem;
                    font-weight: 600;
                    color: var(--accent-primary);
                }

                .game-card-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .game-card-price-container {
                    display: flex;
                    flex-direction: column;
                }

                .game-card-original-price {
                    font-size: 0.75rem;
                    color: rgba(255, 255, 255, 0.4);
                    text-decoration: line-through;
                }

                .game-card-current-price {
                    font-size: 1.1rem;
                    font-weight: 800;
                    color: white;
                }

                .game-card-cart-btn {
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    color: var(--accent-primary);
                    width: 38px;
                    height: 38px;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .game-card-cart-btn:hover {
                    background: var(--accent-primary);
                    color: var(--bg-primary);
                    border-color: var(--accent-primary);
                }
            `}</style>
        </motion.div>
    );
});

export default GameCard;
