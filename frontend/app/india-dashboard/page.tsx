'use client';

import React, { useState, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { 
  INDIA_HOSPITALS, INDIA_AMBULANCES, EMERGENCY_NODES, 
  DISEASES_AND_EMERGENCIES, SEVERITY_COLORS, CITY_CENTER, EMERGENCY_ALERTS 
} from '../lib/indiaData';
import {
  triggerDisaster,
  fetchEmergencies,
  DisasterDistribution,
  EmergencyRecord,
} from '../lib/api';
import { useEffect } from 'react';

const MapWithNoSSR = dynamic(() => import('../components/IndiaMap'), { ssr: false });

type Disease = typeof DISEASES_AND_EMERGENCIES[0];
type Node = typeof EMERGENCY_NODES[0];

interface ActiveEmergency {
  id: string;
  node: Node;
  disease: Disease;
  ambulance: typeof INDIA_AMBULANCES[0] | null;
  hospital: typeof INDIA_HOSPITALS[0] | null;
  status: string;
  time: string;
}

const severityClass: Record<string, string> = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/50',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
  low: 'bg-green-500/20 text-green-400 border-green-500/50',
};

export default function IndiaEmergencyDashboard() {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [selectedDisease, setSelectedDisease] = useState<Disease | null>(null);
  const [activeEmergencies, setActiveEmergencies] = useState<ActiveEmergency[]>([]);
  const [dispatchLog, setDispatchLog] = useState<string[]>([]);
  const [searchDisease, setSearchDisease] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [isDispatching, setIsDispatching] = useState(false);
  // disaster‑scenario UI state
  const [isDisasterLoading, setDisasterLoading] = useState(false);
  const [disasterResult, setDisasterResult] = useState<DisasterDistribution | null>(null);
  const [emergencyList, setEmergencyList] = useState<EmergencyRecord[]>([]);
  const [isEmergenciesLoading, setEmergenciesLoading] = useState(false);
  const counterRef = useRef(2050);

  const categories = ['All', ...Array.from(new Set(DISEASES_AND_EMERGENCIES.map(d => d.category)))];
  const severities = ['All', 'critical', 'high', 'medium', 'low'];

  const filteredDiseases = DISEASES_AND_EMERGENCIES.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(searchDisease.toLowerCase()) || d.icdCode.toLowerCase().includes(searchDisease.toLowerCase());
    const matchCat = filterCategory === 'All' || d.category === filterCategory;
    const matchSev = filterSeverity === 'All' || d.severity === filterSeverity;
    return matchSearch && matchCat && matchSev;
  });

  const findNearestAmbulance = useCallback((node: Node) => {
    const available = INDIA_AMBULANCES.filter(a => a.status === 'available');
    if (!available.length) return null;
    return available.reduce((nearest, amb) => {
      const dNearest = Math.hypot(nearest.pos[0] - node.pos[0], nearest.pos[1] - node.pos[1]);
      const dCurr = Math.hypot(amb.pos[0] - node.pos[0], amb.pos[1] - node.pos[1]);
      return dCurr < dNearest ? amb : nearest;
    });
  }, []);

  const findBestHospital = useCallback((disease: Disease, node: Node) => {
    const candidates = INDIA_HOSPITALS
      .filter(h => disease.requiresICU ? h.icuAvail > 0 : h.generalAvail > 0)
      .filter(h => h.specialties.some(s => s.toLowerCase().includes(disease.specialist.toLowerCase().split(' ')[0])) || true);
    if (!candidates.length) return INDIA_HOSPITALS[0];
    
    const getDistance = (p1: [number, number], p2: [number, number]) => Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);

    if (disease.severity === 'critical') {
      return candidates.reduce((nearest, h) => {
        const dNearest = getDistance(nearest.pos, node.pos);
        const dCurr = getDistance(h.pos, node.pos);
        return dCurr < dNearest ? h : nearest;
      });
    } else {
      return candidates.reduce((best, h) => {
        const dBest = getDistance(best.pos, node.pos);
        const dCurr = getDistance(h.pos, node.pos);
        
        // Max distance across Bengaluru map is ~0.5 degrees
        const maxDist = 0.5;
        const bestDistScore = Math.max(0, 1 - (dBest / maxDist));
        const currDistScore = Math.max(0, 1 - (dCurr / maxDist));

        let resWeight = 0.5;
        let distWeight = 0.5;
        if (disease.severity === 'high') { resWeight = 0.7; distWeight = 0.3; }
        else if (disease.severity === 'medium') { resWeight = 0.6; distWeight = 0.4; }

        const maxIcu = Math.max(...candidates.map(c => c.icuAvail), 1);
        const maxGen = Math.max(...candidates.map(c => c.generalAvail), 1);

        const bRes = (best.icuAvail / maxIcu * 0.6) + (best.generalAvail / maxGen * 0.4);
        const cRes = (h.icuAvail / maxIcu * 0.6) + (h.generalAvail / maxGen * 0.4);

        const bScore = (bRes * resWeight) + (bestDistScore * distWeight);
        const cScore = (cRes * resWeight) + (currDistScore * distWeight);

        return cScore > bScore ? h : best;
      });
    }
  }, []);

  const dispatchEmergency = () => {
    if (!selectedNode || !selectedDisease) return;
    setIsDispatching(true);

    setTimeout(() => {
      const amb = findNearestAmbulance(selectedNode);
      const hosp = findBestHospital(selectedDisease, selectedNode);
      const id = `EM-${counterRef.current++}`;
      const now = new Date().toLocaleTimeString('en-IN');

      const newEmergency: ActiveEmergency = {
        id,
        node: selectedNode,
        disease: selectedDisease,
        ambulance: amb,
        hospital: hosp,
        status: amb ? 'Ambulance Assigned' : 'Waiting',
        time: 'Just now',
      };

      setActiveEmergencies(prev => [newEmergency, ...prev.slice(0, 9)]);
      setDispatchLog(prev => [
        `[${now}] ${id} → ${selectedNode.name} → ${selectedDisease.name} → ${amb?.id ?? 'No amb avail'} → ${hosp?.short ?? 'N/A'}`,
        ...prev.slice(0, 19),
      ]);

      toast.success(`Emergency Dispatched: ${id}`, { 
        description: `${selectedDisease.name} at ${selectedNode.name}. ${amb ? 'Ambulance ' + amb.id + ' assigned.' : 'Pending ambulance.'}`,
        duration: 5000,
      });

      setSelectedDisease(null);
      setIsDispatching(false);
    }, 1200);
  };

  // -------------------------------------------------------------------------
  // Load the list of generated emergencies after a disaster is triggered.
  // -------------------------------------------------------------------------
  const loadEmergencies = async () => {
    try {
      setEmergenciesLoading(true);
      const data = await fetchEmergencies(0, 200);
      setEmergencyList(data);
    } catch (e: any) {
      toast.error('Failed to load emergencies', {
        description: e.message ?? 'Unknown error',
        duration: 5000,
      });
    } finally {
      setEmergenciesLoading(false);
    }
  };

  // -------------------------------------------------------------------------
  // Activate disaster – call backend, show distribution, then pull emergencies.
  // -------------------------------------------------------------------------
  const handleDisaster = async () => {
    try {
      setDisasterLoading(true);
      const dist = await triggerDisaster(100);
      setDisasterResult(dist);
      toast.success('Disaster scenario created', {
        description: `Allocated patients to ${Object.keys(dist.hospital_allocations).length} hospitals`,
        duration: 5000,
      });
      // after the distribution is shown, fetch the concrete emergencies
      await loadEmergencies();
    } catch (e: any) {
      toast.error('Disaster trigger failed', {
        description: e.message ?? 'Unknown error',
        duration: 5000,
      });
    } finally {
      setDisasterLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }} 
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-3">
            <span className="text-2xl">🇮🇳</span>
            Bengaluru Emergency Response
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            108 BEMS & Private Network · Bruhat Bengaluru Mahanagara Palike (BBMP)
          </p>
        </div>
        {/* ----- Disaster Scenario Button ----- */}
        <div className="flex flex-col items-end">
          <button
            onClick={handleDisaster}
            disabled={isDisasterLoading}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors duration-200 ${
              isDisasterLoading
                ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-500 text-white shadow-md hover:shadow-lg'
            }`}
          >
            {isDisasterLoading ? 'Activating…' : 'Activate Disaster Scenario (100)'}
          </button>
          
          {/* ----- Distribution summary (shown after disaster) ----- */}
          {disasterResult && (
            <div className="mt-4 w-full max-w-sm glass-sm p-4 rounded-lg border border-emerald-500/30">
              <h3 className="text-sm font-medium text-emerald-300 mb-2">
                Allocation Summary
              </h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-slate-200 max-h-40 overflow-y-auto">
                {Object.entries(disasterResult.hospital_allocations).map(
                  ([hospital, count]) => (
                    <li key={hospital}>
                      <span className="font-medium">{hospital}</span>: {count}{' '}
                      patient{count !== 1 ? 's' : ''}
                    </li>
                  )
                )}
              </ul>
              {disasterResult.overflow_warnings && disasterResult.overflow_warnings.length > 0 && (
                <div className="mt-2 text-xs text-red-400 max-h-24 overflow-y-auto">
                  <strong>Warnings:</strong>
                  <ul className="list-disc list-inside ml-2">
                    {disasterResult.overflow_warnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="flex items-center gap-1.5 text-green-400">
            <span className="relative flex h-2.5 w-2.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" /></span>
            BEMS Online
          </div>
          <div className="glass-sm px-3 py-1.5 rounded-lg text-slate-300">
            📍 Bengaluru, Karnataka
          </div>
        </div>
      </div>

      {/* Dispatch Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* STEP 1: Select Emergency Node */}
        <Card className="glass border border-blue-500/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-blue-400 flex items-center gap-2 text-base">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold border border-blue-500/40">1</span>
              Select Emergency Location
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-72 overflow-y-auto">
            {EMERGENCY_NODES.map(node => (
              <button
                key={node.id}
                onClick={() => setSelectedNode(prev => prev?.id === node.id ? null : node)}
                className={`w-full text-left p-3 rounded-lg border transition-all duration-200 text-sm hover:-translate-y-0.5 ${
                  selectedNode?.id === node.id
                    ? 'bg-blue-500/20 border-blue-400 text-blue-200 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                    : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:border-blue-500/40 hover:bg-slate-800/80 hover:shadow-lg'
                }`}
              >
                <div className="font-medium">{node.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{node.area} · {node.id}</div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* STEP 2: Select Disease */}
        <Card className="glass border border-orange-500/30 lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-orange-400 flex items-center gap-2 text-base">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold border border-orange-500/40">2</span>
                Select Emergency Type / Disease
              </CardTitle>
              {selectedDisease && (
                <Badge className={`${severityClass[selectedDisease.severity]} text-xs border`}>
                  {selectedDisease.severity.toUpperCase()}
                </Badge>
              )}
            </div>
            {/* Filters */}
            <div className="flex gap-2 flex-wrap mt-3">
              <input
                value={searchDisease}
                onChange={e => setSearchDisease(e.target.value)}
                placeholder="Search disease or ICD code..."
                className="flex-1 min-w-40 px-3 py-1.5 bg-slate-800/60 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-orange-500"
              />
              <select
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
                className="px-2 py-1.5 bg-slate-800/60 border border-slate-700 rounded-lg text-xs text-slate-300 focus:outline-none"
              >
                {categories.map(c => <option key={c}>{c}</option>)}
              </select>
              <select
                value={filterSeverity}
                onChange={e => setFilterSeverity(e.target.value)}
                className="px-2 py-1.5 bg-slate-800/60 border border-slate-700 rounded-lg text-xs text-slate-300 focus:outline-none"
              >
                {severities.map(s => <option key={s} className="capitalize">{s}</option>)}
              </select>
            </div>
          </CardHeader>
          <CardContent className="max-h-64 overflow-y-auto space-y-1.5">
            {filteredDiseases.map(disease => (
              <button
                key={disease.id}
                onClick={() => setSelectedDisease(prev => prev?.id === disease.id ? null : disease)}
                className={`w-full text-left p-3 rounded-lg border transition-all duration-200 hover:-translate-y-0.5 ${
                  selectedDisease?.id === disease.id
                    ? `${severityClass[disease.severity]} border-opacity-100 shadow-[0_0_15px_rgba(255,255,255,0.05)]`
                    : 'bg-slate-800/30 border-slate-700/30 text-slate-300 hover:bg-slate-800/60 hover:border-slate-500 hover:shadow-lg'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{disease.name}</span>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    <span className="text-xs text-slate-500 font-mono">{disease.icdCode}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${severityClass[disease.severity]}`}>
                      {disease.severity.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-slate-500 mt-1 flex gap-3">
                  <span>{disease.category}</span>
                  <span>·</span>
                  <span>👨‍⚕️ {disease.specialist}</span>
                  <span>·</span>
                  <span>⏱ ~{disease.avgResponseMin}min</span>
                  {disease.requiresICU && <span className="text-red-400">· 🏥 ICU Required</span>}
                </div>
              </button>
            ))}
            {filteredDiseases.length === 0 && (
              <div className="text-center text-slate-500 py-8 text-sm">No matching conditions found.</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Dispatch Action */}
      {(selectedNode || selectedDisease) && (
        <Card className="glass border border-emerald-500/40 animate-slide-in">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="text-2xl">🚨</div>
                <div>
                  <div className="text-sm font-semibold text-slate-200 mb-1">Dispatch Summary</div>
                  <div className="text-sm text-slate-400 space-y-0.5">
                    <div>📍 <span className="text-slate-200">{selectedNode?.name ?? <span className="text-yellow-400">⚠ Select a location</span>}</span> — {selectedNode?.area}</div>
                    <div>🩺 <span className="text-slate-200">{selectedDisease?.name ?? <span className="text-yellow-400">⚠ Select an emergency type</span>}</span></div>
                    {selectedDisease && (
                      <div className="flex gap-3 text-xs text-slate-500 mt-1">
                        <span>Specialist: {selectedDisease.specialist}</span>
                        <span>·</span>
                        <span>Response: ~{selectedDisease.avgResponseMin} min</span>
                        {selectedDisease.requiresICU && <span className="text-red-400">· ICU Required</span>}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={dispatchEmergency}
                disabled={!selectedNode || !selectedDisease || isDispatching}
                className={`px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 flex items-center gap-2 flex-shrink-0 ${
                  selectedNode && selectedDisease && !isDispatching
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] hover:-translate-y-1 active:translate-y-0'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                }`}
              >
                {isDispatching ? (
                  <><span className="animate-spin">⟳</span> Dispatching...</>
                ) : (
                  <><span>🚑</span> Dispatch Emergency</>
                )}
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Map + Live Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="glass h-full">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                🗺 Live Emergency Map — Bengaluru
                <span className="text-xs text-slate-500 font-normal ml-2">Click location pins to select</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <MapWithNoSSR
                hospitals={INDIA_HOSPITALS}
                ambulances={INDIA_AMBULANCES}
                nodes={EMERGENCY_NODES}
                selectedNode={selectedNode}
                activeEmergencies={activeEmergencies}
                onNodeClick={setSelectedNode}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {/* Live Queue */}
          <Card className="glass-sm flex flex-col" style={{ maxHeight: 340 }}>
            <CardHeader className="pb-2 flex-shrink-0">
              <CardTitle className="text-sm">🔴 Live Dispatch Queue</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto space-y-2">
              {[...activeEmergencies.map(e => ({
                id: e.id, location: e.node.name, type: e.disease.name,
                severity: e.disease.severity, ambulance: e.ambulance?.id ?? 'N/A',
                hospital: e.hospital?.short ?? 'N/A', status: e.status, time: e.time,
              })), ...EMERGENCY_ALERTS].slice(0, 8).map(em => (
                <div key={em.id} className={`p-3 rounded-lg border text-xs ${severityClass[em.severity]}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold font-mono">{em.id}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                      em.status === 'Waiting' ? 'bg-yellow-500/20 text-yellow-400' :
                      em.status === 'En Route' || em.status === 'Ambulance Assigned' ? 'bg-blue-500/20 text-blue-400' :
                      em.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-400' :
                      'bg-purple-500/20 text-purple-400'
                    }`}>{em.status}</span>
                  </div>
                  <div className="truncate text-slate-300">{em.type}</div>
                  <div className="text-slate-500 mt-1">📍 {em.location}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Dispatch Log */}
          <Card className="glass-sm flex flex-col" style={{ maxHeight: 240 }}>
            <CardHeader className="pb-2 flex-shrink-0">
              <CardTitle className="text-sm font-mono text-emerald-400">▶ Algorithm Log</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto">
              {dispatchLog.length === 0 ? (
                <div className="text-xs text-slate-600 font-mono">Waiting for dispatch events...</div>
              ) : (
                dispatchLog.map((log, i) => (
                  <div key={i} className="text-[10px] font-mono text-emerald-400/70 border-b border-slate-800 py-1 leading-relaxed">{log}</div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* -------------------------------------------------------------
            Emergency List – shows the 100+ generated records
        ------------------------------------------------------------- */}
      {isEmergenciesLoading && (
        <div className="text-sm text-slate-400 animate-pulse mt-6">
          Loading emergencies…
        </div>
      )}

      {!isEmergenciesLoading && emergencyList.length > 0 && (
        <div className="mt-6">
          <Card className="glass-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">
                📋 Generated Emergencies (showing {emergencyList.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full table-auto text-sm text-slate-200">
                <thead className="bg-slate-800/60">
                  <tr>
                    <th className="px-2 py-1 text-left">#</th>
                    <th className="px-2 py-1 text-left">Patient</th>
                    <th className="px-2 py-1 text-left">Severity</th>
                    <th className="px-2 py-1 text-left">Type</th>
                    <th className="px-2 py-1 text-left">Address</th>
                  </tr>
                </thead>
                <tbody>
                  {emergencyList.map((e) => (
                    <tr key={e.id} className="border-b border-slate-800/30">
                      <td className="px-2 py-1">{e.id}</td>
                      <td className="px-2 py-1">{e.patient_name}</td>
                      <td className="px-2 py-1">
                        <span className={severityClass[e.severity]}>
                          {e.severity}
                        </span>
                      </td>
                      <td className="px-2 py-1">{e.emergency_type}</td>
                      <td className="px-2 py-1">{e.address}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}
    </motion.div>
  );
}
