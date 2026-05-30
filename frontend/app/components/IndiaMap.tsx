'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CITY_CENTER, SEVERITY_COLORS } from '../lib/indiaData';

interface Hospital {
  id: number; name: string; short: string;
  pos: [number, number]; icuAvail: number; occupancy: number;
}
interface Ambulance {
  id: string; name: string; pos: [number, number]; status: string;
}
interface Node {
  id: string; name: string; area: string; pos: [number, number];
}
interface ActiveEmergency {
  id: string;
  node: Node;
  disease: { severity: string; name: string };
  ambulance: Ambulance | null;
  hospital: Hospital | null;
  status: string;
  time: string;
}

interface Props {
  hospitals: Hospital[];
  ambulances: Ambulance[];
  nodes: Node[];
  selectedNode: Node | null;
  activeEmergencies: ActiveEmergency[];
  onNodeClick: (node: Node) => void;
}

function makeIcon(emoji: string, size = 28) {
  return L.divIcon({
    html: `<div style="font-size:${size}px;line-height:1;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.7))">${emoji}</div>`,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export default function IndiaMap({ hospitals, ambulances, nodes, selectedNode, activeEmergencies, onNodeClick }: Props) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.Layer[]>([]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: CITY_CENTER,
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach(m => map.removeLayer(m));
    markersRef.current = [];

    const add = (layer: L.Layer) => { layer.addTo(map); markersRef.current.push(layer); };

    // Hospitals
    hospitals.forEach(h => {
      const color = h.occupancy > 80 ? '#ef4444' : h.occupancy > 60 ? '#f97316' : '#22c55e';
      const circle = L.circleMarker(h.pos, { radius: 14, color, fillColor: color, fillOpacity: 0.25, weight: 2.5 });
      const icon = L.marker(h.pos, { icon: makeIcon('🏥', 22) });
      icon.bindPopup(`<b>${h.name}</b><br>ICU Available: ${h.icuAvail}<br>Occupancy: ${h.occupancy}%`);
      add(circle); add(icon);
    });

    // Ambulances
    ambulances.forEach(a => {
      const icon = L.marker(a.pos, { icon: makeIcon(a.status === 'dispatched' ? '🚑' : '🚐', 20) });
      icon.bindPopup(`<b>${a.id}</b><br>${a.name}<br>Status: ${a.status}`);
      add(icon);
    });

    // Emergency nodes (location pins)
    nodes.forEach(node => {
      const isSelected = selectedNode?.id === node.id;
      const circle = L.circleMarker(node.pos, {
        radius: isSelected ? 14 : 10,
        color: isSelected ? '#60a5fa' : '#94a3b8',
        fillColor: isSelected ? '#3b82f6' : '#475569',
        fillOpacity: isSelected ? 0.5 : 0.3,
        weight: isSelected ? 3 : 1.5,
      });
      circle.bindPopup(`<b>${node.name}</b><br>${node.area}`);
      circle.on('click', () => onNodeClick(node));
      add(circle);

      if (isSelected) {
        const pulse = L.circleMarker(node.pos, {
          radius: 22,
          color: '#60a5fa',
          fillColor: '#3b82f6',
          fillOpacity: 0.1,
          weight: 1.5,
        });
        add(pulse);
      }
    });

    // Active emergencies
    activeEmergencies.forEach(em => {
      const color = SEVERITY_COLORS[em.disease.severity] ?? '#ef4444';
      const marker = L.circleMarker(em.node.pos, {
        radius: 8, color, fillColor: color, fillOpacity: 0.8, weight: 2,
      });
      marker.bindPopup(`<b>${em.id}</b><br>${em.disease.name}<br>Status: ${em.status}`);
      add(marker);

      // Route line to hospital
      if (em.hospital) {
        const line = L.polyline([em.node.pos, em.hospital.pos], {
          color, weight: 2, dashArray: '6 8', opacity: 0.7,
        });
        add(line);
      }
    });

  }, [hospitals, ambulances, nodes, selectedNode, activeEmergencies, onNodeClick]);

  return (
    <div
      ref={containerRef}
      style={{ height: 520, width: '100%', borderRadius: 12, overflow: 'hidden' }}
    />
  );
}
