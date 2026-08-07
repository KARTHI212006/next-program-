import React from 'react';

const SkeletonLoader = () => {
    return (
        <div style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '40px 24px',
            minHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
        }}>
            {/* Header Skeleton */}
            <div style={{
                height: '180px',
                width: '100%',
                borderRadius: '20px',
                background: 'linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(0, 255, 204, 0.08) 50%, rgba(255,255,255,0.03) 75%)',
                backgroundSize: '200% 100%',
                animation: 'skeletonPulse 1.5s infinite ease-in-out',
                border: '1px solid rgba(255,255,255,0.05)'
            }} />

            {/* Grid Skeletons */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '20px'
            }}>
                {[1, 2, 3, 4, 5, 6].map((idx) => (
                    <div
                        key={idx}
                        style={{
                            height: '320px',
                            borderRadius: '16px',
                            background: 'linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(112, 0, 255, 0.08) 50%, rgba(255,255,255,0.03) 75%)',
                            backgroundSize: '200% 100%',
                            animation: `skeletonPulse 1.5s infinite ease-in-out ${idx * 0.15}s`,
                            border: '1px solid rgba(255,255,255,0.05)'
                        }}
                    />
                ))}
            </div>

            <style>{`
                @keyframes skeletonPulse {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
            `}</style>
        </div>
    );
};

export default SkeletonLoader;
