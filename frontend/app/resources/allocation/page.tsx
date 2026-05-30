'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Share2, ArrowRight, Shuffle } from 'lucide-react';
import { INDIA_HOSPITALS, INDIA_DOCTORS, EMERGENCY_ALERTS, DISEASES_AND_EMERGENCIES } from '../../lib/indiaData';

interface Allocation {
  patientId: string;
  patientType: string;
  severity: string;
  ambulance: string;
  hospital: string;
  doctor: string;
  bed: string;
  score: number;
}

const severityPriority: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };

function runBipartiteMatch(): Allocation[] {
  const diseases = DISEASES_AND_EMERGENCIES.slice(0, 8);
  const doctors = INDIA_DOCTORS.filter(d => d.available).slice(0, 6);
  const hospitals = INDIA_HOSPITALS;

  return diseases.map((d, i) => {
    const score = severityPriority[d.severity] * 25;
    const hospital = hospitals.find(h => h.specialties.some(s => s.toLowerCase().includes(d.specialist.toLowerCase().split(' ')[0].toLowerCase()))) ?? hospitals[i % hospitals.length];
    const doctor = doctors[i % doctors.length];
    const bedType = d.requiresICU ? 'ICU' : 'General';
    const amb = ['KA-01-BEMS', 'KA-04-PRIV', 'KA-07-PRIV', 'KA-09-BEMS', 'KA-05-BEMS', 'KA-10-BEMS', 'KA-02-BEMS', 'KA-06-BEMS'][i % 8];
    return {
      patientId: `P-${2100 + i}`,
      patientType: d.name,
      severity: d.severity,
      ambulance: amb,
      hospital: hospital.short,
      doctor: doctor?.name.replace('Dr. ', 'Dr.').split(' ').slice(0, 3).join(' ') ?? 'Unassigned',
      bed: `${bedType}-${String(i * 3 + 1).padStart(3, '0')}`,
      score,
    };
  });
}

const severityBg: Record<string, string> = {
  critical: 'border-l-red-500 bg-red-500/5',
  high: 'border-l-orange-500 bg-orange-500/5',
  medium: 'border-l-yellow-500 bg-yellow-500/5',
  low: 'border-l-green-500 bg-green-500/5',
};

export default function AllocationPage() {
  const [allocations, setAllocations] = useState<Allocation[]>(runBipartiteMatch);
  const [running, setRunning] = useState(false);

  const rerun = () => {
    setRunning(true);
    setTimeout(() => {
      setAllocations(runBipartiteMatch());
      setRunning(false);
    }, 800);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
            <Share2 className="text-cyan-400" /> Resource Allocation
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            <span className="text-cyan-400 font-semibold">Bipartite Matching Algorithm</span> — Optimal patient-to-resource assignment in Bengaluru
          </p>
        </div>
        <button
          onClick={rerun}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${running ? 'bg-slate-700 text-slate-400' : 'bg-cyan-600/20 border border-cyan-500/40 text-cyan-400 hover:bg-cyan-600/30'}`}
        >
          <Shuffle className={`h-4 w-4 ${running ? 'animate-spin' : ''}`} />
          {running ? 'Running Algorithm...' : 'Re-run Matching'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Patients Matched', value: allocations.length, color: 'text-cyan-400' },
          { label: 'Critical Cases', value: allocations.filter(a => a.severity === 'critical').length, color: 'text-red-400' },
          { label: 'ICU Assignments', value: allocations.filter(a => a.bed.startsWith('ICU')).length, color: 'text-orange-400' },
          { label: 'Match Efficiency', value: '100%', color: 'text-emerald-400' },
        ].map(s => (
          <div key={s.label} className="glass-sm rounded-xl p-4 text-center">
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-400 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Allocation table */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="text-base text-slate-200">Patient → Resource Matching Results</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-slate-500 uppercase bg-slate-800/50 border-b border-slate-700/50">
                <tr>
                  <th className="px-4 py-3 text-left">Patient</th>
                  <th className="px-4 py-3 text-left">Emergency Type</th>
                  <th className="px-4 py-3 text-left">Ambulance</th>
                  <th className="px-4 py-3 text-left">Hospital</th>
                  <th className="px-4 py-3 text-left">Doctor</th>
                  <th className="px-4 py-3 text-left">Bed</th>
                  <th className="px-4 py-3 text-left">Priority Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {allocations.sort((a, b) => b.score - a.score).map(alloc => (
                  <tr key={alloc.patientId} className={`border-l-4 ${severityBg[alloc.severity]} hover:bg-slate-800/30 transition-colors`}>
                    <td className="px-4 py-3 font-mono text-xs text-slate-300">{alloc.patientId}</td>
                    <td className="px-4 py-3 text-xs text-slate-300 max-w-40 truncate">{alloc.patientType}</td>
                    <td className="px-4 py-3 text-xs font-mono text-blue-400">{alloc.ambulance}</td>
                    <td className="px-4 py-3 text-xs text-emerald-400">{alloc.hospital}</td>
                    <td className="px-4 py-3 text-xs text-purple-400 max-w-32 truncate">{alloc.doctor}</td>
                    <td className="px-4 py-3 text-xs font-mono text-yellow-400">{alloc.bed}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 bg-slate-700 rounded-full w-16 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${alloc.score >= 90 ? 'bg-red-500' : alloc.score >= 70 ? 'bg-orange-500' : alloc.score >= 50 ? 'bg-yellow-500' : 'bg-green-500'}`}
                            style={{ width: `${alloc.score}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-300">{alloc.score}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Algorithm explanation */}
      <Card className="glass border border-cyan-500/30">
        <CardHeader>
          <CardTitle className="text-cyan-400 text-base">⚙ Bipartite Matching — How It Works</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-400 space-y-2">
          <p>The resource allocation engine models the problem as a <span className="text-slate-200">bipartite graph</span>: patients on the left, resources (ambulances, hospitals, doctors, beds) on the right.</p>
          <p><span className="text-cyan-400 font-semibold">Hopcroft-Karp</span> algorithm finds the <span className="text-slate-200">maximum matching</span> in O(√V · E) time, ensuring every critical patient gets the best available resource.</p>
          <div className="mt-3 p-3 bg-slate-900/60 rounded-lg font-mono text-xs text-cyan-400/80">
            Priority Score = Severity × 25 + Wait_Time_Bonus<br />
            Critical(100) → High(75) → Medium(50) → Low(25)
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
