import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { cities } from '../data/cities';

// Fix for default Leaflet marker icons in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Icons
const createCityIcon = (color) => L.divIcon({
    className: 'custom-city-icon',
    html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 5px rgba(0,0,0,0.5);"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6]
});

const planeIcon = L.divIcon({
    className: 'plane-icon',
    html: `
        <div style="width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
            <svg viewBox="0 0 24 24" fill="#eab308" stroke="white" stroke-width="1.5" style="width: 100%; height: 100%; filter: drop-shadow(0 0 4px rgba(0,0,0,0.5));">
                <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
            </svg>
        </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
});

// Component to handle map view updates
const MapController = ({ center, zoom }) => {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.flyTo(center, zoom, { duration: 1.5 });
        }
    }, [center, zoom, map]);
    return null;
};

const WorldMap = ({ onSelectCity, origin, destination, trainPosition }) => {
    const [center, setCenter] = useState([20, 0]);
    const [zoom, setZoom] = useState(2);

    const originCity = useMemo(() => cities.find(c => c.name === origin), [origin]);
    const destinationCity = useMemo(() => cities.find(c => c.name === destination), [destination]);

    // Calculate Bearing for Plane Rotation
    const bearing = useMemo(() => {
        if (!originCity?.coordinates || !destinationCity?.coordinates) return 0;
        const [lon1, lat1] = originCity.coordinates;
        const [lon2, lat2] = destinationCity.coordinates;

        const dLon = (lon2 - lon1) * Math.PI / 180;
        const lat1Rad = lat1 * Math.PI / 180;
        const lat2Rad = lat2 * Math.PI / 180;

        const y = Math.sin(dLon) * Math.cos(lat2Rad);
        const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) - Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);

        const brng = Math.atan2(y, x) * 180 / Math.PI;
        return (brng + 360) % 360;
    }, [originCity, destinationCity]);

    // Auto-Zoom Logic
    useEffect(() => {
        if (originCity?.coordinates && destinationCity?.coordinates) {
            // Leaflet uses [lat, lng], but our data is [lng, lat]
            const bounds = L.latLngBounds(
                [originCity.coordinates[1], originCity.coordinates[0]],
                [destinationCity.coordinates[1], destinationCity.coordinates[0]]
            );
            // We can't easily use fitBounds with the controllable logic perfectly in this simple setup
            // So we'll stick to center/zoom logic or finding center
            const centerLat = (originCity.coordinates[1] + destinationCity.coordinates[1]) / 2;
            const centerLon = (originCity.coordinates[0] + destinationCity.coordinates[0]) / 2;

            // Heuristic zoom
            const dist = Math.sqrt(
                Math.pow(originCity.coordinates[0] - destinationCity.coordinates[0], 2) +
                Math.pow(originCity.coordinates[1] - destinationCity.coordinates[1], 2)
            );

            let displayZoom = 3;
            if (dist < 10) displayZoom = 6;
            else if (dist < 30) displayZoom = 5;
            else if (dist < 90) displayZoom = 3;
            else displayZoom = 2;

            setCenter([centerLat, centerLon]);
            setZoom(displayZoom);

        } else if (originCity) {
            setCenter([originCity.coordinates[1], originCity.coordinates[0]]);
            setZoom(5);
        }
    }, [originCity, destinationCity]);

    const getCityPos = (city) => [city.coordinates[1], city.coordinates[0]]; // Flip for Leaflet

    return (
        <div className="map-container" style={{ width: "100%", height: "100%", background: '#aad3df' }}>
            <MapContainer
                center={[20, 0]}
                zoom={2}
                style={{ width: "100%", height: "100%" }}
                minZoom={2}
                maxBounds={[[-90, -180], [90, 180]]}
            >
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                    noWrap={true}
                />

                <MapController center={center} zoom={zoom} />

                {/* Cities Markers */}
                {cities.map((city) => {
                    const isOrigin = origin === city.name;
                    const isDest = destination === city.name;
                    const color = isOrigin ? "#166534" : isDest ? "#991b1b" : "#0284c7";

                    return (
                        <Marker
                            key={city.name}
                            position={getCityPos(city)}
                            icon={createCityIcon(color)}
                            eventHandlers={{
                                click: () => onSelectCity(city.name),
                            }}
                        >
                            <Popup>
                                <strong>{city.name}</strong>
                                {(isOrigin || isDest) && <div style={{ marginTop: '4px', fontSize: '0.8em' }}>{isOrigin ? 'Origin' : 'Destination'}</div>}
                            </Popup>
                        </Marker>
                    );
                })}

                {/* Route Line */}
                {originCity && destinationCity && (
                    <Polyline
                        positions={[getCityPos(originCity), getCityPos(destinationCity)]}
                        color="#1a73e8"
                        dashArray="10, 10"
                        weight={3}
                        opacity={0.6}
                    />
                )}

                {/* Plane Marker */}
                {trainPosition && (
                    <Marker
                        position={[trainPosition[1], trainPosition[0]]} // Flip for Leaflet
                        icon={L.divIcon({
                            className: 'rotated-plane',
                            html: `<div style="transform: rotate(${bearing - 45}deg); width: 24px; height: 24px;">
                                    <svg viewBox="0 0 24 24" fill="#eab308" stroke="white" stroke-width="1.5">
                                        <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                                    </svg>
                                   </div>`,
                            iconSize: [24, 24],
                            iconAnchor: [12, 12]
                        })}
                        zIndexOffset={1000}
                    />
                )}

            </MapContainer>

            {/* Floating UI for selection status - Kept from original */}
            {!trainPosition && (
                <div style={{
                    position: 'absolute',
                    bottom: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(255, 255, 255, 0.9)',
                    padding: '1rem 2rem',
                    borderRadius: '1rem',
                    border: '1px solid rgba(0,0,0,0.1)',
                    textAlign: 'center',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    zIndex: 1000, // Leaflet z-index is high
                    whiteSpace: 'nowrap',
                    color: '#0f172a'
                }}>
                    {!origin && <p>Select <strong>Departure City</strong></p>}
                    {origin && !destination && <p>Select <strong>Destination</strong> from {origin}</p>}
                    {origin && destination && <p>Route: <strong>{origin}</strong> ➔ <strong>{destination}</strong></p>}
                </div>
            )}
        </div>
    );
};

export default WorldMap;
