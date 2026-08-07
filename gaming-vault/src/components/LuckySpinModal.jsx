import React, { useState, useEffect } from 'react';
import { Gift, X, Sparkles, Trophy, CheckCircle, RefreshCw } from 'lucide-react';
import { canSpinDaily, performDailySpin, getUserRewards } from '../services/rewardService';
import { motion, AnimatePresence } from 'framer-motion';

const LuckySpinModal = ({ isOpen, onClose }) => {
    const [spinning, setSpinning] = useState(false);
    const [result, setResult] = useState(null);
    const [available, setAvailable] = useState(true);
    const [rewards, setRewards] = useState(getUserRewards());

    useEffect(() => {
        if (isOpen) {
            setAvailable(canSpinDaily());
            setRewards(getUserRewards());
            setResult(null);
        }
    }, [isOpen]);

    const handleSpin = () => {
        if (!available || spinning) return;
        setSpinning(true);
        setTimeout(() => {
            const res = performDailySpin();
            setSpinning(false);
            if (res.success) {
                setResult(res.prize);
                setAvailable(false);
                setRewards(res.rewards);
            }
        }, 2500);
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
        }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                style={{
                    width: '100%',
                    maxWidth: '460px',
                    background: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(0, 255, 204, 0.4)',
                    borderRadius: '24px',
                    padding: '24px',
                    position: 'relative',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.9), 0 0 40px rgba(0,255,204,0.3)',
                    textAlign: 'center'
                }}
            >
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer' }}
                >
                    <X size={24} />
                </button>

                <div style={{ display: 'inline-flex', padding: '12px', borderRadius: '16px', background: 'rgba(0,255,204,0.1)', border: '1px solid rgba(0,255,204,0.3)', color: '#00ffcc', marginBottom: '12px' }}>
                    <Gift size={32} />
                </div>

                <h2 style={{ color: '#fff', margin: '0 0 6px 0', fontFamily: 'Orbitron, sans-serif' }}>DAILY LUCKY SPIN</h2>
                <p style={{ color: '#aaa', fontSize: '0.85rem', margin: '0 0 20px 0' }}>Spin daily to earn bonus Coins, 50% discount coupons, or free DLCs!</p>

                {/* Animated Wheel Visual */}
                <div style={{ position: 'relative', width: '220px', height: '220px', margin: '0 auto 24px auto' }}>
                    <motion.div
                        animate={{ rotate: spinning ? 1440 + Math.floor(Math.random() * 360) : 0 }}
                        transition={{ duration: spinning ? 2.5 : 0, ease: "easeOut" }}
                        style={{
                            width: '100%',
                            height: '100%',
                            borderRadius: '50%',
                            border: '6px solid #00ffcc',
                            boxShadow: '0 0 30px rgba(0, 255, 204, 0.5)',
                            background: 'conic-gradient(#7000ff 0deg 60deg, #00ffff 60deg 120deg, #ff0080 120deg 180deg, #00ff88 180deg 240deg, #ffbb00 240deg 300deg, #9900ff 300deg 360deg)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden'
                        }}
                    >
                        <div style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            background: '#0f172a',
                            border: '3px solid #00ffcc',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#00ffcc',
                            fontWeight: '900',
                            fontSize: '0.9rem'
                        }}>
                            {spinning ? <RefreshCw size={24} className="animate-spin" /> : 'SPIN'}
                        </div>
                    </motion.div>
                    <div style={{
                        position: 'absolute',
                        top: '-10px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: '0',
                        height: '0',
                        borderLeft: '12px solid transparent',
                        borderRight: '12px solid transparent',
                        borderTop: '20px solid #ff0055',
                        filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))'
                    }} />
                </div>

                {/* Result Section */}
                {result ? (
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ padding: '14px', background: 'rgba(0, 255, 136, 0.15)', border: '1px solid #00ff88', borderRadius: '14px', marginBottom: '16px' }}>
                        <h4 style={{ color: '#00ff88', margin: '0 0 4px 0', fontSize: '1.1rem' }}>🎉 CONGRATULATIONS!</h4>
                        <div style={{ color: '#fff', fontSize: '1rem', fontWeight: '700' }}>You won: {result.label}</div>
                    </motion.div>
                ) : !available ? (
                    <div style={{ padding: '12px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '12px', color: '#aaa', fontSize: '0.85rem', marginBottom: '16px' }}>
                        ⏳ You have already claimed today's spin! Check back tomorrow.
                    </div>
                ) : null}

                {/* Action Button */}
                <button
                    onClick={handleSpin}
                    disabled={!available || spinning}
                    style={{
                        width: '100%',
                        padding: '14px',
                        borderRadius: '14px',
                        background: available && !spinning ? 'linear-gradient(135deg, #00ffff, #7000ff)' : 'rgba(255, 255, 255, 0.1)',
                        border: 'none',
                        color: available && !spinning ? '#0f172a' : '#64748b',
                        fontWeight: '900',
                        fontSize: '1rem',
                        cursor: available && !spinning ? 'pointer' : 'not-allowed',
                        fontFamily: 'Orbitron, sans-serif',
                        boxShadow: available && !spinning ? '0 0 20px rgba(0, 255, 204, 0.5)' : 'none'
                    }}
                >
                    {spinning ? 'SPINNING...' : available ? 'SPIN THE WHEEL NOW' : 'ALREADY CLAIMED TODAY'}
                </button>
            </motion.div>
        </div>
    );
};

export default LuckySpinModal;
