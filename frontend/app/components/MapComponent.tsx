'use client';

import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useAppStore } from '../lib/useAppStore';

// Default center (San Francisco for example)
const center: [number, number] = [37.7749, -122.4194];

// Sample Data
const hospitals = [
  { id: 1, name: 'City General', pos: [37.7749, -122.4194] as [number, number] },
  { id: 2, name: 'Mercy Hospital', pos: [37.7833, -122.4167] as [number, number] },
];

const emergencies = [
  { id: 1, pos: [37.7650, -122.4200] as [number, number], status: 'waiting' },
  { id: 2, pos: [37.7700, -122.4300] as [number, number], status: 'assigned' },
];

const ambulances = [
  { id: 1, pos: [37.7675, -122.4250] as [number, number], target: 1 },
];

export default function MapComponent() {
  const { disasterMode } = useAppStore();

  return (
    <div className="h-[600px] w-full rounded-xl overflow-hidden border border-slate-700/50 shadow-2xl relative">
      {disasterMode && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-red-600/90 text-white px-4 py-2 rounded-full font-bold shadow-[0_0_15px_rgba(220,38,38,0.8)] animate-pulse border border-red-400">
          MASS CASUALTY EVENT DETECTED
        </div>
      )}
      <MapContainer 
        center={center} 
        zoom={13} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {/* Hospitals */}
        {hospitals.map(h => (
          <CircleMarker 
            key={`h-${h.id}`} 
            center={h.pos} 
            radius={10} 
            pathOptions={{ color: '#4ade80', fillColor: '#4ade80', fillOpacity: 0.8 }}
          >
            <Popup>
              <strong className="text-slate-800">{h.name}</strong>
            </Popup>
          </CircleMarker>
        ))}

        {/* Emergencies */}
        {emergencies.map(e => (
          <CircleMarker 
            key={`e-${e.id}`} 
            center={e.pos} 
            radius={6} 
            pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.9 }}
            className={disasterMode ? 'animate-ping' : ''}
          >
            <Popup>
              <strong className="text-slate-800">Emergency #{e.id}</strong>
            </Popup>
          </CircleMarker>
        ))}

        {/* Disaster Mode Extra Emergencies (Mock) */}
        {disasterMode && Array.from({length: 20}).map((_, i) => (
           <CircleMarker 
           key={`de-${i}`} 
           center={[center[0] + (Math.random() - 0.5) * 0.1, center[1] + (Math.random() - 0.5) * 0.1]} 
           radius={5} 
           pathOptions={{ color: '#f97316', fillColor: '#f97316', fillOpacity: 0.7 }}
         />
        ))}

        {/* Ambulances */}
        {ambulances.map(a => (
          <React.Fragment key={`a-${a.id}`}>
            <CircleMarker 
              center={a.pos} 
              radius={8} 
              pathOptions={{ color: '#60a5fa', fillColor: '#60a5fa', fillOpacity: 1 }}
            >
              <Popup>
                <strong className="text-slate-800">Ambulance #{a.id}</strong>
              </Popup>
            </CircleMarker>
            <Polyline 
              positions={[a.pos, emergencies.find(e => e.id === a.target)?.pos || a.pos]} 
              pathOptions={{ color: '#60a5fa', dashArray: '5, 10' }} 
            />
          </React.Fragment>
        ))}

      </MapContainer>
    </div>
  );
}
