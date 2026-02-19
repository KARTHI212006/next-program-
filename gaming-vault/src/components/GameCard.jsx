import React, { useState, useEffect } from 'react';

const GameCard = ({ id, title, image, price, discount, onSelectGame }) => {
    const [avgRating, setAvgRating] = useState('N/A');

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

    return (
        <div
            className="glass-card game-card"
            onClick={() => onSelectGame && onSelectGame({ id, title, image, price, discount })}
        >
            {/* Image with fallback */}
            <div className="game-image">
                <img
                    src={image}
                    alt={title}
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = `https://picsum.photos/seed/game-${id}/800/450`;
                    }}
                />
            </div>

            {/* Content */}
            <div className="game-content">
                <div>
                    <h3 className="game-title">{title}</h3>
                    <div className="game-rating">⭐ {avgRating}</div>
                </div>

                <div className="price-row">
                    {discount && (
                        <span className="discount-pill">-{discount}%</span>
                    )}

                    <div className="price">
                        {discount && (
                            <span className="original-price">₹{Math.round(price * (100 / (100 - discount)) * 83)}</span>
                        )}
                        <span className="current-price">{price === 0 ? 'Free' : `₹${Math.round(price * 83)}`}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GameCard;
