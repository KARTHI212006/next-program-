import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Search, User, Gamepad2, LayoutGrid, Users, LogOut, Settings, Heart, Zap, Mail, LogIn, UserPlus, Menu, X, ChevronDown, Bell, Shield, Gift, ArrowLeftRight, Tv, BarChart3, Coins, Award } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { signOut } from '../services/authService';
import { getUserRewards } from '../services/rewardService';
import VoiceSearch from './VoiceSearch';
import LuckySpinModal from './LuckySpinModal';
import HardwareCheckerModal from './HardwareCheckerModal';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/glass.css';

const Navbar = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isScrolled, setIsScrolled] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showSpinModal, setShowSpinModal] = useState(false);
    const [showHwChecker, setShowHwChecker] = useState(false);
    const [rewards, setRewards] = useState(getUserRewards());
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        const updateRewards = () => setRewards(getUserRewards());

        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('user-rewards-updated', updateRewards);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('user-rewards-updated', updateRewards);
        };
    }, []);

    const handleSearch = (e) => {
        if (e.key === 'Enter' && searchTerm.trim()) {
            navigate(`/?q=${encodeURIComponent(searchTerm)}`);
            setSearchTerm('');
        }
    };

    const handleVoiceSearchResult = (text) => {
        setSearchTerm(text);
        navigate(`/?q=${encodeURIComponent(text)}`);
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    return (
        <>
            {/* Sidebar Navigation */}
            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo">
                    <Link to="/" onClick={() => setIsSidebarOpen(false)} style={{ textDecoration: 'none' }}>
                        <h1 className="gradient-text navbar-title" style={{ fontSize: '1.4rem', fontWeight: '900', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Gamepad2 size={28} color="#00ffff" />
                            VAULT
                        </h1>
                    </Link>
                </div>

                <nav className="sidebar-nav">
                    <NavLink to="/" end className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"} onClick={() => setIsSidebarOpen(false)}>
                        <LayoutGrid size={20} /> Store
                    </NavLink>
                    <NavLink to="/library" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"} onClick={() => setIsSidebarOpen(false)}>
                        <Gamepad2 size={20} /> Library
                    </NavLink>
                    <NavLink to="/wishlist" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"} onClick={() => setIsSidebarOpen(false)}>
                        <Heart size={20} /> Wishlist
                    </NavLink>
                    <NavLink to="/hot-deals" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"} onClick={() => setIsSidebarOpen(false)}>
                        <Zap size={20} /> Hot Deals
                    </NavLink>
                    <NavLink to="/compare" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"} onClick={() => setIsSidebarOpen(false)}>
                        <ArrowLeftRight size={20} /> Game Compare
                    </NavLink>
                    <NavLink to="/community" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"} onClick={() => setIsSidebarOpen(false)}>
                        <Users size={20} /> Community
                    </NavLink>
                    <NavLink to="/friends" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"} onClick={() => setIsSidebarOpen(false)}>
                        <UserPlus size={20} /> Friends & Squad
                    </NavLink>
                    <NavLink to="/streams" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"} onClick={() => setIsSidebarOpen(false)}>
                        <Tv size={20} /> Live Streams
                    </NavLink>
                    <NavLink to="/profile" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"} onClick={() => setIsSidebarOpen(false)}>
                        <Award size={20} /> Achievements
                    </NavLink>
                    <NavLink to="/admin" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"} onClick={() => setIsSidebarOpen(false)}>
                        <BarChart3 size={20} /> Admin Telemetry
                    </NavLink>
                </nav>

                <div className="sidebar-footer">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', background: 'rgba(112, 0, 255, 0.1)', borderRadius: '12px', border: '1px solid rgba(112, 0, 255, 0.2)' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00ff88', boxShadow: '0 0 10px #00ff88' }}></div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>NXT Engine Online</span>
                    </div>
                </div>
            </aside>

            {/* Top Header Bar */}
            <header className={`top-header ${isScrolled ? 'scrolled' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                    <button className="mobile-menu-btn" onClick={toggleSidebar} style={{ display: 'none', color: 'white' }}>
                        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>

                    {/* Search & Voice Search */}
                    <div className="header-search" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className={`search-box ${searchTerm ? 'active' : ''}`}>
                            <Search size={18} className="search-icon" />
                            <input
                                type="text"
                                placeholder="Search games, genres, creators..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={handleSearch}
                            />
                        </div>
                        <VoiceSearch onSearch={handleVoiceSearchResult} />
                    </div>
                </div>

                <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {/* Lucky Spin Wheel Button */}
                    <button
                        onClick={() => setShowSpinModal(true)}
                        style={{
                            background: 'linear-gradient(135deg, rgba(255,0,128,0.2), rgba(112,0,255,0.3))',
                            border: '1px solid #ff0080',
                            borderRadius: '20px',
                            padding: '6px 12px',
                            color: '#fff',
                            fontWeight: '700',
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            cursor: 'pointer',
                            boxShadow: '0 0 15px rgba(255,0,128,0.3)'
                        }}
                    >
                        <Gift size={16} color="#ff0080" /> Lucky Spin
                    </button>

                    <button
                        onClick={() => setShowHwChecker(true)}
                        style={{
                            background: 'rgba(0, 255, 204, 0.1)',
                            border: '1px solid #00ffcc',
                            borderRadius: '20px',
                            padding: '6px 12px',
                            color: '#00ffcc',
                            fontWeight: '700',
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            cursor: 'pointer'
                        }}
                    >
                        <Shield size={16} /> PC Check
                    </button>

                    {/* Coins Counter Pill */}
                    <div
                        onClick={() => navigate('/profile')}
                        style={{
                            background: 'rgba(0, 255, 204, 0.1)',
                            border: '1px solid rgba(0, 255, 204, 0.3)',
                            borderRadius: '20px',
                            padding: '6px 12px',
                            color: '#00ffcc',
                            fontWeight: '900',
                            fontSize: '0.82rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            cursor: 'pointer'
                        }}
                    >
                        <Coins size={16} /> {rewards.coins || 450} Coins
                    </div>

                    {user ? (
                        <div style={{ position: 'relative' }}>
                            <motion.div
                                onClick={() => setShowProfileMenu(!showProfileMenu)}
                                className="profile-pill-premium"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <div className="avatar-container">
                                    <img
                                        src={user.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${user.user_metadata?.username || user.username || 'User'}&background=0D8ABC&color=fff`}
                                        alt="Avatar"
                                    />
                                    <div className="online-indicator"></div>
                                </div>
                                <div className="user-info-brief user-name-header">
                                    <span className="user-displayName">
                                        {user.user_metadata?.username || user.username || 'ProGamerX'}
                                    </span>
                                    <span className="user-status-text">LVL {rewards.level || 3}</span>
                                </div>
                                <ChevronDown size={16} className={`chevron-icon ${showProfileMenu ? 'rotate' : ''}`} />
                            </motion.div>

                            <AnimatePresence>
                                {showProfileMenu && (
                                    <motion.div
                                        className="profile-menu-premium glass-panel"
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.2, ease: "easeOut" }}
                                    >
                                        <div className="menu-header-premium">
                                            <div className="user-details-large">
                                                <div className="user-avatar-large">
                                                    <img src={user.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${user.user_metadata?.username || user.username || 'User'}&background=0D8ABC&color=fff`} alt="" />
                                                </div>
                                                <div className="user-text-large">
                                                    <div className="user-name-large">{user.user_metadata?.username || user.username || 'User'}</div>
                                                    <div className="user-email-large">{user.email}</div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="menu-sections-premium">
                                            <div className="menu-section-label">ACCOUNT</div>
                                            <button onClick={() => { navigate('/profile'); setShowProfileMenu(false); }} className="menu-item-premium"><User size={18} /> My Profile & Badges</button>
                                            <button onClick={() => { navigate('/admin'); setShowProfileMenu(false); }} className="menu-item-premium"><BarChart3 size={18} /> Admin Telemetry</button>
                                            <div className="menu-separator"></div>
                                            <button onClick={handleLogout} className="menu-item-premium logout-premium">
                                                <LogOut size={18} /> Sign Out
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                            <Link to="/login" className="login-link-premium">Login</Link>
                            <Link to="/register" className="btn-primary signup-link-premium">Sign Up</Link>
                        </div>
                    )}
                </div>
            </header>

            {/* Modals */}
            <LuckySpinModal isOpen={showSpinModal} onClose={() => setShowSpinModal(false)} />
            <HardwareCheckerModal isOpen={showHwChecker} onClose={() => setShowHwChecker(false)} />
        </>
    );
};

export default Navbar;
