import React from 'react';
import { motion } from 'framer-motion';
import { Play, Plus } from 'lucide-react';

const Hero = () => {
    return (
        <section className="hero-section premium-glass">
            {/* Background Image Overlay */}
            <motion.div
                className="hero-bg"
                style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80")' }}
                initial={{ scale: 1.1, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
            />

            {/* Content */}
            <div className="hero-content">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                >
                    <span className="hero-tagline">NEW RELEASE</span>
                    <h2>
                        Cyber <span className="gradient-text">Odyssey</span>
                    </h2>

                    <p>
                        Experience the future of competitive gaming in a boundless neon metropolis.
                        Customize your arsenal, build your legacy, and dominate the arena.
                    </p>

                    <div style={{ display: 'flex', gap: '1.2rem', marginTop: '2.5rem' }}>
                        <motion.button
                            className="btn-primary"
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Play size={18} fill="currentColor" /> Play Now Free
                        </motion.button>
                        <motion.button
                            className="btn-glass"
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Plus size={18} /> Add to Wishlist
                        </motion.button>
                    </div>
                </motion.div>
            </div>

            <style>{`
                .hero-section {
                    height: 80vh;
                    position: relative;
                    display: flex;
                    align-items: center;
                    padding: 0 4rem;
                    margin-top: 100px;
                    overflow: hidden;
                    border-radius: 30px;
                    margin-bottom: 4rem;
                    border: 1px solid rgba(255,255,255,0.05);
                }

                .hero-tagline {
                    font-size: 0.85rem;
                    font-weight: 800;
                    letter-spacing: 4px;
                    color: var(--accent-primary);
                    margin-bottom: 1.5rem;
                    display: block;
                    text-shadow: 0 0 15px rgba(0, 240, 255, 0.3);
                }

                .hero-content h2 {
                    font-size: 4.5rem;
                    font-weight: 900;
                    line-height: 1;
                    margin-bottom: 1.5rem;
                    text-transform: uppercase;
                    letter-spacing: -1px;
                }

                .hero-content p {
                    font-size: 1.25rem;
                    color: rgba(255, 255, 255, 0.7);
                    max-width: 550px;
                    line-height: 1.6;
                }

                @media (max-width: 1024px) {
                    .hero-section { padding: 0 2rem; height: 60vh; margin-top: 80px; }
                    .hero-content h2 { font-size: 3rem; }
                    .hero-content p { font-size: 1rem; }
                }
            `}</style>
        </section>
    );
};

export default Hero;

