
import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './Navbar';

const Layout = () => {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setMounted(true), 10);
        return () => clearTimeout(t);
    }, []);

    return (
        <div className="app-layout">
            <Navbar />
            <main className={`page ${mounted ? 'mounted' : ''}`}>
                <div className="container">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <Outlet />
                    </motion.div>
                </div>
            </main>
            <footer className="site-footer" style={{ marginLeft: mounted ? '260px' : '0', transition: 'margin 0.3s ease' }}>
                <p>&copy; 2024 Gaming Vault. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default Layout;

