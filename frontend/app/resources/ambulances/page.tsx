'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Truck, Fuel, MapPin, Wrench, RefreshCw } from 'lucide-react';
import { INDIA_AMBULANCES } from '../../lib/indiaData';

const fuelColor = (f: number) => f > 60 ? 'bg-green-500' : f > 30 ? 'bg-yellow-500' : 'bg-red-500';

export default function AmbulancesPage() {
  const [ambulances, setAmbulances] = useState(INDIA_AMBULANCES);

  const refuel = (id: string) => {
    setAmbulances(prev => prev.map(a => a.id === id ? { ...a, fuel: 100 } : a));
  };

  const statusCounts = {
    available: ambulances.filter(a => a.status === 'available').length,
    dispatched: ambulances.filter(a => a.status === 'dispatched').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
            <Truck className="text-blue-400" /> Ambulance Fleet
          </h1>
          <p className="text-slate-400 mt-1 text-sm">108 BEMS & Private Ambulance Network — Bengaluru</p>
        </div>
        <div className="flex gap-3">
          <div className="glass-sm px-4 py-2 rounded-xl text-center">
            <div className="text-2xl font-bold text-green-400">{statusCounts.available}</div>
            <div className="text-xs text-slate-400">Available</div>
          </div>
          <div className="glass-sm px-4 py-2 rounded-xl text-center">
            <div className="text-2xl font-bold text-red-400">{statusCounts.dispatched}</div>
            <div className="text-xs text-slate-400">Dispatched</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {ambulances.map(amb => (
          <Card key={amb.id} className={`glass transition-all ${amb.status === 'dispatched' ? 'border-red-500/30' : 'border-green-500/20'}`}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{amb.id.includes('AIR') ? '🚁' : '🚑'}</span>
                  <div>
                    <CardTitle className="text-sm">{amb.id}</CardTitle>
                    <p className="text-xs text-slate-500">{amb.name}</p>
                  </div>
                </div>
                <Badge className={`text-xs uppercase border ${amb.status === 'available' ? 'bg-green-500/20 text-green-400 border-green-500/40' : 'bg-red-500/20 text-red-400 border-red-500/40'}`}>
                  {amb.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <MapPin className="h-3 w-3" />
                <span>Zone: {amb.zone}</span>
                <span className="text-slate-600">·</span>
                <span>{amb.pos[0].toFixed(3)}°N, {amb.pos[1].toFixed(3)}°E</span>
              </div>

              {/* Fuel */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <div className="flex items-center gap-1"><Fuel className="h-3 w-3" /> Fuel</div>
                  <span className={amb.fuel < 30 ? 'text-red-400 font-semibold' : 'text-slate-300'}>{amb.fuel}%</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${fuelColor(amb.fuel)}`} style={{ width: `${amb.fuel}%` }} />
                </div>
              </div>

              {/* Equipment */}
              <div>
                <div className="flex items-center gap-1 text-xs text-slate-500 mb-1.5"><Wrench className="h-3 w-3" /> Equipment</div>
                <div className="flex flex-wrap gap-1">
                  {amb.equipment.map(eq => (
                    <span key={eq} className="text-[10px] px-2 py-0.5 bg-slate-800 border border-slate-700 rounded-full text-slate-300">{eq}</span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              {amb.fuel < 50 && (
                <button
                  onClick={() => refuel(amb.id)}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20 transition-colors"
                >
                  <RefreshCw className="h-3 w-3" /> Refuel
                </button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
