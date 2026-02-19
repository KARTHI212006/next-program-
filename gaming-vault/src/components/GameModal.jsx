import React, { useState } from 'react';

const GameModal = ({ game, onClose, onAddToCart, inLibrary }) => {
  return (
    <div className="game-modal-overlay">
      <div className="game-modal">
        <button className="modal-close" onClick={onClose}>×</button>

        <div className="modal-image">
          <img
            src={game.image}
            alt={game.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              const seed = (game.title || 'game').toLowerCase().replace(/[^a-z0-9]+/g, '-');
              e.currentTarget.src = `https://picsum.photos/seed/${seed}/1200/675`;
            }}
          />
        </div>

        <h2 style={{ marginBottom: '0.5rem' }}>{game.title}</h2>

        <div className="modal-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '1.5rem', color: 'var(--accent-primary)', fontWeight: 'bold' }}>
            {game.price === 0 ? 'FREE' : `₹${Math.round(game.price * 83)}`}
          </div>
          {game.discount > 0 && (
            <div style={{ background: 'var(--accent-secondary)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.9rem', fontWeight: 'bold' }}>
              -{game.discount}% OFF
            </div>
          )}
          {inLibrary && (
            <div style={{ background: 'var(--accent-primary)', color: 'var(--bg-primary)', padding: '0.25rem 0.75rem', borderRadius: '4px', fontSize: '0.9rem', fontWeight: 'bold' }}>
              In Library
            </div>
          )}
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <h3>Community Rating</h3>
          <div style={{ fontSize: '1.3rem', color: 'var(--accent-primary)', fontWeight: 'bold' }}>
            ⭐ {avgRating} / 5 ({reviews.length} reviews)
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <h3>Description</h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            Experience an epic gaming adventure with stunning graphics and immersive gameplay.
            This game offers hours of entertainment with engaging storyline and challenging missions.
          </p>
        </div>

        {!inLibrary && (
          <button
            onClick={() => {
              onAddToCart(game);
              onClose();
            }}
            className="modal-add-btn"
          >
            Add to Cart
          </button>
        )}

        <div style={{ marginBottom: '1.5rem' }}>
          <h3>Write a Review</h3>
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ marginBottom: '0.5rem' }}>Rating:</div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setUserRating(star)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.5rem',
                    cursor: 'pointer',
                    opacity: star <= userRating ? 1 : 0.3
                  }}
                >
                  ⭐
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={review}
            onChange={e => setReview(e.target.value)}
            placeholder="Write your review..."
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '6px',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-primary)',
              fontFamily: 'inherit',
              resize: 'vertical',
              minHeight: '80px',
              marginBottom: '0.5rem'
            }}
          />

          <button
            onClick={handleSubmitReview}
            disabled={userRating === 0 || !review.trim()}
            style={{
              padding: '0.5rem 1rem',
              background: userRating > 0 && review.trim() ? 'var(--accent-primary)' : 'var(--text-muted)',
              border: 'none',
              color: 'var(--bg-primary)',
              borderRadius: '6px',
              cursor: userRating > 0 && review.trim() ? 'pointer' : 'not-allowed',
              fontWeight: 'bold'
            }}
          >
            Submit Review
          </button>
        </div>

        {reviews.length > 0 && (
          <div>
            <h3>Recent Reviews</h3>
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {reviews.slice().reverse().map(r => (
                <div key={r.id} className="review-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <div style={{ color: 'var(--accent-primary)' }}>{'⭐'.repeat(r.rating)}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{r.date}</div>
                  </div>
                  <p style={{ color: 'var(--text-secondary)' }}>{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
          <div>
            <h3>Recent Reviews</h3>
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {reviews.slice().reverse().map(r => (
                <div
                  key={r.id}
                  style={{
                    background: 'var(--bg-tertiary)',
                    padding: '1rem',
                    borderRadius: '6px',
                    marginBottom: '0.75rem',
                    borderLeft: '3px solid var(--accent-primary)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <div style={{ color: 'var(--accent-primary)' }}>{'⭐'.repeat(r.rating)}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{r.date}</div>
                  </div>
                  <p style={{ color: 'var(--text-secondary)' }}>{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        }
      </div>
    </div>
  
};

export default GameModal;
