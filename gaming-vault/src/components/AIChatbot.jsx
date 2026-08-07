import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, Laptop, Tag, Flame, CheckCircle, ChevronRight } from 'lucide-react';
import { REAL_GAMES } from '../data/gameData';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const AIChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            id: 1,
            sender: 'ai',
            text: 'Hello Gamer! 👋 I am your NXT AI Assistant. How can I help you today? Ask me for game recommendations, laptop compatibility, or deals!',
            time: 'Just now'
        }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const chatEndRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    const handleSend = (textToSend) => {
        const query = textToSend || input;
        if (!query.trim()) return;

        const userMsg = {
            id: Date.now(),
            sender: 'user',
            text: query,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages((prev) => [...prev, userMsg]);
        if (!textToSend) setInput('');
        setIsTyping(true);

        setTimeout(() => {
            const aiResponse = generateAIAnswer(query);
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now() + 1,
                    sender: 'ai',
                    text: aiResponse.text,
                    suggestedGames: aiResponse.games,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
            ]);
            setIsTyping(false);
        }, 800);
    };

    const generateAIAnswer = (q) => {
        const query = q.toLowerCase();

        if (query.includes('laptop') || query.includes('can my pc run') || query.includes('gta v') || query.includes('specs')) {
            const gta = REAL_GAMES.find((g) => g.title.toLowerCase().includes('gta') || g.title.toLowerCase().includes('grand theft auto')) || REAL_GAMES[0];
            return {
                text: `🎮 **Hardware Compatibility Check:**\nMost modern laptops with an Intel i5 / Ryzen 5 processor, 8GB RAM, and GTX 1050 / GTX 1650 or better can run **${gta.title}** at 60 FPS on 1080p high settings!\n\nHere are some well-optimized games for your setup:`,
                games: [gta, REAL_GAMES[1], REAL_GAMES[3]].filter(Boolean)
            };
        }

        if (query.includes('1000') || query.includes('cheap') || query.includes('under') || query.includes('budget') || query.includes('deal')) {
            const cheapGames = REAL_GAMES.filter((g) => (g.price * 80) < 1500 || g.discount > 30).slice(0, 3);
            return {
                text: `💰 **Best Budget Games & Hot Deals:**\nHere are top rated games currently available at amazing discounts under ₹1000-₹1500:`,
                games: cheapGames.length > 0 ? cheapGames : REAL_GAMES.slice(0, 3)
            };
        }

        if (query.includes('horror') || query.includes('scary')) {
            const horror = REAL_GAMES.filter((g) => g.genre?.some((gr) => gr.toLowerCase().includes('horror') || gr.toLowerCase().includes('survival'))).slice(0, 3);
            return {
                text: `👻 **Top Horror & Survival Recommendations:**\nIf you love intense gameplay, thrilling atmospheres, and jumpscares, try these out:`,
                games: horror.length > 0 ? horror : REAL_GAMES.slice(4, 7)
            };
        }

        if (query.includes('recommend') || query.includes('suggest') || query.includes('best')) {
            return {
                text: `🔥 **Handpicked AI Top Picks for You:**\nBased on popular player ratings and critically acclaimed storylines, we highly recommend:`,
                games: [REAL_GAMES[0], REAL_GAMES[2], REAL_GAMES[4]].filter(Boolean)
            };
        }

        return {
            text: `✨ I found some amazing titles matching your interest in **"${q}"**! Check out these top choices from NXT STORE:`,
            games: REAL_GAMES.slice(0, 3)
        };
    };

    return (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999 }}>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        style={{
                            width: '380px',
                            maxHeight: '560px',
                            height: '520px',
                            background: 'rgba(15, 23, 42, 0.95)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid rgba(0, 255, 204, 0.3)',
                            borderRadius: '20px',
                            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 255, 204, 0.2)',
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden',
                            marginBottom: '16px'
                        }}
                    >
                        {/* Header */}
                        <div style={{
                            padding: '16px 20px',
                            background: 'linear-gradient(135deg, rgba(0, 255, 204, 0.2), rgba(112, 0, 255, 0.3))',
                            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{
                                    width: '38px',
                                    height: '38px',
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #00ffff, #7000ff)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 0 15px rgba(0, 255, 255, 0.5)'
                                }}>
                                    <Bot size={22} color="#0f172a" />
                                </div>
                                <div>
                                    <h4 style={{ margin: 0, color: '#fff', fontSize: '1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        NXT AI Assistant <Sparkles size={14} color="#00ffcc" />
                                    </h4>
                                    <span style={{ fontSize: '0.75rem', color: '#00ffcc', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00ff88', boxShadow: '0 0 8px #00ff88' }}></span>
                                        Online & Intelligent
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', padding: '4px' }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Quick Prompts */}
                        <div style={{ padding: '10px 14px', background: 'rgba(0, 0, 0, 0.3)', display: 'flex', gap: '8px', overflowX: 'auto' }}>
                            <button
                                onClick={() => handleSend('Can my laptop run GTA V?')}
                                style={{
                                    whiteSpace: 'nowrap',
                                    fontSize: '0.75rem',
                                    padding: '6px 12px',
                                    borderRadius: '20px',
                                    background: 'rgba(0, 255, 204, 0.1)',
                                    border: '1px solid rgba(0, 255, 204, 0.3)',
                                    color: '#00ffcc',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}
                            >
                                <Laptop size={12} /> Laptop Check
                            </button>
                            <button
                                onClick={() => handleSend('Recommend games under ₹1000')}
                                style={{
                                    whiteSpace: 'nowrap',
                                    fontSize: '0.75rem',
                                    padding: '6px 12px',
                                    borderRadius: '20px',
                                    background: 'rgba(112, 0, 255, 0.15)',
                                    border: '1px solid rgba(112, 0, 255, 0.3)',
                                    color: '#d8b4fe',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}
                            >
                                <Tag size={12} /> Under ₹1000
                            </button>
                            <button
                                onClick={() => handleSend('Suggest horror games')}
                                style={{
                                    whiteSpace: 'nowrap',
                                    fontSize: '0.75rem',
                                    padding: '6px 12px',
                                    borderRadius: '20px',
                                    background: 'rgba(255, 0, 128, 0.15)',
                                    border: '1px solid rgba(255, 0, 128, 0.3)',
                                    color: '#ff66cc',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}
                            >
                                <Flame size={12} /> Horror Games
                            </button>
                        </div>

                        {/* Message Body */}
                        <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {messages.map((m) => (
                                <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: m.sender === 'user' ? 'flex-end' : 'flex-start' }}>
                                    <div style={{
                                        maxWidth: '85%',
                                        padding: '12px 14px',
                                        borderRadius: m.sender === 'user' ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                                        background: m.sender === 'user' ? 'linear-gradient(135deg, #7000ff, #00ffff)' : 'rgba(30, 41, 59, 0.9)',
                                        color: '#fff',
                                        fontSize: '0.88rem',
                                        lineHeight: '1.4',
                                        whiteSpace: 'pre-line',
                                        border: m.sender === 'ai' ? '1px solid rgba(255, 255, 255, 0.08)' : 'none'
                                    }}>
                                        {m.text}

                                        {/* Game Cards in AI Message */}
                                        {m.suggestedGames && (
                                            <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                {m.suggestedGames.map((g) => (
                                                    <div
                                                        key={g.id}
                                                        onClick={() => {
                                                            navigate(`/game/${g.id}`);
                                                            setIsOpen(false);
                                                        }}
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '10px',
                                                            padding: '8px',
                                                            background: 'rgba(0,0,0,0.4)',
                                                            borderRadius: '8px',
                                                            border: '1px solid rgba(0, 255, 204, 0.2)',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        <img src={g.image} alt={g.title} style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '6px' }} />
                                                        <div style={{ flex: 1, overflow: 'hidden' }}>
                                                            <div style={{ fontWeight: '700', fontSize: '0.8rem', color: '#00ffcc', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{g.title}</div>
                                                            <div style={{ fontSize: '0.72rem', color: '#aaa' }}>₹{Math.round(g.price * 80)} • ⭐ {g.rating}</div>
                                                        </div>
                                                        <ChevronRight size={16} color="#00ffcc" />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <span style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '4px' }}>{m.time}</span>
                                </div>
                            ))}
                            {isTyping && (
                                <div style={{ alignSelf: 'flex-start', padding: '10px 14px', background: 'rgba(30, 41, 59, 0.9)', borderRadius: '16px', color: '#00ffcc', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Sparkles size={14} className="animate-spin" /> AI is generating recommendation...
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Input Footer */}
                        <div style={{ padding: '12px', background: 'rgba(15, 23, 42, 0.98)', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', gap: '8px' }}>
                            <input
                                type="text"
                                placeholder="Ask AI assistant..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                style={{
                                    flex: 1,
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(255, 255, 255, 0.15)',
                                    borderRadius: '12px',
                                    padding: '10px 14px',
                                    color: '#fff',
                                    fontSize: '0.85rem',
                                    outline: 'none'
                                }}
                            />
                            <button
                                onClick={() => handleSend()}
                                style={{
                                    background: 'linear-gradient(135deg, #00ffff, #7000ff)',
                                    border: 'none',
                                    borderRadius: '12px',
                                    padding: '0 16px',
                                    color: '#0f172a',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <Send size={18} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Launcher Button */}
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #00ffff, #7000ff)',
                    border: 'none',
                    boxShadow: '0 0 25px rgba(0, 255, 204, 0.6)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0f172a'
                }}
            >
                <Bot size={28} />
            </motion.button>
        </div>
    );
};

export default AIChatbot;
