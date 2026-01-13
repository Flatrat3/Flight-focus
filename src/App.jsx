import React, { useState, useEffect, useMemo } from 'react';
import './index.css';
import { cities } from './data/cities';
import WorldMap from './components/WorldMap';
import TripSetup from './components/TripSetup';
import JourneyOverlay from './components/JourneyOverlay';

import { db } from './services/db';

function App() {
  const [view, setView] = useState('map'); // 'map', 'setup', 'journey'
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [duration, setDuration] = useState(25);

  // Timer State
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);

  // Train Animation State
  const [trainPosition, setTrainPosition] = useState(null);

  const originCoords = useMemo(() => cities.find(c => c.name === origin)?.coordinates, [origin]);
  const destCoords = useMemo(() => cities.find(c => c.name === destination)?.coordinates, [destination]);

  // Request Notification Permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  const handleArrival = () => {
    // Save Session to DB
    db.addSession({
      origin,
      destination,
      duration,
      completed: true
    });

    // Browser Notification
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Flight Arrived! 🛬", {
        body: `Welcome to ${destination}. Your focus session is complete.`,
        icon: '/vite.svg' // default vite icon or any asset
      });
    }
    // Audio Notification (Optional, simple beep)
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'); // Simple ding
      audio.play().catch(e => console.log("Audio play failed", e));
    } catch (e) {
      console.error("Audio error", e);
    }
  };

  // Timer Effect
  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      handleArrival();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  // Animation Position Interpolation Effect
  useEffect(() => {
    if (view === 'journey' && originCoords && destCoords) {
      const totalSeconds = duration * 60;
      const elapsed = totalSeconds - timeLeft;
      const progress = elapsed / totalSeconds; // 0 to 1

      // Linear interpolation (Simple)
      const currentLng = originCoords[0] + (destCoords[0] - originCoords[0]) * progress;
      const currentLat = originCoords[1] + (destCoords[1] - originCoords[1]) * progress;

      setTrainPosition([currentLng, currentLat]);
    } else {
      setTrainPosition(null);
    }
  }, [timeLeft, view, originCoords, destCoords, duration]);

  const handleCitySelect = (city) => {
    if (!origin) {
      setOrigin(city);
    } else if (!destination && city !== origin) {
      setDestination(city);
      setTimeout(() => setView('setup'), 500);
    }
  };

  const handleStartJourney = (selectedDuration) => {
    setDuration(selectedDuration);
    setTimeLeft(selectedDuration * 60);
    setIsActive(true);
    setView('journey');
  };

  const handleReset = () => {
    setView('map');
    setOrigin(null);
    setDestination(null);
    setIsActive(false);
    setTrainPosition(null);
  };

  return (
    <div className="app-container" style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', background: '#0f172a' }}>

      {/* Map is ALWAYS rendered now */}
      <WorldMap
        onSelectCity={handleCitySelect}
        origin={origin}
        destination={destination}
        trainPosition={trainPosition}
      />

      {/* Overlays */}
      {view === 'setup' && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 2000, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <TripSetup
            origin={origin}
            destination={destination}
            onStartJourney={handleStartJourney}
            onBack={() => {
              setView('map');
              setDestination(null);
            }}
          />
        </div>
      )}

      {view === 'journey' && (
        <JourneyOverlay
          duration={duration}
          timeLeft={timeLeft}
          onPause={() => setIsActive(!isActive)}
          onStop={handleReset}
          isActive={isActive}
          origin={origin}
          destination={destination}
          isArrived={timeLeft === 0}
        />
      )}
    </div>
  );
}

export default App;
