import React, { useState } from 'react';

const TripSetup = ({ origin, destination, onStartJourney, onBack }) => {
    const [duration, setDuration] = useState(25); // Default 25 minutes

    return (
        <div className="setup-container fade-in" style={{
            maxWidth: '600px',
            margin: '0 auto',
            padding: '2rem',
            background: 'rgba(30, 41, 59, 0.8)',
            borderRadius: '1rem',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.1)',
            textAlign: 'center'
        }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem', color: '#f8fafc' }}>Plan Your Journey</h2>

            <div className="route-display" style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '2rem',
                fontSize: '1.25rem',
                color: '#94a3b8'
            }}>
                <span style={{ color: '#22c55e', fontWeight: 'bold' }}>{origin}</span>
                <span>⟶</span>
                <span style={{ color: '#ef4444', fontWeight: 'bold' }}>{destination}</span>
            </div>

            <div className="duration-selector" style={{ marginBottom: '2rem' }}>
                <p style={{ marginBottom: '1rem', color: '#cbd5e1' }}>Select Travel Time (Focus Duration)</p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                    {[15, 25, 45, 60].map(mins => (
                        <button
                            key={mins}
                            onClick={() => setDuration(mins)}
                            style={{
                                padding: '0.75rem 1.25rem',
                                borderRadius: '0.5rem',
                                border: duration === mins ? '2px solid #38bdf8' : '2px solid transparent',
                                background: duration === mins ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255,255,255,0.05)',
                                color: duration === mins ? '#38bdf8' : '#94a3b8',
                                fontWeight: '600',
                                transition: 'all 0.2s'
                            }}
                        >
                            {mins}m
                        </button>
                    ))}
                </div>
                <div style={{ marginTop: '1rem' }}>
                    <label style={{ marginRight: '0.5rem', color: '#94a3b8' }}>Custom:</label>
                    <input
                        type="number"
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value))}
                        style={{
                            padding: '0.5rem',
                            borderRadius: '0.25rem',
                            border: '1px solid #475569',
                            background: 'transparent',
                            color: 'white',
                            width: '60px',
                            textAlign: 'center'
                        }}
                    />
                    <span style={{ marginLeft: '0.5rem', color: '#94a3b8' }}>min</span>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <button
                    onClick={onBack}
                    style={{
                        padding: '0.75rem 1.5rem',
                        borderRadius: '0.5rem',
                        background: 'transparent',
                        color: '#94a3b8',
                        border: '1px solid #475569'
                    }}
                >
                    Back to Map
                </button>
                <button
                    className="btn-primary"
                    onClick={() => onStartJourney(duration)}
                    style={{ minWidth: '150px' }}
                >
                    Board Train
                </button>
            </div>
        </div>
    );
};

export default TripSetup;
