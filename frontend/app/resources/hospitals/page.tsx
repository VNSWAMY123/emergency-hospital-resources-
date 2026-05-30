'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { BedDouble, Activity } from 'lucide-react';
import { INDIA_HOSPITALS } from '../../lib/indiaData';

const ProgressBar = ({ value, max, color }: { value: number; max: number; color: string }) => (
  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
    <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${(value / max) * 100}%` }} />
  </div>
);

const tierBadge: Record<string, string> = {
  'Tier-1 Private': 'bg-blue-500/20 text-blue-400 border-blue-500/40',
  'Government Premium': 'bg-purple-500/20 text-purple-400 border-purple-500/40',
  'Government Tertiary': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
};

export default function HospitalsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
          <BedDouble className="text-indigo-400" /> Hospital Resource Dashboard
        </h1>
        <p className="text-slate-400 mt-1 text-sm">Live bed, doctor, and ventilator availability — Bengaluru Hospital Network</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total ICU Beds', value: INDIA_HOSPITALS.reduce((s, h) => s + h.icuBeds, 0), avail: INDIA_HOSPITALS.reduce((s, h) => s + h.icuAvail, 0), color: 'text-red-400', bg: 'bg-red-500' },
          { label: 'General Beds', value: INDIA_HOSPITALS.reduce((s, h) => s + h.generalBeds, 0), avail: INDIA_HOSPITALS.reduce((s, h) => s + h.generalAvail, 0), color: 'text-blue-400', bg: 'bg-blue-500' },
          { label: 'Doctors', value: INDIA_HOSPITALS.reduce((s, h) => s + h.doctors, 0), avail: INDIA_HOSPITALS.reduce((s, h) => s + h.doctorsAvail, 0), color: 'text-purple-400', bg: 'bg-purple-500' },
          { label: 'Ventilators', value: INDIA_HOSPITALS.reduce((s, h) => s + h.ventilators, 0), avail: INDIA_HOSPITALS.reduce((s, h) => s + h.ventilatorsAvail, 0), color: 'text-yellow-400', bg: 'bg-yellow-500' },
        ].map(s => (
          <div key={s.label} className="glass-sm rounded-xl p-4">
            <div className={`text-2xl font-bold ${s.color}`}>{s.avail}<span className="text-base text-slate-500">/{s.value}</span></div>
            <div className="text-xs text-slate-400 mt-1">{s.label} Available</div>
            <div className="mt-2 h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${s.bg}`} style={{ width: `${(s.avail / s.value) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-5">
        {INDIA_HOSPITALS.map(h => (
          <Card key={h.id} className="glass">
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🏥</span>
                  <div>
                    <CardTitle className="text-xl text-slate-100">{h.name}</CardTitle>
                    <Badge className={`text-xs border mt-1 ${tierBadge[h.tier] ?? 'bg-slate-700 text-slate-300 border-slate-600'}`}>{h.tier}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${h.occupancy > 80 ? 'text-red-400' : h.occupancy > 60 ? 'text-yellow-400' : 'text-emerald-400'}`}>{h.occupancy}%</div>
                    <div className="text-xs text-slate-500">Occupancy</div>
                  </div>
                  <Activity className={`h-8 w-8 ${h.occupancy > 80 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'ICU Beds', avail: h.icuAvail, total: h.icuBeds, color: 'text-red-400', bg: 'bg-red-500' },
                  { label: 'General Beds', avail: h.generalAvail, total: h.generalBeds, color: 'text-blue-400', bg: 'bg-blue-500' },
                  { label: 'Doctors', avail: h.doctorsAvail, total: h.doctors, color: 'text-purple-400', bg: 'bg-purple-500' },
                  { label: 'Ventilators', avail: h.ventilatorsAvail, total: h.ventilators, color: 'text-yellow-400', bg: 'bg-yellow-500' },
                ].map(item => (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                      <span>{item.label}</span>
                      <span className={`${item.color} font-semibold`}>{item.avail}/{item.total}</span>
                    </div>
                    <ProgressBar value={item.avail} max={item.total} color={item.bg} />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {h.specialties.map(s => (
                  <span key={s} className="text-xs px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 rounded-full">{s}</span>
                ))}
              </div>
              {h.occupancy > 80 && (
                <div className="text-xs text-red-400 animate-pulse">⚠ Critical occupancy — consider redirecting patients to Narayana Health City</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
