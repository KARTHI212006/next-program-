import React, { useState, useEffect } from 'react';
import { Download, Pause, Play, X, HardDrive, CheckCircle2, ChevronUp, ChevronDown } from 'lucide-react';
import { getDownloads, togglePauseDownload, cancelDownload } from '../services/downloadService';
import { motion, AnimatePresence } from 'framer-motion';

const DownloadManager = () => {
    const [downloads, setDownloads] = useState(getDownloads());
    const [isCollapsed, setIsCollapsed] = useState(true);

    useEffect(() => {
        const update = () => setDownloads(getDownloads());
        window.addEventListener('downloads-updated', update);

        // Simulation timer for progress
        const interval = setInterval(() => {
            setDownloads((prev) => {
                let updated = false;
                const next = prev.map((d) => {
                    if (d.status === 'downloading' && d.progress < 100) {
                        updated = true;
                        const newProg = Math.min(100, d.progress + Math.floor(Math.random() * 5 + 2));
                        return {
                            ...d,
                            progress: newProg,
                            status: newProg >= 100 ? 'completed' : 'downloading',
                            etaSeconds: Math.max(0, Math.floor((100 - newProg) * 1.5))
                        };
                    }
                    return d;
                });
                if (updated) {
                    localStorage.setItem('gaming-vault-active-downloads', JSON.stringify(next));
                }
                return next;
            });
        }, 2000);

        return () => {
            window.removeEventListener('downloads-updated', update);
            clearInterval(interval);
        };
    }, []);

    if (downloads.length === 0) return null;

    const activeDownloads = downloads.filter((d) => d.status === 'downloading');

    return (
        <div style={{
            position: 'fixed',
            bottom: '24px',
            left: '24px',
            zIndex: 9990,
            width: '360px',
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(0, 255, 204, 0.3)',
            borderRadius: '16px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.8), 0 0 20px rgba(0,255,204,0.15)',
            overflow: 'hidden'
        }}>
            {/* Header */}
            <div
                onClick={() => setIsCollapsed(!isCollapsed)}
                style={{
                    padding: '12px 16px',
                    background: 'linear-gradient(135deg, rgba(0,255,204,0.15), rgba(112,0,255,0.2))',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: isCollapsed ? 'none' : '1px solid rgba(255,255,255,0.1)'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '0.85rem', fontWeight: '700' }}>
                    <Download size={18} color="#00ffcc" />
                    Download Manager ({downloads.length})
                    {activeDownloads.length > 0 && (
                        <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '10px', background: '#00ffcc', color: '#0f172a', fontWeight: '900' }}>
                            Downloading...
                        </span>
                    )}
                </div>
                <button style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer' }}>
                    {isCollapsed ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
            </div>

            {/* Content List */}
            {!isCollapsed && (
                <div style={{ maxHeight: '280px', overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {downloads.map((d) => (
                        <div key={d.id} style={{ padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                <img src={d.image} alt={d.title} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px' }} />
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <div style={{ color: '#fff', fontSize: '0.8rem', fontWeight: '700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.title}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#aaa', display: 'flex', gap: '8px' }}>
                                        <span>{d.totalSizeGB} GB</span>
                                        {d.status === 'downloading' && <span style={{ color: '#00ffcc' }}>{d.speedMB} MB/s</span>}
                                        {d.status === 'completed' && <span style={{ color: '#00ff88' }}>Ready to Play</span>}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    {d.status !== 'completed' && (
                                        <button
                                            onClick={() => setDownloads(togglePauseDownload(d.id))}
                                            style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                                        >
                                            {d.status === 'downloading' ? <Pause size={14} /> : <Play size={14} />}
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setDownloads(cancelDownload(d.id))}
                                        style={{ background: 'rgba(255,0,85,0.2)', border: 'none', color: '#ff0055', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{
                                    width: `${d.progress}%`,
                                    height: '100%',
                                    background: d.status === 'completed' ? 'linear-gradient(90deg, #00ff88, #00ffff)' : 'linear-gradient(90deg, #7000ff, #00ffff)',
                                    transition: 'width 0.5s ease'
                                }} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#64748b', marginTop: '4px' }}>
                                <span>{d.progress}%</span>
                                <span>{d.status === 'completed' ? 'Installed' : d.status === 'paused' ? 'Paused' : `ETA: ${d.etaSeconds}s`}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DownloadManager;
