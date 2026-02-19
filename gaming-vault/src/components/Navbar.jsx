import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Search, User, Gamepad2, LayoutGrid, Users, LogOut, Settings, Heart, Zap, Info, Mail, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { signOut } from '../services/authService';
import '../styles/glass.css';

const Navbar = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isScrolled, setIsScrolled] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleSearch = (e) => {
        if (e.key === 'Enter' && searchTerm.trim()) {
            navigate(`/?q=${encodeURIComponent(searchTerm)}`);
            setSearchTerm('');
        }
    };

    return (
        <nav className={`glass-panel site-nav ${isScrolled ? 'scrolled' : ''}`}>
            <div className="nav-left">
                <Link to="/" style={{ textDecoration: 'none' }}>
                    <h1 className="gradient-text navbar-title" style={{ fontSize: '1.4rem', fontWeight: '900', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Gamepad2 size={24} color="#00ffff" />
                        GAME VAULT
                    </h1>
                </Link>

                <div style={{ display: 'flex', gap: '14px', alignItems: 'center', paddingLeft: '6px', marginTop: '2px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(112, 0, 255, 0.15)', borderRadius: '20px', border: '1px solid rgba(112, 0, 255, 0.3)', animation: 'subtleGlow 3s ease-in-out infinite' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: '600', background: 'linear-gradient(135deg, #00ffff, #7000ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>50+</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Games</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(0, 255, 136, 0.15)', borderRadius: '20px', border: '1px solid rgba(0, 255, 136, 0.3)' }}>
                        <span style={{ fontSize: '0.8rem', color: '#00ff88', fontWeight: '600' }}>●</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Live</span>
                    </div>
                </div>

                <div className="nav-links">
                    <NavLink
                        to="/"
                        className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                        style={({ isActive }) => ({
                            color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                            fontWeight: isActive ? 'bold' : 'normal',
                            display: 'flex', alignItems: 'center', gap: '8px',
                            textDecoration: 'none',
                            fontSize: '1rem',
                            transition: 'color 0.3s'
                        })}
                    >
                        <LayoutGrid size={18} /> Store
                    </NavLink>

                    <NavLink
                        to="/library"
                        className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                        style={({ isActive }) => ({
                            color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                            fontWeight: isActive ? 'bold' : 'normal',
                            display: 'flex', alignItems: 'center', gap: '8px',
                            textDecoration: 'none',
                            fontSize: '1rem',
                            transition: 'color 0.3s'
                        })}
                    >
                        <Gamepad2 size={18} /> Library
                    </NavLink>

                    <NavLink
                        to="/community"
                        className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                        style={({ isActive }) => ({
                            color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                            fontWeight: isActive ? 'bold' : 'normal',
                            display: 'flex', alignItems: 'center', gap: '8px',
                            textDecoration: 'none',
                            fontSize: '1rem',
                            transition: 'color 0.3s'
                        })}
                    >
                        <Users size={18} /> Community
                    </NavLink>

                    <NavLink
                        to="/contact"
                        className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                        style={({ isActive }) => ({
                            color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                            fontWeight: isActive ? 'bold' : 'normal',
                            display: 'flex', alignItems: 'center', gap: '8px',
                            textDecoration: 'none',
                            fontSize: '1rem',
                            transition: 'color 0.3s'
                        })}
                    >
                        <Mail size={18} /> Support
                    </NavLink>

                    <NavLink
                        to="/hot-deals"
                        className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                        style={({ isActive }) => ({
                            color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                            fontWeight: isActive ? 'bold' : 'normal',
                            display: 'flex', alignItems: 'center', gap: '8px',
                            textDecoration: 'none',
                            fontSize: '1rem',
                            transition: 'color 0.3s',
                            filter: 'drop-shadow(0 0 4px rgba(112, 0, 255, 0.4))'
                        })}
                    >
                        <Zap size={18} /> Hot Deals
                    </NavLink>

                    <NavLink
                        to="/wishlist"
                        className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                        style={({ isActive }) => ({
                            color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                            fontWeight: isActive ? 'bold' : 'normal',
                            display: 'flex', alignItems: 'center', gap: '8px',
                            textDecoration: 'none',
                            fontSize: '1rem',
                            transition: 'color 0.3s'
                        })}
                    >
                        <Heart size={18} /> Wishlist
                    </NavLink>
                </div>
            </div>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <div className="search-box glass-panel">
                    <Search size={18} style={{ marginRight: '0.5rem', color: 'var(--text-secondary)' }} />
                    <input
                        type="text"
                        placeholder="Search games..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={handleSearch}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'white',
                            outline: 'none',
                            width: '200px',
                            fontFamily: 'inherit'
                        }}
                    />
                </div>

                {user ? (
                    <div style={{ position: 'relative' }}>
                        <div
                            onClick={() => setShowProfileMenu(!showProfileMenu)}
                            className="profile-pill"
                        >
                            <img
                                src={user.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${user.email}&background=0D8ABC&color=fff`}
                                alt="Avatar"
                                style={{ width: '35px', height: '35px', borderRadius: '50%' }}
                            />
                            <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>
                                {user.user_metadata?.full_name || user.email.split('@')[0]}
                            </span>
                        </div>

                        {showProfileMenu && (
                            <div className="profile-menu glass-panel">
                                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Signed in as</div>
                                    <div style={{ fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
                                </div>
                                <button style={{ background: 'none', border: 'none', color: 'white', display: 'flex', alignItems: 'center', gap: '10px', padding: '0.5rem', cursor: 'pointer', textAlign: 'left', borderRadius: '8px' }}>
                                    <User size={16} /> Profile
                                </button>
                                <button style={{ background: 'none', border: 'none', color: 'white', display: 'flex', alignItems: 'center', gap: '10px', padding: '0.5rem', cursor: 'pointer', textAlign: 'left', borderRadius: '8px' }}>
                                    <Settings size={16} /> Settings
                                </button>
                                <button
                                    onClick={handleLogout}
                                    style={{ background: 'rgba(255,0,0,0.1)', border: 'none', color: '#ff6b6b', display: 'flex', alignItems: 'center', gap: '10px', padding: '0.5rem', cursor: 'pointer', textAlign: 'left', borderRadius: '8px', marginTop: '0.5rem' }}
                                >
                                    <LogOut size={16} /> Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                        <NavLink
                            to="/login"
                            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                            style={({ isActive }) => ({
                                color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                                fontWeight: isActive ? 'bold' : 'normal',
                                display: 'flex', alignItems: 'center', gap: '8px',
                                textDecoration: 'none',
                                fontSize: '1rem',
                                transition: 'color 0.3s'
                            })}
                        >
                            <LogIn size={18} /> Login
                        </NavLink>

                        <NavLink
                            to="/register"
                            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                            style={({ isActive }) => ({
                                color: isActive ? '#fff' : '#fff',
                                fontWeight: isActive ? 'bold' : 'normal',
                                display: 'flex', alignItems: 'center', gap: '8px',
                                textDecoration: 'none',
                                fontSize: '1rem',
                                padding: '8px 16px',
                                background: 'linear-gradient(135deg, var(--primary-color), var(--primary-color))',
                                borderRadius: '8px',
                                transition: 'all 0.3s',
                                boxShadow: '0 0 15px rgba(112, 0, 255, 0.4)',
                                border: '1px solid rgba(112, 0, 255, 0.6)'
                            })}
                        >
                            <UserPlus size={18} /> Sign Up
                        </NavLink>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
