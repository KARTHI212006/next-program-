import React from 'react';

const Hero = () => {
    return (
        <section className="hero-section">
            {/* Background Image Overlay */}
            <div className="hero-bg" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80")' }} />

            {/* Content */}
            <div className="hero-content">
                <h2>
                    Cyber <span className="gradient-text">Odyssey</span>
                </h2>

                <p>
                    Experience the future of competitive gaming in a boundless neon metropolis.
                    Customize your arsenal, build your legacy, and dominate the arena.
                </p>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn-primary">
                        Play Now Free
                    </button>
                    <button className="btn-glass">
                        Add to Wishlist
                    </button>
                </div>
            </div>
        </section>
    );
};

export default Hero;
