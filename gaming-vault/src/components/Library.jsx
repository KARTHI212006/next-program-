import React from 'react';

const Library = ({ games, onRemoveGame }) => {
  return (
    <div style={{ paddingTop: '100px' }}>
      <div className="container" style={{ padding: '2rem' }}>
        <h1 style={{ marginBottom: '2rem' }}>My Library</h1>

        {games.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            background: 'var(--bg-secondary)',
            borderRadius: '12px',
            border: '1px solid var(--glass-border)'
          }}>
            <h2 style={{ marginBottom: '1rem' }}>Your vault is empty</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Go to the store and purchase some games to get started!</p>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
              <p>You own {games.length} game(s)</p>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '2rem'
            }}>
              {games.map(game => (
                <div
                  key={game.id}
                  style={{
                    borderRadius: '12px',
                    overflow: 'hidden',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--glass-border)',
                    transition: 'all 0.3s',
                    transform: 'scale(1)'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'scale(1.05)';
                    e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 240, 255, 0.2)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0)';
                  }}
                >
                  {/* Game Image */}
                  <div style={{
                    width: '100%',
                    height: '200px',
                    backgroundImage: `url(${game.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative'
                  }}>
                    {/* Play Button Overlay */}
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(0, 0, 0, 0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'background 0.3s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(0, 0, 0, 0.3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(0, 0, 0, 0.5)'}
                    >
                      <button
                        style={{
                          width: '60px',
                          height: '60px',
                          background: 'var(--accent-primary)',
                          border: 'none',
                          borderRadius: '50%',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.5rem',
                          transition: 'transform 0.2s'
                        }}
                        onMouseEnter={e => e.target.style.transform = 'scale(1.1)'}
                        onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                      >
                        ▶
                      </button>
                    </div>
                  </div>

                  {/* Game Info */}
                  <div style={{ padding: '1rem' }}>
                    <h3 style={{ marginBottom: '0.75rem', fontSize: '1.1rem', fontWeight: 'bold' }}>
                      {game.title}
                    </h3>

                    <div style={{
                      display: 'flex',
                      gap: '0.5rem',
                      marginBottom: '1rem',
                      flexWrap: 'wrap'
                    }}>
                      {game.discount > 0 && (
                        <span style={{
                          background: 'var(--accent-secondary)',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold'
                        }}>
                          -{game.discount}% OFF
                        </span>
                      )}
                      <span style={{
                        background: 'var(--accent-primary)',
                        color: 'var(--bg-primary)',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        fontWeight: 'bold'
                      }}>
                        Owned
                      </span>
                    </div>

                    <button
                      onClick={() => onRemoveGame(game.id)}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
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
                      Remove from Library
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Library;
