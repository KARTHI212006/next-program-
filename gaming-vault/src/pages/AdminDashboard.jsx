import React from 'react';
import { REAL_GAMES } from '../data/gameData';
import { DollarSign, Users, ShoppingBag, TrendingUp, BarChart3, PieChart as PieIcon, Plus, Edit, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
    const totalRevenue = 1248500;
    const totalUsers = 14250;
    const totalSales = 8920;

    return (
        <div style={{ padding: '40px 24px', maxWidth: '1200px', margin: '0 auto', color: '#fff' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div>
                    <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '2.2rem', margin: 0, background: 'linear-gradient(135deg, #00ffff, #7000ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        ADMIN ANALYTICS & DASHBOARD
                    </h1>
                    <p style={{ color: '#aaa', margin: '6px 0 0 0' }}>Real-time telemetry, store revenue, sales overview & game manager CMS.</p>
                </div>
                <button style={{ padding: '12px 20px', borderRadius: '12px', background: 'linear-gradient(135deg, #00ffff, #7000ff)', border: 'none', color: '#0f172a', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <Plus size={18} /> Add New Game
                </button>
            </div>

            {/* Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                <div style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '16px', border: '1px solid rgba(0, 255, 204, 0.3)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: '0.85rem' }}>
                        <span>TOTAL REVENUE</span>
                        <DollarSign size={20} color="#00ffcc" />
                    </div>
                    <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#00ffcc', margin: '10px 0 4px 0' }}>₹{totalRevenue.toLocaleString()}</div>
                    <div style={{ fontSize: '0.75rem', color: '#00ff88', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <TrendingUp size={12} /> +18.4% from last month
                    </div>
                </div>

                <div style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '16px', border: '1px solid rgba(112, 0, 255, 0.3)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: '0.85rem' }}>
                        <span>ACTIVE GAMERS</span>
                        <Users size={20} color="#d8b4fe" />
                    </div>
                    <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#d8b4fe', margin: '10px 0 4px 0' }}>{totalUsers.toLocaleString()}</div>
                    <div style={{ fontSize: '0.75rem', color: '#00ff88', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <TrendingUp size={12} /> +1,240 new registrations
                    </div>
                </div>

                <div style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '16px', border: '1px solid rgba(255, 0, 128, 0.3)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: '0.85rem' }}>
                        <span>GAME COPIES SOLD</span>
                        <ShoppingBag size={20} color="#ff66cc" />
                    </div>
                    <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#ff66cc', margin: '10px 0 4px 0' }}>{totalSales.toLocaleString()}</div>
                    <div style={{ fontSize: '0.75rem', color: '#00ff88', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <TrendingUp size={12} /> +450 daily sales
                    </div>
                </div>
            </div>

            {/* Sales Chart Visual */}
            <div style={{ padding: '24px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.1)', marginBottom: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ margin: 0, color: '#fff', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BarChart3 color="#00ffcc" size={22} /> Monthly Revenue Trend (2026)
                    </h3>
                    <span style={{ fontSize: '0.8rem', color: '#aaa' }}>Updated 1 hour ago</span>
                </div>

                {/* Simulated Bar Chart */}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', height: '180px', padding: '20px 10px', background: 'rgba(0,0,0,0.3)', borderRadius: '12px' }}>
                    {[
                        { month: 'Jan', val: 40 },
                        { month: 'Feb', val: 65 },
                        { month: 'Mar', val: 50 },
                        { month: 'Apr', val: 85 },
                        { month: 'May', val: 70 },
                        { month: 'Jun', val: 95 },
                        { month: 'Jul', val: 110 }
                    ].map((b) => (
                        <div key={b.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                                width: '100%',
                                height: `${b.val}px`,
                                background: 'linear-gradient(0deg, #7000ff, #00ffff)',
                                borderRadius: '6px 6px 0 0',
                                boxShadow: '0 0 15px rgba(0,255,204,0.3)'
                            }} />
                            <span style={{ fontSize: '0.75rem', color: '#aaa' }}>{b.month}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Catalog Management Table */}
            <div style={{ padding: '24px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                <h3 style={{ margin: '0 0 16px 0', color: '#fff', fontSize: '1.2rem' }}>Store Catalog & Inventory</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#aaa', fontSize: '0.85rem' }}>
                                <th style={{ padding: '12px' }}>Game</th>
                                <th style={{ padding: '12px' }}>Developer</th>
                                <th style={{ padding: '12px' }}>Price</th>
                                <th style={{ padding: '12px' }}>Rating</th>
                                <th style={{ padding: '12px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {REAL_GAMES.slice(0, 5).map((g) => (
                                <tr key={g.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <img src={g.image} alt={g.title} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px' }} />
                                        <span style={{ fontWeight: '700' }}>{g.title}</span>
                                    </td>
                                    <td style={{ padding: '12px', color: '#aaa' }}>{g.developer}</td>
                                    <td style={{ padding: '12px', color: '#00ffcc', fontWeight: '700' }}>₹{Math.round(g.price * 80)}</td>
                                    <td style={{ padding: '12px', color: '#ffb703' }}>⭐ {g.rating}</td>
                                    <td style={{ padding: '12px' }}>
                                        <button style={{ background: 'none', border: 'none', color: '#00ffcc', marginRight: '10px', cursor: 'pointer' }}><Edit size={16} /></button>
                                        <button style={{ background: 'none', border: 'none', color: '#ff0055', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
