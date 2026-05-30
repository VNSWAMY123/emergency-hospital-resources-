import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Activity, Clock, MapPin, Search } from 'lucide-react';

const mockEmergencies = [
  { id: 'EM-1029', location: 'Downtown, 5th Ave', type: 'Trauma', severity: 'critical', ambulance: 'AMB-04', hospital: 'City General', status: 'En Route', time: '2m ago' },
  { id: 'EM-1030', location: 'Westside Residential', type: 'Cardiac', severity: 'critical', ambulance: 'AMB-02', hospital: 'Mercy Hospital', status: 'At Hospital', time: '15m ago' },
  { id: 'EM-1031', location: 'North Hwy 40', type: 'Accident', severity: 'high', ambulance: 'AMB-07', hospital: 'Pending...', status: 'Waiting', time: '1m ago' },
  { id: 'EM-1032', location: 'East Metro Station', type: 'Respiratory', severity: 'medium', ambulance: 'Pending...', hospital: 'Pending...', status: 'Waiting', time: 'Just now' },
];

export default function EmergenciesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
            <Activity className="text-blue-400" />
            Emergency Queue
          </h1>
          <p className="text-slate-400 mt-1">Real-time priority-based emergency management.</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search emergencies..." 
              className="pl-9 pr-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-slate-200 w-64"
            />
          </div>
        </div>
      </div>

      <Card className="glass">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-400 uppercase bg-slate-800/50 border-b border-slate-700/50">
                <tr>
                  <th className="px-6 py-4 font-medium">Patient / ID</th>
                  <th className="px-6 py-4 font-medium">Location</th>
                  <th className="px-6 py-4 font-medium">Severity</th>
                  <th className="px-6 py-4 font-medium">Allocation</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {mockEmergencies.map((em) => (
                  <tr key={em.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-200">{em.id}</div>
                      <div className="text-xs text-slate-400">{em.type}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-slate-300">
                        <MapPin className="h-3 w-3 mr-1 text-slate-500" />
                        {em.location}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={em.severity as any} className="uppercase text-[10px]">
                        {em.severity}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500">Amb:</span>
                          <span className={em.ambulance.includes('Pending') ? "text-yellow-400/80" : "text-slate-200"}>{em.ambulance}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500">Hosp:</span>
                          <span className={em.hospital.includes('Pending') ? "text-yellow-400/80" : "text-slate-200"}>{em.hospital}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center gap-1.5 text-xs font-medium ${
                        em.status === 'Waiting' ? 'text-yellow-400' :
                        em.status === 'En Route' ? 'text-blue-400' :
                        'text-emerald-400'
                      }`}>
                        <div className={`h-1.5 w-1.5 rounded-full ${
                          em.status === 'Waiting' ? 'bg-yellow-400' :
                          em.status === 'En Route' ? 'bg-blue-400' :
                          'bg-emerald-400'
                        }`} />
                        {em.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-slate-400 text-xs">
                        <Clock className="h-3 w-3 mr-1" />
                        {em.time}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
