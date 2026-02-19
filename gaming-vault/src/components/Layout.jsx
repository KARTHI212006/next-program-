
import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        // small timeout to ensure CSS transition runs after mount
        const t = setTimeout(() => setMounted(true), 10);
        return () => clearTimeout(t);
    }, []);

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main className={`page ${mounted ? 'mounted' : ''}`} style={{ flex: 1, marginTop: '80px' }}>
                <Outlet />
            </main>
            <footer className="site-footer">
                <p>&copy; 2024 Gaming Vault. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default Layout;
