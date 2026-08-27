import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Polygon, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useGCSStore } from '../../store/gcsStore';
import { Survivor, Hazard, Alert } from '../../types';
import { HeartPulse, Flame, Navigation, AlertTriangle, ShieldCheck, MapPin } from 'lucide-react';

// Custom Leaflet SVG icon generator
const createCustomIcon = (type: 'drone' | 'survivor' | 'hazard' | 'waypoint', heading = 0) => {
  let color = '#38bdf8';
  let htmlString = '';

  if (type === 'drone') {
    color = '#0284c7';
    htmlString = `
      <div style="transform: rotate(${heading}deg); transition: transform 0.5s linear; display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; background: rgba(2, 132, 199, 0.25); border: 2px solid #38bdf8; border-radius: 50%; box-shadow: 0 0 15px rgba(56, 189, 248, 0.8);">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="12 2 19 21 12 17 5 21 12 2"></polygon>
        </svg>
      </div>
    `;
  } else if (type === 'survivor') {
    htmlString = `
      <div style="display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; background: rgba(239, 68, 68, 0.85); border: 2px solid #ffffff; border-radius: 50%; box-shadow: 0 0 12px rgba(239, 68, 68, 0.9);">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
        </svg>
      </div>
    `;
  } else if (type === 'hazard') {
    htmlString = `
      <div style="display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; background: rgba(249, 115, 22, 0.85); border: 2px solid #ffffff; border-radius: 50%; box-shadow: 0 0 12px rgba(249, 115, 22, 0.9);">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5">
          <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
        </svg>
      </div>
    `;
  } else {
    htmlString = `
      <div style="display: flex; align-items: center; justify-content: center; width: 18px; height: 18px; background: #6366f1; border: 2px solid #ffffff; border-radius: 50%;">
      </div>
    `;
  }

  return L.divIcon({
    html: htmlString,
    className: 'custom-gcs-marker',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18]
  });
};

interface GCSMapProps {
  onSelectSurvivor?: (s: Survivor) => void;
  onSelectHazard?: (h: Hazard) => void;
  height?: string;
  showLayerControls?: boolean;
}

