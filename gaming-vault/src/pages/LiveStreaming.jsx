import React, { useState } from 'react';
import { Tv, Users, MessageSquare, Eye, Play, Sparkles } from 'lucide-react';

const LiveStreaming = () => {
    const streams = [
        { id: 1, streamer: 'Shroud', title: 'Cyberpunk 2077 Phantom Liberty - Hardcore 4K', viewers: 18450, game: 'Cyberpunk 2077', embedId: 'dQw4w9WgXcQ' },
        { id: 2, streamer: 'Ninja', title: 'Red Dead Redemption 2 - Ultra Realistic Graphics Mod', viewers: 12300, game: 'Red Dead Redemption 2', embedId: 'dQw4w9WgXcQ' },
        { id: 3, streamer: 'Pokimane', title: 'GTA V RP Server - Grand Heist Night!', viewers: 9400, game: 'Grand Theft Auto V', embedId: 'dQw4w9WgXcQ' }
    ];

    const [activeStream, setActiveStream] = useState(streams[0]);
    const [chatMessages, setChatMessages] = useState([
        { user: 'GamerGuy', text: 'That graphics quality is insane!! 🔥' },
        { user: 'CyberFan', text: 'Can this laptop run this setting?' },
        { user: 'ApexPro', text: 'NXT STORE has best deal on this title right now!' }
    ]);
    const [inputChat, setInputChat] = useState('');

    const handleSendChat = (e) => {
        e.preventDefault();
        if (!inputChat.trim()) return;
        setChatMessages([...chatMessages, { user: 'You', text: inputChat }]);
        setInputChat('');
    };

    return (
        <div style={{ padding: '40px 24px', maxWidth: '1200px', margin: '0 auto', color: '#fff' }}>
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '2.2rem', margin: 0, background: 'linear-gradient(135deg, #00ffff, #7000ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Tv color="#ff0055" size={32} /> LIVE STREAMING & BROADCASTS
                </h1>
                <p style={{ color: '#aaa', margin: '4px 0 0 0' }}>Watch top esports players & creators streaming games live in 4K.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', marginBottom: '40px' }}>
                {/* Main Stream Player */}
                <div>
                    <div style={{ position: 'relative', width: '100%', paddingTop: '56.25%', background: '#000', borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(0,255,204,0.3)', boxShadow: '0 10px 40px rgba(0,0,0,0.8)' }}>
                        <iframe
                            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                            src={`https://www.youtube.com/embed/${activeStream.embedId}?autoplay=1&mute=1`}
                            title={activeStream.title}
                            allowFullScreen
                        />
                    </div>
                    <div style={{ padding: '16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#fff' }}>{activeStream.title}</h2>
                            <span style={{ color: '#00ffcc', fontWeight: '700', fontSize: '0.9rem' }}>{activeStream.streamer}</span> • <span style={{ color: '#aaa', fontSize: '0.85rem' }}>{activeStream.game}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '20px', background: 'rgba(255, 0, 85, 0.2)', border: '1px solid #ff0055', color: '#ff0055', fontWeight: '700', fontSize: '0.85rem' }}>
                            <Eye size={16} /> {activeStream.viewers.toLocaleString()} Watching
                        </div>
                    </div>
                </div>

                {/* Live Chat Drawer */}
                <div style={{ background: 'rgba(15, 23, 42, 0.9)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', height: '480px', overflow: 'hidden' }}>
                    <div style={{ padding: '14px 16px', background: 'rgba(0,0,0,0.4)', borderBottom: '1px solid rgba(255,255,255,0.1)', fontWeight: '700', fontSize: '0.9rem', color: '#00ffcc', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MessageSquare size={16} /> Stream Chat
                    </div>
                    <div style={{ flex: 1, padding: '14px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {chatMessages.map((c, idx) => (
                            <div key={idx} style={{ fontSize: '0.82rem' }}>
                                <span style={{ color: c.user === 'You' ? '#00ff88' : '#d8b4fe', fontWeight: '700' }}>{c.user}: </span>
                                <span style={{ color: '#e2e8f0' }}>{c.text}</span>
                            </div>
                        ))}
                    </div>
                    <form onSubmit={handleSendChat} style={{ padding: '12px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', gap: '8px' }}>
                        <input
                            type="text"
                            placeholder="Send a message..."
                            value={inputChat}
                            onChange={(e) => setInputChat(e.target.value)}
                            style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.82rem', outline: 'none' }}
                        />
                        <button type="submit" style={{ padding: '8px 14px', borderRadius: '8px', background: '#00ffcc', border: 'none', color: '#0f172a', fontWeight: '900', cursor: 'pointer' }}>Send</button>
                    </form>
                </div>
            </div>

            {/* Other Live Streamers */}
            <h3 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '16px' }}>Popular Live Channels</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {streams.map((s) => (
                    <div
                        key={s.id}
                        onClick={() => setActiveStream(s)}
                        style={{
                            padding: '16px',
                            background: activeStream.id === s.id ? 'rgba(0, 255, 204, 0.1)' : 'rgba(15, 23, 42, 0.8)',
                            borderRadius: '16px',
                            border: activeStream.id === s.id ? '1px solid #00ffcc' : '1px solid rgba(255,255,255,0.08)',
                            cursor: 'pointer'
                        }}
                    >
                        <div style={{ color: '#fff', fontWeight: '700', fontSize: '0.95rem' }}>{s.streamer}</div>
                        <div style={{ color: '#aaa', fontSize: '0.8rem', margin: '4px 0 10px 0' }}>{s.title}</div>
                        <div style={{ fontSize: '0.75rem', color: '#ff0055', fontWeight: '700' }}>🔴 {s.viewers.toLocaleString()} viewers</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LiveStreaming;
