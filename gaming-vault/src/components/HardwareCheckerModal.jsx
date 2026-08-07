import React, { useState } from 'react';
import { Cpu, HardDrive, Monitor, X, CheckCircle, AlertTriangle, Sparkles, ShieldCheck } from 'lucide-react';
import { REAL_GAMES } from '../data/gameData';
import { motion, AnimatePresence } from 'framer-motion';

const HardwareCheckerModal = ({ isOpen, onClose, defaultGame }) => {
    const [selectedGameId, setSelectedGameId] = useState(defaultGame?.id || REAL_GAMES[0]?.id);
    const [userCpu, setUserCpu] = useState('i5');
    const [userGpu, setUserGpu] = useState('gtx1060');
    const [userRam, setUserRam] = useState(16);
    const [result, setResult] = useState(null);

    if (!isOpen) return null;

    const selectedGame = REAL_GAMES.find(g => g.id === parseInt(selectedGameId)) || REAL_GAMES[0];

    const cpus = [
        { id: 'i3', name: 'Intel Core i3 / Ryzen 3 (Entry)', score: 1 },
        { id: 'i5', name: 'Intel Core i5-10400 / Ryzen 5 3600 (Mid)', score: 2 },
        { id: 'i7', name: 'Intel Core i7-12700K / Ryzen 7 5800X (High)', score: 3 },
        { id: 'i9', name: 'Intel Core i9-14900K / Ryzen 9 7950X (Ultra)', score: 4 }
    ];

    const gpus = [
        { id: 'gtx750', name: 'NVIDIA GTX 750 Ti / RX 550', score: 1 },
        { id: 'gtx1050', name: 'NVIDIA GTX 1050 Ti / GTX 960', score: 2 },
        { id: 'gtx1060', name: 'NVIDIA GTX 1060 / RX 580 (6GB)', score: 3 },
        { id: 'rtx3060', name: 'NVIDIA RTX 3060 / RX 6700 XT', score: 4 },
        { id: 'rtx4080', name: 'NVIDIA RTX 4080 / RTX 4090 Ultra', score: 5 }
    ];

    const rams = [8, 16, 32, 64];

    const handleCheck = () => {
        const selectedCpuScore = cpus.find(c => c.id === userCpu)?.score || 2;
        const selectedGpuScore = gpus.find(g => g.id === userGpu)?.score || 3;

        const meetsMin = selectedCpuScore >= 2 && selectedGpuScore >= 2 && userRam >= 8;
        const meetsRec = selectedCpuScore >= 3 && selectedGpuScore >= 3 && userRam >= 16;

        if (meetsRec) {
            setResult({
                status: 'PASSED_RECOMMENDED',
                title: '🎉 EXCELLENT! 60+ FPS HIGH SETTINGS',
                desc: `Your PC setup handles ${selectedGame.title} effortlessly at 1080p / 1440p High-Ultra graphics settings.`,
                color: '#00ff88'
            });
        } else if (meetsMin) {
            setResult({
                status: 'PASSED_MINIMUM',
                title: '⚡ PLAYABLE AT 1080P MEDIUM',
                desc: `Your system meets the minimum requirements for ${selectedGame.title}. Expect smooth 45-60 FPS on Medium graphics.`,
                color: '#00ffcc'
            });
        } else {
            setResult({
                status: 'UPGRADE_NEEDED',
                title: '⚠️ HARDWARE UPGRADE RECOMMENDED',
                desc: `Your system hardware falls slightly below minimum specifications for ${selectedGame.title}. Consider upgrading GPU or RAM for optimal performance.`,
                color: '#ff0055'
            });
        }
    };

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10005, background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(16px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                style={{
                    width: '100%',
                    maxWidth: '540px',
                    background: 'rgba(15, 23, 42, 0.96)',
                    border: '1px solid rgba(0, 255, 204, 0.4)',
                    borderRadius: '24px',
                    padding: '28px',
                    position: 'relative',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.9), 0 0 40px rgba(0,255,204,0.25)'
                }}
            >
                <button onClick={onClose} style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: '#aaa', cursor: 'pointer' }}>
                    <X size={24} />
                </button>

                <div style={{ display: 'inline-flex', padding: '10px', borderRadius: '14px', background: 'rgba(0,255,204,0.1)', color: '#00ffcc', marginBottom: '10px' }}>
                    <Monitor size={28} />
                </div>

                <h2 style={{ color: '#fff', margin: '0 0 6px 0', fontFamily: 'Orbitron, sans-serif' }}>CAN MY PC RUN THIS GAME?</h2>
                <p style={{ color: '#aaa', fontSize: '0.85rem', margin: '0 0 20px 0' }}>Enter your hardware specifications to analyze performance and FPS compatibility.</p>

                {/* Target Game Selector */}
                <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', color: '#00ffcc', fontSize: '0.8rem', fontWeight: '700', marginBottom: '6px' }}>SELECT GAME TO ANALYZE:</label>
                    <select
                        value={selectedGameId}
                        onChange={(e) => { setSelectedGameId(e.target.value); setResult(null); }}
                        style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', fontSize: '0.92rem' }}
                    >
                        {REAL_GAMES.map(g => (
                            <option key={g.id} value={g.id}>{g.title}</option>
                        ))}
                    </select>
                </div>

                {/* Hardware Selectors */}
                <div style={{ display: 'grid', gap: '14px', marginBottom: '24px' }}>
                    <div>
                        <label style={{ display: 'block', color: '#aaa', fontSize: '0.8rem', marginBottom: '4px' }}>Processor (CPU):</label>
                        <select value={userCpu} onChange={(e) => setUserCpu(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }}>
                            {cpus.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', color: '#aaa', fontSize: '0.8rem', marginBottom: '4px' }}>Graphics Card (GPU):</label>
                        <select value={userGpu} onChange={(e) => setUserGpu(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }}>
                            {gpus.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', color: '#aaa', fontSize: '0.8rem', marginBottom: '4px' }}>System Memory (RAM):</label>
                        <select value={userRam} onChange={(e) => setUserRam(Number(e.target.value))} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }}>
                            {rams.map(r => <option key={r} value={r}>{r} GB System RAM</option>)}
                        </select>
                    </div>
                </div>

                {/* Analysis Result Box */}
                {result && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ padding: '16px', background: 'rgba(0,0,0,0.4)', borderRadius: '14px', border: `1px solid ${result.color}`, marginBottom: '20px' }}>
                        <h4 style={{ color: result.color, margin: '0 0 6px 0', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <ShieldCheck size={18} /> {result.title}
                        </h4>
                        <p style={{ color: '#e2e8f0', fontSize: '0.85rem', margin: 0, lineHeight: '1.4' }}>{result.desc}</p>
                    </motion.div>
                )}

                <button
                    onClick={handleCheck}
                    style={{
                        width: '100%',
                        padding: '14px',
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #00ffff, #7000ff)',
                        border: 'none',
                        color: '#0f172a',
                        fontWeight: '900',
                        fontSize: '1rem',
                        cursor: 'pointer',
                        fontFamily: 'Orbitron, sans-serif'
                    }}
                >
                    RUN COMPATIBILITY ANALYZER
                </button>
            </motion.div>
        </div>
    );
};

export default HardwareCheckerModal;
