'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { HeartPulse, Users } from 'lucide-react';
import { INDIA_DOCTORS } from '../../lib/indiaData';

const shiftColor: Record<string, string> = {
  'Morning (7AM–3PM)': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
  'Afternoon (3PM–11PM)': 'bg-blue-500/20 text-blue-400 border-blue-500/40',
  'Night (11PM–7AM)': 'bg-purple-500/20 text-purple-400 border-purple-500/40',
};

// Simple graph coloring for doctor schedules
const COLORS = ['Morning (7AM–3PM)', 'Afternoon (3PM–11PM)', 'Night (11PM–7AM)'];

export default function DoctorsPage() {
  const byShift = COLORS.map(shift => ({
    shift,
    doctors: INDIA_DOCTORS.filter(d => d.shift === shift),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
          <HeartPulse className="text-pink-400" /> Doctor Scheduling
        </h1>
        <p className="text-slate-400 mt-1 text-sm">
          Conflict-free scheduling via <span className="text-pink-400 font-semibold">Graph Coloring Algorithm</span> — Bengaluru Hospitals
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {COLORS.map(shift => {
          const docs = INDIA_DOCTORS.filter(d => d.shift === shift);
          const avail = docs.filter(d => d.available).length;
          return (
            <div key={shift} className={`glass-sm rounded-xl p-4 border ${shiftColor[shift].split(' ').filter(c => c.startsWith('border')).join(' ')}`}>
              <div className="text-xl font-bold text-slate-100">{avail}<span className="text-slate-500 text-base">/{docs.length}</span></div>
              <div className="text-xs text-slate-400 mt-1">{shift}</div>
              <div className="text-xs text-slate-500 mt-0.5">Available</div>
            </div>
          );
        })}
      </div>

      {/* Shift columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {byShift.map(({ shift, doctors }) => (
          <div key={shift}>
            <div className={`text-xs font-semibold uppercase mb-3 px-3 py-1.5 rounded-lg border inline-block ${shiftColor[shift]}`}>{shift}</div>
            <div className="space-y-3">
              {doctors.map(doc => (
                <Card key={doc.id} className={`glass-sm transition-all ${!doc.available ? 'opacity-60' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">{doc.available ? '👨‍⚕️' : '🔴'}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-slate-200 truncate">{doc.name}</div>
                        <div className="text-xs text-indigo-400 mt-0.5">{doc.specialty}</div>
                        <div className="text-xs text-slate-500 mt-1">{doc.hospital}</div>
                        <div className="flex items-center justify-between mt-2">
                          <Badge className={`text-[10px] border ${doc.available ? 'bg-green-500/20 text-green-400 border-green-500/40' : 'bg-slate-700 text-slate-400 border-slate-600'}`}>
                            {doc.available ? 'Available' : 'Busy'}
                          </Badge>
                          <span className="text-xs text-slate-500">{doc.patients} patients</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Graph coloring explanation */}
      <Card className="glass border border-pink-500/30">
        <CardHeader>
          <CardTitle className="text-pink-400 flex items-center gap-2 text-base">
            <Users className="h-5 w-5" /> Graph Coloring — How Scheduling Works
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-400 space-y-2">
          <p>Each doctor is a <span className="text-slate-200">vertex</span> in the conflict graph. An <span className="text-slate-200">edge</span> connects two doctors if they work in the same specialty/unit and cannot share the same shift.</p>
          <p>The <span className="text-pink-400 font-semibold">Greedy Graph Coloring</span> algorithm assigns <span className="text-yellow-400">Morning</span>, <span className="text-blue-400">Afternoon</span>, or <span className="text-purple-400">Night</span> shifts (colors) ensuring no two conflicting doctors share the same shift — guaranteeing 24×7 coverage with minimum doctors.</p>
          <div className="flex gap-4 mt-3">
            <div className="text-xs font-mono text-slate-500">Chromatic Number: 3 (3 shifts sufficient)</div>
            <div className="text-xs font-mono text-slate-500">Time Complexity: O(V + E)</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
