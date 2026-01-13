import React, { useState, useEffect } from 'react';

const TrainJourney = ({ duration, origin, destination, onReset }) => {
    const [timeLeft, setTimeLeft] = useState(duration * 60);
    const [isActive, setIsActive] = useState(true);

    useEffect(() => {
        let interval = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prevTime) => prevTime - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
            // Optional: Play arrival sound
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const progress = ((duration * 60 - timeLeft) / (duration * 60)) * 100;

    return (
        <div className="journey-container" style={{
            position: 'relative',
            width: '100vw',
            height: '100vh',
            overflow: 'hidden',
            background: '#0f172a'
        }}>
            {/* Scrolling Background (Scenery) */}
            <div className="scenery" style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '200%',
                height: '100%',
                background: 'linear-gradient(to bottom, #1e293b 0%, #0f172a 100%)',
                backgroundImage: `
          linear-gradient(to bottom, #0f172a 60%, transparent 60%),
          radial-gradient(circle at 50% 80%, #334155 10%, transparent 10%)
        `,
                backgroundSize: '100px 100px', // rudimentary stars/lights
                animation: isActive ? 'scrollBackground 20s linear infinite' : 'none'
            }}>
                {/* Add some "mountains" or landscape elements if possible with simple CSS */}
                <div style={{
                    position: 'absolute',
                    bottom: '30%',
                    left: 0,
                    width: '100%',
                    height: '20%',
                    background: 'linear-gradient(180deg, transparent 0%, #020617 100%)',
                    zIndex: 1
                }}></div>
            </div>

            <style>
                {`
          @keyframes scrollBackground {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
          }
        `}
            </style>

            {/* Train Window Frame */}
            <div className="window-frame" style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                boxShadow: 'inset 0 0 100px rgba(0,0,0,0.8)',
                border: '50px solid #1e293b',
                pointerEvents: 'none',
                zIndex: 10
            }}>
                {/* Window sill */}
                <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    height: '40px',
                    background: '#334155',
                    borderTop: '2px solid #475569'
                }}></div>
            </div>

            {/* Interior / Timer UI */}
            <div className="interior-ui" style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 20,
                textAlign: 'center',
                background: 'rgba(15, 23, 42, 0.6)',
                padding: '2rem',
                borderRadius: '1rem',
                backdropFilter: 'blur(5px)',
                border: '1px solid rgba(255,255,255,0.1)'
            }}>
                <h2 style={{ color: '#94a3b8', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '1rem' }}>
                    Travelling: {origin} ⟶ {destination}
                </h2>

                <div className="timer" style={{
                    fontSize: '6rem',
                    fontWeight: '700',
                    color: '#f8fafc',
                    textShadow: '0 0 20px rgba(56, 189, 248, 0.5)',
                    fontVariantNumeric: 'tabular-nums'
                }}>
                    {formatTime(timeLeft)}
                </div>

                <div className="progress-bar" style={{
                    width: '100%',
                    height: '4px',
                    background: '#334155',
                    marginTop: '2rem',
                    borderRadius: '2px',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        width: `${progress}%`,
                        height: '100%',
                        background: '#38bdf8',
                        transition: 'width 1s linear'
                    }}></div>
                </div>

                <div className="controls" style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button
                        onClick={() => setIsActive(!isActive)}
                        style={{
                            padding: '0.75rem 1.5rem',
                            borderRadius: '0.5rem',
                            background: 'rgba(255,255,255,0.1)',
                            color: 'white',
                            fontSize: '1rem'
                        }}
                    >
                        {isActive ? 'Pause Journey' : 'Resume'}
                    </button>
                    <button
                        onClick={onReset}
                        style={{
                            padding: '0.75rem 1.5rem',
                            borderRadius: '0.5rem',
                            background: 'rgba(239, 68, 68, 0.2)',
                            color: '#ef4444',
                            fontSize: '1rem'
                        }}
                    >
                        Stop
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TrainJourney;
