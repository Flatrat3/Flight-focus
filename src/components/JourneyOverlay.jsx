import React from 'react';

const JourneyOverlay = ({ duration, timeLeft, onPause, onStop, isActive, origin, destination, isArrived }) => {
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const progress = ((duration * 60 - timeLeft) / (duration * 60)) * 100;

    return (
        <div className="journey-overlay fade-in" style={{
            position: 'absolute',
            top: '0',
            right: '0',
            width: '320px',
            height: '100vh',
            background: 'rgba(15, 23, 42, 0.9)',
            backdropFilter: 'blur(12px)',
            borderLeft: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            flexDirection: 'column',
            padding: '2rem',
            gap: '2rem',
            boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.5)',
            zIndex: 2000
        }}>
            <div style={{ textAlign: 'center' }}>
                <h3 style={{ textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '2px', color: '#94a3b8', marginBottom: '0.5rem' }}>
                    {isArrived ? 'Arrival' : 'Flight Progress'}
                </h3>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'white' }}>
                    <span style={{ color: '#22c55e' }}>{origin}</span>
                    <div style={{ margin: '0.5rem 0', color: '#64748b' }}>✈</div>
                    <span style={{ color: '#ef4444' }}>{destination}</span>
                </div>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                {isArrived ? (
                    <div style={{ textAlign: 'center', animation: 'bounce 1s infinite' }}>
                        <h1 style={{ fontSize: '3rem' }}>🛬</h1>
                        <h2 style={{ color: '#38bdf8', marginBottom: '1rem' }}>Arrived!</h2>
                        <p style={{ color: '#94a3b8' }}>Welcome to {destination}</p>
                    </div>
                ) : (
                    <div style={{ position: 'relative', width: '220px', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width="220" height="220" style={{ transform: 'rotate(-90deg)' }}>
                            <circle
                                cx="110"
                                cy="110"
                                r="100"
                                fill="transparent"
                                stroke="#334155"
                                strokeWidth="8"
                            />
                            <circle
                                cx="110"
                                cy="110"
                                r="100"
                                fill="transparent"
                                stroke="#38bdf8"
                                strokeWidth="8"
                                strokeDasharray={2 * Math.PI * 100}
                                strokeDashoffset={2 * Math.PI * 100 - (progress / 100) * 2 * Math.PI * 100}
                                strokeLinecap="round"
                                style={{ transition: 'stroke-dashoffset 1s linear' }}
                            />
                        </svg>
                        <div style={{
                            position: 'absolute',
                            fontSize: '3.5rem',
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                            color: '#38bdf8',
                            textShadow: '0 0 20px rgba(56, 189, 248, 0.3)'
                        }}>
                            {formatTime(timeLeft)}
                        </div>
                    </div>
                )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <button
                    onClick={onPause}
                    className="btn-primary"
                    style={{
                        width: '100%',
                        background: isActive ? 'transparent' : 'var(--brand-primary)',
                        border: isActive ? '1px solid rgba(255,255,255,0.2)' : 'none',
                        color: 'white',
                        display: isArrived ? 'none' : 'block'
                    }}
                >
                    {isActive ? 'Pause Flight' : 'Resume'}
                </button>
                <button
                    onClick={onStop}
                    style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        background: 'rgba(239, 68, 68, 0.1)',
                        color: '#ef4444',
                        fontWeight: 600,
                        transition: 'background 0.2s'
                    }}
                >
                    {isArrived ? 'Start New Flight' : 'Cancel Flight'}
                </button>
            </div>
        </div>
    );
};

export default JourneyOverlay;
