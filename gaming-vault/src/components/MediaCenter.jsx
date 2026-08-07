import React, { useState, useEffect } from 'react';
import { fetchGameVideos } from '../services/youtubeService';
import { Play, Share2, ExternalLink, Heart, ShoppingCart, Image as ImageIcon, Newspaper, Video, Film, Eye, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MediaCenter = ({ game, onBuyClick, onWishlistToggle, isWishlisted }) => {
    const [activeTab, setActiveTab] = useState('trailers'); // 'trailers' | 'gameplay' | 'screenshots' | 'news'
    const [videos, setVideos] = useState([]);
    const [loadingVideos, setLoadingVideos] = useState(true);
    const [selectedVideo, setSelectedVideo] = useState(0);
    const [copiedShare, setCopiedShare] = useState(false);
    const [lightboxImage, setLightboxImage] = useState(null);

    useEffect(() => {
        if (game) {
            setLoadingVideos(true);
            fetchGameVideos(game).then(data => {
                setVideos(data || []);
                setLoadingVideos(false);
            });
        }
    }, [game]);

    const currentVid = videos[selectedVideo] || videos[0] || {
        title: `${game?.title || 'Game'} — Official Trailer`,
        youtubeId: 'eaA6h4v866U',
        channel: 'Official Channel',
        views: 'Verified',
        type: 'Official Trailer'
    };

    const handleShare = () => {
        navigator.clipboard.writeText(`https://www.youtube.com/watch?v=${currentVid.youtubeId}`);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2000);
    };

    return (
        <section style={{ marginTop: '48px', padding: '28px', background: 'rgba(15, 23, 42, 0.85)', borderRadius: '24px', border: '1px solid rgba(0, 255, 204, 0.3)', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}>
            {/* Header & Tabs */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px' }}>
                <h2 style={{ fontFamily: 'Orbitron, sans-serif', color: '#fff', fontSize: '1.6rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Film color="#00ffcc" size={26} /> MEDIA CENTER & TRAILERS
                </h2>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={() => setActiveTab('trailers')}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '12px',
                            background: activeTab === 'trailers' ? 'rgba(0, 255, 204, 0.15)' : 'transparent',
                            border: activeTab === 'trailers' ? '1px solid #00ffcc' : '1px solid transparent',
                            color: activeTab === 'trailers' ? '#00ffcc' : '#aaa',
                            fontWeight: '700',
                            fontSize: '0.88rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}
                    >
                        <Video size={16} /> 🎬 Trailers ({videos.length})
                    </button>

                    <button
                        onClick={() => setActiveTab('screenshots')}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '12px',
                            background: activeTab === 'screenshots' ? 'rgba(0, 255, 204, 0.15)' : 'transparent',
                            border: activeTab === 'screenshots' ? '1px solid #00ffcc' : '1px solid transparent',
                            color: activeTab === 'screenshots' ? '#00ffcc' : '#aaa',
                            fontWeight: '700',
                            fontSize: '0.88rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}
                    >
                        <ImageIcon size={16} /> 📷 Screenshots ({game?.screenshots?.length || 4})
                    </button>

                    <button
                        onClick={() => setActiveTab('news')}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '12px',
                            background: activeTab === 'news' ? 'rgba(0, 255, 204, 0.15)' : 'transparent',
                            border: activeTab === 'news' ? '1px solid #00ffcc' : '1px solid transparent',
                            color: activeTab === 'news' ? '#00ffcc' : '#aaa',
                            fontWeight: '700',
                            fontSize: '0.88rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}
                    >
                        <Newspaper size={16} /> 📰 Dev News
                    </button>
                </div>
            </div>

            {/* Tab 1: Video Player & Carousel */}
            {activeTab === 'trailers' && (
                <div>
                    {loadingVideos ? (
                        <div style={{ padding: '60px', textAlign: 'center', color: '#00ffcc' }}>
                            Fetching official YouTube video telemetry...
                        </div>
                    ) : (
                        <>
                            {/* Embedded 16:9 YouTube Video Player */}
                            <div style={{ position: 'relative', paddingTop: '56.25%', background: '#000', borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(0, 255, 204, 0.4)', boxShadow: '0 20px 60px rgba(0,0,0,0.9)', marginBottom: '20px' }}>
                                <iframe
                                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                                    src={`https://www.youtube.com/embed/${currentVid.youtubeId}?autoplay=0&rel=0`}
                                    title={currentVid.title}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    allowFullScreen
                                />
                            </div>

                            {/* Active Video Telemetry & Action Bar */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px', padding: '16px', background: 'rgba(0,0,0,0.4)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
                                <div>
                                    <span style={{ fontSize: '0.75rem', color: '#00ffcc', fontWeight: '900', letterSpacing: '1px' }}>{(currentVid.type || 'Official Trailer').toUpperCase()}</span>
                                    <h3 style={{ color: '#fff', margin: '4px 0', fontSize: '1.2rem' }}>{currentVid.title}</h3>
                                    <div style={{ fontSize: '0.82rem', color: '#aaa', display: 'flex', gap: '12px' }}>
                                        <span>Channel: <strong style={{ color: '#fff' }}>{currentVid.channel}</strong></span>
                                        <span>•</span>
                                        <span>{currentVid.views}</span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                    <a
                                        href={`https://www.youtube.com/watch?v=${currentVid.youtubeId}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={{ padding: '10px 16px', borderRadius: '10px', background: 'rgba(255,0,0,0.15)', border: '1px solid #ff0000', color: '#ff4d4d', fontWeight: '700', fontSize: '0.85rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}
                                    >
                                        <ExternalLink size={16} /> Watch on YouTube
                                    </a>
                                    <button
                                        onClick={handleShare}
                                        style={{ padding: '10px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                                    >
                                        {copiedShare ? <Check size={16} color="#00ff88" /> : <Share2 size={16} />} {copiedShare ? 'Copied Link' : 'Share Video'}
                                    </button>
                                </div>
                            </div>

                            {/* Video Thumbnails Slider Carousel */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                                {videos.map((vid, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => setSelectedVideo(idx)}
                                        style={{
                                            padding: '10px',
                                            background: selectedVideo === idx ? 'rgba(0, 255, 204, 0.15)' : 'rgba(0,0,0,0.4)',
                                            borderRadius: '14px',
                                            border: selectedVideo === idx ? '2px solid #00ffcc' : '1px solid rgba(255,255,255,0.08)',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease'
                                        }}
                                    >
                                        <div style={{ position: 'relative', height: '110px', borderRadius: '10px', overflow: 'hidden', marginBottom: '8px' }}>
                                            <img src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`} alt={vid.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            <span style={{ position: 'absolute', bottom: '6px', right: '6px', background: 'rgba(0,0,0,0.8)', color: '#fff', fontSize: '0.72rem', padding: '2px 6px', borderRadius: '6px', fontWeight: '700' }}>{vid.duration || '04:00'}</span>
                                        </div>
                                        <div style={{ fontSize: '0.82rem', fontWeight: '700', color: selectedVideo === idx ? '#00ffcc' : '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{vid.title}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#aaa', marginTop: '2px' }}>{vid.type || 'Official Trailer'}</div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* Tab 2: 4K Screenshots Lightbox Gallery */}
            {activeTab === 'screenshots' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
                    {(game?.screenshots || [game?.image]).map((scr, idx) => (
                        <div
                            key={idx}
                            onClick={() => setLightboxImage(scr)}
                            style={{ position: 'relative', height: '160px', borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}
                        >
                            <img src={scr} alt={`Screenshot ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', opacity: 0, transition: 'opacity 0.2s ease', display: 'flex', alignItems: 'center', justifyContent: 'center' }} className="scr-hover">
                                <Eye color="#00ffcc" size={28} />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Tab 3: Dev News & Patch Notes */}
            {activeTab === 'news' && (
                <div style={{ display: 'grid', gap: '16px' }}>
                    {[
                        { title: `${game?.title || 'Game'} — Official Patch Notes v2.40`, date: 'Yesterday', body: 'Ray tracing reflection stability improved. Full support for DualSense wireless controller haptic feedback enabled.' },
                        { title: 'Developer Q&A: Next Expansion Teaser', date: '3 days ago', body: 'Lead Game Designer shares insights into the upcoming story expansion & vehicle physics overhaul.' }
                    ].map((news, idx) => (
                        <div key={idx} style={{ padding: '20px', background: 'rgba(0,0,0,0.4)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
                            <span style={{ fontSize: '0.75rem', color: '#00ffcc', fontWeight: '700' }}>{news.date}</span>
                            <h4 style={{ color: '#fff', margin: '4px 0 8px 0', fontSize: '1.05rem' }}>{news.title}</h4>
                            <p style={{ color: '#aaa', fontSize: '0.88rem', margin: 0, lineHeight: '1.5' }}>{news.body}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Screenshot Lightbox Modal */}
            {lightboxImage && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 10006, background: 'rgba(0,0,0,0.94)', backdropFilter: 'blur(16px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ position: 'relative', maxWidth: '1000px', width: '100%' }}>
                        <button onClick={() => setLightboxImage(null)} style={{ position: 'absolute', top: '-40px', right: 0, background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                            <X size={28} />
                        </button>
                        <img src={lightboxImage} alt="Full Screen Lightbox" style={{ width: '100%', maxHeight: '80vh', objectFit: 'contain', borderRadius: '16px', border: '1px solid #00ffcc' }} />
                    </div>
                </div>
            )}
        </section>
    );
};

export default MediaCenter;
