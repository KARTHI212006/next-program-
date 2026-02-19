import React from 'react';

const Cart = ({ items, onRemove, onCheckout }) => {
  const total = items.reduce((sum, item) => {
    const price = item.price * (1 - (item.discount || 0) / 100);
    return sum + price;
  }, 0);

  return (
    <div style={{ paddingTop: '100px' }}>
      <div className="container" style={{ padding: '2rem' }}>
        <h1 style={{ marginBottom: '2rem' }}>Shopping Cart</h1>

        {items.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            background: 'var(--bg-secondary)',
            borderRadius: '12px',
            border: '1px solid var(--glass-border)'
          }}>
            <h2 style={{ marginBottom: '1rem' }}>Your cart is empty</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Add some games to get started!</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gap: '1.5rem', marginBottom: '2rem' }}>
              {items.map(item => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    gap: '1.5rem',
                    background: 'var(--bg-secondary)',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    border: '1px solid var(--glass-border)',
                    alignItems: 'center'
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      const seed = (item.title || 'game').toLowerCase().replace(/[^a-z0-9]+/g, '-');
                      e.currentTarget.src = `https://picsum.photos/seed/${seed}/400/400`;
                    }}
                    style={{
                      width: '120px',
                      height: '120px',
                      borderRadius: '8px',
                      objectFit: 'cover'
                    }}
                  />

                  <div style={{ flex: 1 }}>
                    <h3 style={{ marginBottom: '0.5rem' }}>{item.title}</h3>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      {item.discount > 0 && (
                        <>
                          <span style={{
                            textDecoration: 'line-through',
                            color: 'var(--text-muted)',
                            fontSize: '0.9rem'
                          }}>
                            ₹{Math.round(item.price * 83)}
                          </span>
                          <span style={{
                            background: 'var(--accent-secondary)',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            fontSize: '0.85rem',
                            fontWeight: 'bold'
                          }}>
                            -{item.discount}%
                          </span>
                        </>
                      )}
                      <span style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                        {item.price === 0 ? 'FREE' : `₹${Math.round(item.price * (1 - item.discount / 100) * 83)}`}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onRemove(item.id)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: 'rgba(255, 0, 0, 0.2)',
                      border: '1px solid rgba(255, 0, 0, 0.5)',
                      color: '#ff6b6b',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      transition: 'all 0.3s'
                    }}
                    onMouseEnter={e => {
                      e.target.style.background = 'rgba(255, 0, 0, 0.3)';
                    }}
                    onMouseLeave={e => {
                      e.target.style.background = 'rgba(255, 0, 0, 0.2)';
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            {/* Checkout Summary */}
            <div style={{
              background: 'var(--bg-secondary)',
              padding: '2rem',
              borderRadius: '12px',
              border: '1px solid var(--glass-border)',
              minWidth: '300px'
            }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Order Summary</h3>

              <div style={{
                display: 'grid',
                gap: '1rem',
                marginBottom: '1.5rem',
                paddingBottom: '1.5rem',
                borderBottom: '1px solid var(--glass-border)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Items: {items.length}</span>
                  <span>₹{Math.round(items.reduce((sum, item) => sum + item.price, 0) * 83)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Discount:</span>
                  <span style={{ color: 'var(--accent-secondary)' }}>
                    -₹{Math.round(items.reduce((sum, item) => sum + (item.price * item.discount / 100), 0) * 83)}
                  </span>
                </div>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.2rem',
                fontWeight: 'bold',
                marginBottom: '1.5rem'
              }}>
                <span>Total:</span>
                <span style={{ color: 'var(--accent-primary)' }}>${total.toFixed(2)}</span>
              </div>

              <button
                onClick={onCheckout}
                style={{
                  width: '100%',
                  padding: '1rem',
                  background: 'var(--gradient-main)',
                  border: 'none',
                  color: 'white',
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  transition: 'transform 0.2s'
                }}
                onMouseEnter={e => e.target.style.transform = 'scale(1.02)'}
                onMouseLeave={e => e.target.style.transform = 'scale(1)'}
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Cart;
