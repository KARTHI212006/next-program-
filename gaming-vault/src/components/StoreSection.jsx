import React, { useState } from 'react';
import GameCard from './GameCard';

const games = [
    { id: 1, title: 'Neon Racer', price: 19.99, discount: 20, image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?ixlib=rb-1.2.1&auto=format&fit=crop&w=900&q=60' },
    { id: 2, title: 'Space Warriors', price: 0, discount: 0, image: 'https://images.unsplash.com/photo-1534423861386-85a16f5d13fd?ixlib=rb-1.2.1&auto=format&fit=crop&w=900&q=60' },
    { id: 3, title: 'Medieval Legends', price: 49.99, discount: 0, image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?ixlib=rb-1.2.1&auto=format&fit=crop&w=900&q=60' },
    { id: 4, title: 'Cyber Puzzle', price: 9.99, discount: 50, image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?ixlib=rb-1.2.1&auto=format&fit=crop&w=900&q=60' },
    { id: 5, title: 'Fantasy World', price: 59.99, discount: 10, image: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?ixlib=rb-1.2.1&auto=format&fit=crop&w=900&q=60' },
    { id: 6, title: 'Apex Shooter', price: 0, discount: 0, image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?ixlib=rb-1.2.1&auto=format&fit=crop&w=900&q=60' },
    { id: 7, title: 'Dragon Quest', price: 39.99, discount: 15, image: 'https://images.unsplash.com/photo-1612198188060-c7044b76f0b8?ixlib=rb-1.2.1&auto=format&fit=crop&w=900&q=60' },
    { id: 8, title: 'Quantum Rush', price: 24.99, discount: 0, image: 'https://images.unsplash.com/photo-1538595229947-a6b0b3c57243?ixlib=rb-1.2.1&auto=format&fit=crop&w=900&q=60' },
];

const StoreSection = ({ onSelectGame, onAddToCart, searchQuery, filterPrice }) => {
    const [localSearch, setLocalSearch] = useState('');
    const [localFilter, setLocalFilter] = useState('all');

    const search = localSearch || searchQuery;
    const filter = localFilter || filterPrice;

    const filteredGames = games.filter(game => {
        // Search filter
        if (search && !game.title.toLowerCase().includes(search.toLowerCase())) {
            return false;
        }
        // Price filter
        if (filter === 'free' && game.price !== 0) return false;
        if (filter === 'paid' && game.price === 0) return false;
        if (filter === 'discount' && game.discount === 0) return false;
        if (filter === 'under20' && game.price >= 20) return false;
        if (filter === 'under50' && game.price >= 50) return false;
        return true;
    });

    return (
        <section className="container" style={{ padding: '4rem 2rem' }}>
            {/* Search and Filter Bar */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                marginBottom: '2rem',
                '@media (max-width: 768px)': {
                    flexDirection: 'column'
                }
            }}>
                <div style={{
                    display: 'flex',
                    gap: '1rem',
                    flexWrap: 'wrap'
                }}>
                    <input
                        type="text"
                        placeholder="Search games..."
                        value={localSearch}
                        onChange={e => setLocalSearch(e.target.value)}
                        style={{
                            flex: 1,
                            minWidth: '200px',
                            padding: '0.75rem',
                            borderRadius: '6px',
                            background: 'var(--bg-tertiary)',
                            border: '1px solid var(--glass-border)',
                            color: 'var(--text-primary)',
                            fontSize: '1rem'
                        }}
                    />
                    
                    <select
                        value={localFilter}
                        onChange={e => setLocalFilter(e.target.value)}
                        style={{
                            padding: '0.75rem',
                            borderRadius: '6px',
                            background: 'var(--bg-tertiary)',
                            border: '1px solid var(--glass-border)',
                            color: 'var(--text-primary)',
                            fontSize: '1rem',
                            cursor: 'pointer'
                        }}
                    >
                        <option value="all">All Games</option>
                        <option value="free">Free Games</option>
                        <option value="paid">Paid Games</option>
                        <option value="discount">On Discount</option>
                        <option value="under20">Under $20</option>
                        <option value="under50">Under $50</option>
                    </select>
                </div>
            </div>

            {/* Results Count */}
            <div style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                <p>{filteredGames.length} game(s) found</p>
            </div>

            {/* Games Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: '2rem'
            }}>
                {filteredGames.map(game => (
                    <GameCard 
                        key={game.id} 
                        {...game}
                        onSelectGame={onSelectGame}
                    />
                ))}
            </div>

            {filteredGames.length === 0 && (
                <div style={{
                    textAlign: 'center',
                    padding: '2rem',
                    color: 'var(--text-secondary)'
                }}>
                    <p>No games found matching your search.</p>
                </div>
            )}
        </section>
    );
};

export default StoreSection;
