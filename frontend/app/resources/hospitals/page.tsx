import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Bed, Users, Activity } from 'lucide-react';

const hospitals = [
  { id: 1, name: 'City General Hospital', totalBeds: 250, icuBeds: 40, usedGeneral: 210, usedIcu: 38, doctors: 45, ventilators: 30, usedVentilators: 25 },
  { id: 2, name: 'Mercy Medical Center', totalBeds: 180, icuBeds: 25, usedGeneral: 120, usedIcu: 15, doctors: 32, ventilators: 20, usedVentilators: 10 },
  { id: 3, name: 'Westside Trauma Center', totalBeds: 320, icuBeds: 60, usedGeneral: 280, usedIcu: 58, doctors: 65, ventilators: 50, usedVentilators: 48 },
];

export default function HospitalResourcesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
          <Bed className="text-blue-400" />
          Hospital Resources
        </h1>
        <p className="text-slate-400 mt-1">Live capacity tracking and resource availability.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {hospitals.map(h => {
          const generalPercent = Math.round((h.usedGeneral / (h.totalBeds - h.icuBeds)) * 100);
          const icuPercent = Math.round((h.usedIcu / h.icuBeds) * 100);
          const ventPercent = Math.round((h.usedVentilators / h.ventilators) * 100);
          
          return (
            <Card key={h.id} className="glass">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl flex justify-between items-center">
                  {h.name}
                  <span className={`text-xs px-2 py-1 rounded-full ${icuPercent > 90 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                    {icuPercent > 90 ? 'Critical Capacity' : 'Normal Operations'}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 mt-4">
                
                {/* General Beds */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-300 flex items-center gap-2"><Bed className="h-4 w-4 text-slate-400"/> General Beds</span>
                    <span className="text-slate-400">{h.usedGeneral} / {h.totalBeds - h.icuBeds}</span>
                  </div>
                  <ProgressBar 
                    value={generalPercent} 
                    indicatorColor={generalPercent > 85 ? 'bg-orange-500' : 'bg-blue-500'} 
                  />
                </div>

                {/* ICU Beds */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-300 flex items-center gap-2"><Activity className="h-4 w-4 text-red-400"/> ICU Beds</span>
                    <span className="text-slate-400">{h.usedIcu} / {h.icuBeds}</span>
                  </div>
                  <ProgressBar 
                    value={icuPercent} 
                    indicatorColor={icuPercent > 90 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-indigo-500'} 
                  />
                </div>

                {/* Ventilators */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-300 flex items-center gap-2"><Users className="h-4 w-4 text-emerald-400"/> Ventilators</span>
                    <span className="text-slate-400">{h.usedVentilators} / {h.ventilators}</span>
                  </div>
                  <ProgressBar 
                    value={ventPercent} 
                    indicatorColor={ventPercent > 80 ? 'bg-yellow-500' : 'bg-emerald-500'} 
                  />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  );
}