export const GCSMap: React.FC<GCSMapProps> = ({ 
  onSelectSurvivor, 
  onSelectHazard, 
  height = "h-full",
  showLayerControls = true 
}) => {
  const store = useGCSStore();
  const drone = store.droneStatus;
  const telemetry = store.latestTelemetry;

  // Map layer toggle states
  const [layers, setLayers] = useState({
    drone: true,
    flightPath: true,
    survivors: true,
    hazards: true,
    coverage: true,
    noFlyZone: true,
    safeRoute: false,
    tileStyle: 'dark' // dark vs satellite vs osm
  });

  const centerLat = telemetry?.latitude || drone?.latitude || 18.52345;
  const centerLon = telemetry?.longitude || drone?.longitude || 73.85621;
  const heading = telemetry?.heading || drone?.heading || 0;

  // Extract flight path points
  const flightPath: [number, number][] = store.telemetryHistory.map(t => [t.latitude, t.longitude]);

  // Mission search area polygon
  const missionPolygon: [number, number][] = store.activeMission?.polygon_data?.map(
    (pt: number[]) => [pt[0], pt[1]] as [number, number]
  ) || [
    [18.5260, 73.8530],
    [18.5260, 73.8590],
    [18.5200, 73.8590],
    [18.5200, 73.8530]
  ];

  // Tile URL based on selected style
  const tileUrl = layers.tileStyle === 'dark'
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  return (
    <div className={`relative w-full ${height} overflow-hidden rounded-lg border border-slate-800 bg-slate-950`}>
      {/* Layer Toggles Control Panel Overlay */}
      {showLayerControls && (
        <div className="absolute top-3 right-3 z-[1000] bg-slate-900/90 backdrop-blur-md border border-slate-800 p-2.5 rounded-lg shadow-xl text-xs space-y-1.5 w-44 font-mono select-none">
          <div className="font-bold text-slate-300 pb-1 border-b border-slate-800 flex justify-between">
            <span>MAP LAYERS</span>
            <span className="text-sky-400">GIS</span>
          </div>

          <label className="flex items-center gap-2 text-slate-300 cursor-pointer hover:text-white">
            <input type="checkbox" checked={layers.drone} onChange={e => setLayers({ ...layers, drone: e.target.checked })} />
            <span>Drone Position</span>
          </label>
          <label className="flex items-center gap-2 text-slate-300 cursor-pointer hover:text-white">
            <input type="checkbox" checked={layers.flightPath} onChange={e => setLayers({ ...layers, flightPath: e.target.checked })} />
            <span>Flight Path</span>
          </label>
          <label className="flex items-center gap-2 text-slate-300 cursor-pointer hover:text-white">
            <input type="checkbox" checked={layers.survivors} onChange={e => setLayers({ ...layers, survivors: e.target.checked })} />
            <span className="text-red-400 font-semibold">Survivors</span>
          </label>
          <label className="flex items-center gap-2 text-slate-300 cursor-pointer hover:text-white">
            <input type="checkbox" checked={layers.hazards} onChange={e => setLayers({ ...layers, hazards: e.target.checked })} />
            <span className="text-amber-400 font-semibold">Hazards</span>
          </label>
          <label className="flex items-center gap-2 text-slate-300 cursor-pointer hover:text-white">
            <input type="checkbox" checked={layers.coverage} onChange={e => setLayers({ ...layers, coverage: e.target.checked })} />
            <span>Search Area</span>
          </label>

          <div className="pt-1.5 border-t border-slate-800 flex justify-between text-[11px]">
            <button 
              onClick={() => setLayers({ ...layers, tileStyle: layers.tileStyle === 'dark' ? 'osm' : 'dark' })} 
              className="text-sky-400 hover:underline font-bold"
            >
              Tile: {layers.tileStyle.toUpperCase()}
            </button>
          </div>
        </div>
      )}

      {/* Main Interactive Leaflet Map */}
      <MapContainer
        center={[centerLat, centerLon]}
        zoom={16}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url={tileUrl}
        />

        {/* Search Polygon */}
        {layers.coverage && (
          <Polygon 
            positions={missionPolygon} 
            pathOptions={{ color: '#0284c7', fillColor: '#0284c7', fillOpacity: 0.12, weight: 2, dashArray: '6, 6' }} 
          />
        )}

        {/* Flight Path Line */}
        {layers.flightPath && flightPath.length > 1 && (
          <Polyline 
            positions={flightPath} 
            pathOptions={{ color: '#38bdf8', weight: 3, opacity: 0.8 }} 
          />
        )}

        {/* Drone Marker */}
        {layers.drone && (
          <Marker 
            position={[centerLat, centerLon]} 
            icon={createCustomIcon('drone', heading)}
          >
            <Popup className="gcs-dark-popup">
              <div className="p-1 font-mono text-xs text-slate-900 space-y-1">
                <div className="font-bold text-sky-700">DRONE-01 ALPHA</div>
                <div>Lat: {centerLat.toFixed(5)}</div>
                <div>Lon: {centerLon.toFixed(5)}</div>
                <div>Alt: {telemetry?.altitude?.toFixed(1) || 0} m</div>
                <div>Speed: {telemetry?.speed?.toFixed(1) || 0} m/s</div>
                <div>Heading: {heading.toFixed(0)}°</div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Survivors Markers */}
        {layers.survivors && store.survivors.map((survivor) => (
          <Marker
            key={survivor.survivor_id}
            position={[survivor.latitude, survivor.longitude]}
            icon={createCustomIcon('survivor')}
            eventHandlers={{
              click: () => onSelectSurvivor && onSelectSurvivor(survivor)
            }}
          >
            <Popup>
              <div className="p-1 font-mono text-xs text-slate-900">
                <div className="font-bold text-red-600">{survivor.survivor_id} ({survivor.priority})</div>
                <div>Confidence: {Math.round(survivor.confidence * 100)}%</div>
                <div>RGB: {survivor.rgb_confirmed ? 'CONFIRMED' : 'NO'}</div>
                <div>Thermal: {survivor.thermal_confirmed ? 'CONFIRMED' : 'NO'}</div>
                <div>Status: {survivor.status}</div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Hazard Markers */}
        {layers.hazards && store.hazards.map((hazard) => (
          <Marker
            key={hazard.hazard_id}
            position={[hazard.latitude, hazard.longitude]}
            icon={createCustomIcon('hazard')}
            eventHandlers={{
              click: () => onSelectHazard && onSelectHazard(hazard)
            }}
          >
            <Popup>
              <div className="p-1 font-mono text-xs text-slate-900">
                <div className="font-bold text-amber-600">{hazard.hazard_id} ({hazard.category})</div>
                <div>Severity: {hazard.severity}</div>
                <div>Confidence: {Math.round(hazard.confidence * 100)}%</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
