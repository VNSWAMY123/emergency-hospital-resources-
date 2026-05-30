'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Activity, Clock, MapPin, Search, Plus } from 'lucide-react';
import { EMERGENCY_ALERTS, DISEASES_AND_EMERGENCIES, EMERGENCY_NODES } from '../lib/indiaData';
import Link from 'next/link';

const STATUS_STYLE: Record<string, string> = {
  'Waiting': 'text-yellow-400 bg-yellow-400',
  'Ambulance Assigned': 'text-blue-400 bg-blue-400',
  'En Route': 'text-indigo-400 bg-indigo-400',
  'At Hospital': 'text-purple-400 bg-purple-400',
  'Completed': 'text-emerald-400 bg-emerald-400',
};

const SEV_STYLE: Record<string, string> = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/50',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
  low: 'bg-green-500/20 text-green-400 border-green-500/50',
};

export default function EmergenciesPage() {
  const [search, setSearch] = useState('');
  const [filterSev, setFilterSev] = useState('All');

  const allEmergencies = [
    ...EMERGENCY_ALERTS,
    { id: 'EM-2047', location: 'Koramangala 5th Block', type: 'Snake Bite (Vasculotoxic)', severity: 'critical', ambulance: 'KA-01-BEMS', hospital: 'Victoria Hospital', status: 'Ambulance Assigned', time: '7m ago' },
    { id: 'EM-2048', location: 'Whitefield ITPL Gate', type: 'Fracture (Closed, Long Bone)', severity: 'medium', ambulance: 'KA-07-PRIV', hospital: 'Manipal Hospital', status: 'En Route', time: '12m ago' },
    { id: 'EM-2049', location: 'Yelahanka New Town', type: 'Fever > 103°F', severity: 'low', ambulance: 'KA-05-BEMS', hospital: 'Completed', status: 'Completed', time: '55m ago' },
  ];

  const filtered = allEmergencies.filter(e => {
    const matchSearch = e.id.toLowerCase().includes(search.toLowerCase()) ||
      e.location.toLowerCase().includes(search.toLowerCase()) ||
      e.type.toLowerCase().includes(search.toLowerCase());
    const matchSev = filterSev === 'All' || e.severity === filterSev;
    return matchSearch && matchSev;
  });

  const counts = {
    critical: allEmergencies.filter(e => e.severity === 'critical').length,
    active: allEmergencies.filter(e => e.status !== 'Completed').length,
    waiting: allEmergencies.filter(e => e.status === 'Waiting').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
            <Activity className="text-blue-400" /> Emergency Queue
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Priority-based emergency management — Bengaluru 108 BEMS Network</p>
        </div>
        <Link
          href="/india-dashboard"
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600/20 border border-blue-500/40 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-600/30 transition-colors"
        >
          <Plus className="h-4 w-4" /> New Emergency
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-sm rounded-xl p-4 text-center border border-red-500/20">
          <div className="text-2xl font-bold text-red-400">{counts.critical}</div>
          <div className="text-xs text-slate-400 mt-1">Critical Cases</div>
        </div>
        <div className="glass-sm rounded-xl p-4 text-center border border-blue-500/20">
          <div className="text-2xl font-bold text-blue-400">{counts.active}</div>
          <div className="text-xs text-slate-400 mt-1">Active Emergencies</div>
        </div>
        <div className="glass-sm rounded-xl p-4 text-center border border-yellow-500/20">
          <div className="text-2xl font-bold text-yellow-400">{counts.waiting}</div>
          <div className="text-xs text-slate-400 mt-1">Waiting Assignment</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by ID, location, type..."
            className="pl-9 pr-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-slate-200 w-64"
          />
        </div>
        <div className="flex gap-2">
          {['All', 'critical', 'high', 'medium', 'low'].map(sev => (
            <button
              key={sev}
              onClick={() => setFilterSev(sev)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                filterSev === sev
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      <Card className="glass">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-400 uppercase bg-slate-800/50 border-b border-slate-700/50">
                <tr>
                  <th className="px-5 py-4 font-medium">ID / Type</th>
                  <th className="px-5 py-4 font-medium">Location</th>
                  <th className="px-5 py-4 font-medium">Severity</th>
                  <th className="px-5 py-4 font-medium">Ambulance</th>
                  <th className="px-5 py-4 font-medium">Hospital</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {filtered.map(em => {
                  const statusStyle = STATUS_STYLE[em.status] ?? 'text-slate-400 bg-slate-400';
                  const [textColor, dotColor] = statusStyle.split(' ');
                  return (
                    <tr key={em.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-mono text-xs font-bold text-slate-200">{em.id}</div>
                        <div className="text-xs text-slate-500 mt-0.5 max-w-44 truncate">{em.type}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center text-slate-300 text-xs">
                          <MapPin className="h-3 w-3 mr-1 text-slate-500 flex-shrink-0" />
                          <span className="truncate max-w-36">{em.location}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-[10px] px-2 py-1 rounded border font-semibold uppercase ${SEV_STYLE[em.severity] ?? ''}`}>
                          {em.severity}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs font-mono text-blue-400">{em.ambulance}</td>
                      <td className="px-5 py-4 text-xs text-emerald-400 truncate max-w-36">{em.hospital}</td>
                      <td className="px-5 py-4">
                        <span className={`flex items-center gap-1.5 text-xs font-medium ${textColor}`}>
                          <div className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                          {em.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center text-slate-400 text-xs gap-1">
                          <Clock className="h-3 w-3" />
                          {em.time}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
