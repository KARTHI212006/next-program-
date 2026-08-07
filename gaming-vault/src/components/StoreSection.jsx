import React, { useState } from 'react';
import GameCard from './GameCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, SlidersHorizontal, ChevronDown } from 'lucide-react';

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
        if (search && !game.title.toLowerCase().includes(search.toLowerCase())) return false;
        if (filter === 'free' && game.price !== 0) return false;
        if (filter === 'paid' && game.price === 0) return false;
        if (filter === 'discount' && game.discount === 0) return false;
        if (filter === 'under20' && game.price >= 20) return false;
        if (filter === 'under50' && game.price >= 50) return false;
        return true;
    });

    return (
        <section className="container store-main-section">
            {/* Header Area */}
            <div className="store-header-glow">
                <div className="store-title-area">
                    <motion.h2
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="section-title-premium"
                    >
                        Explore <span className="gradient-text">Vault Store</span>
                    </motion.h2>
                    <p className="section-subtitle">{filteredGames.length} Premium titles available</p>
                </div>

                {/* Search and Filter Row */}
                <div className="store-controls-premium">
                    <div className="search-wrapper-premium">
                        <Search size={18} className="search-icon-store" />
                        <input
                            type="text"
                            placeholder="Find your next adventure..."
                            value={localSearch}
                            onChange={e => setLocalSearch(e.target.value)}
                        />
                    </div>

                    <div className="filter-wrapper-premium">
                        <SlidersHorizontal size={18} className="filter-icon" />
                        <select
                            value={localFilter}
                            onChange={e => setLocalFilter(e.target.value)}
                        >
                            <option value="all">Discover All</option>
                            <option value="free">Free to Play</option>
                            <option value="paid">Premium Paid</option>
                            <option value="discount">Special Offers</option>
                            <option value="under20">Under ₹1500</option>
                            <option value="under50">Under ₹4000</option>
                        </select>
                        <ChevronDown size={16} className="select-chevron" />
                    </div>
                </div>
            </div>

            {/* Games Grid */}
            <motion.div
                layout
                className="games-grid-premium"
            >
                <AnimatePresence>
                    {filteredGames.map(game => (
                        <GameCard
                            key={game.id}
                            {...game}
                            onSelectGame={onSelectGame}
                        />
                    ))}
                </AnimatePresence>
            </motion.div>

            {filteredGames.length === 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="no-results-premium"
                >
                    <div className="empty-icon">🎮</div>
                    <h3>No Games Found</h3>
                    <p>Try adjusting your search or filters to see more titles.</p>
                    <button onClick={() => { setLocalSearch(''); setLocalFilter('all'); }} className="btn-glass">Reset Filters</button>
                </motion.div>
            )}

            <style>{`
                .store-main-section {
                    padding: 4rem 2rem;
                    position: relative;
                }

                .store-header-glow {
                    margin-bottom: 3rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                    gap: 2rem;
                    flex-wrap: wrap;
                }

                .section-title-premium {
                    font-size: 2.5rem;
                    font-weight: 800;
                    margin-bottom: 0.5rem;
                }

                .section-subtitle {
                    color: rgba(255, 255, 255, 0.4);
                    font-size: 1rem;
                }

                .store-controls-premium {
                    display: flex;
                    gap: 1rem;
                    flex: 1;
                    max-width: 700px;
                    justify-content: flex-end;
                }

                .search-wrapper-premium {
                    position: relative;
                    flex: 1;
                    min-width: 250px;
                }

                .search-icon-store {
                    position: absolute;
                    left: 15px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: rgba(255, 255, 255, 0.3);
                }

                .search-wrapper-premium input {
                    width: 100%;
                    height: 50px;
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 15px;
                    padding: 0 15px 0 45px;
                    color: white;
                    font-size: 0.95rem;
                    transition: all 0.3s ease;
                    backdrop-filter: blur(10px);
                }

                .search-wrapper-premium input:focus {
                    background: rgba(255, 255, 255, 0.06);
                    border-color: var(--accent-primary);
                    box-shadow: 0 0 25px rgba(0, 240, 255, 0.1);
                    outline: none;
                }

                .filter-wrapper-premium {
                    position: relative;
                    min-width: 180px;
                }

                .filter-icon {
                    position: absolute;
                    left: 15px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: rgba(255, 255, 255, 0.3);
                    pointer-events: none;
                }

                .select-chevron {
                    position: absolute;
                    right: 15px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: rgba(255, 255, 255, 0.3);
                    pointer-events: none;
                }

                .filter-wrapper-premium select {
                    width: 100%;
                    height: 50px;
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 15px;
                    padding: 0 40px;
                    color: white;
                    font-size: 0.95rem;
                    appearance: none;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    backdrop-filter: blur(10px);
                }

                .filter-wrapper-premium select:focus {
                    background: rgba(255, 255, 255, 0.06);
                    border-color: var(--accent-primary);
                    outline: none;
                }

                .games-grid-premium {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                    gap: 2rem;
                }

                .no-results-premium {
                    text-align: center;
                    padding: 5rem 2rem;
                    background: rgba(255, 255, 255, 0.02);
                    border-radius: 30px;
                    border: 1px dashed rgba(255, 255, 255, 0.1);
                    margin-top: 2rem;
                }

                .empty-icon {
                    font-size: 3rem;
                    margin-bottom: 1rem;
                    opacity: 0.5;
                }

                .no-results-premium h3 {
                    font-size: 1.5rem;
                    margin-bottom: 0.5rem;
                }

                .no-results-premium p {
                    color: rgba(255, 255, 255, 0.4);
                    margin-bottom: 2rem;
                }

                @media (max-width: 768px) {
                    .store-header-glow { flex-direction: column; align-items: flex-start; }
                    .store-controls-premium { width: 100%; flex-direction: column; }
                    .search-wrapper-premium, .filter-wrapper-premium { width: 100%; }
                }
            `}</style>
        </section>
    );
};

export default StoreSection;

