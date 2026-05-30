'use client';

import React from 'react';
import { Card, CardContent } from './ui/Card';
import { Activity, Users, Truck, BedDouble, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../lib/useAppStore';
import { INDIA_HOSPITALS, INDIA_AMBULANCES, INDIA_DOCTORS } from '../lib/indiaData';

export function OverviewCards() {
  const { disasterMode } = useAppStore();

  const totalICU = INDIA_HOSPITALS.reduce((s, h) => s + h.icuBeds, 0);
  const availICU = INDIA_HOSPITALS.reduce((s, h) => s + h.icuAvail, 0);
  const availDoctors = INDIA_DOCTORS.filter(d => d.available).length;
  const availAmb = INDIA_AMBULANCES.filter(a => a.status === 'available').length;

  const stats = [
    {
      title: 'Hospitals (Bengaluru)',
      value: `${INDIA_HOSPITALS.length}`,
      sub: 'Govt + Private',
      icon: ShieldCheck,
      color: 'text-blue-400',
      bg: 'bg-gradient-to-br from-blue-500/20 to-indigo-500/5 border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.1)]',
    },
    {
      title: 'Active Ambulances',
      value: `${availAmb} / ${INDIA_AMBULANCES.length}`,
      sub: '108 BEMS + Private',
      icon: Truck,
      color: 'text-green-400',
      bg: 'bg-gradient-to-br from-green-500/20 to-emerald-500/5 border border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]',
    },
    {
      title: 'ICU Beds Available',
      value: disasterMode ? `${Math.max(0, availICU - 80)}` : `${availICU}`,
      sub: `of ${totalICU} total`,
      icon: BedDouble,
      color: disasterMode ? 'text-red-400' : 'text-indigo-400',
      bg: disasterMode ? 'bg-gradient-to-br from-red-500/20 to-orange-500/5 border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'bg-gradient-to-br from-indigo-500/20 to-purple-500/5 border border-indigo-500/20 shadow-[0_0_10px_rgba(99,102,241,0.1)]',
      pulse: disasterMode,
    },
    {
      title: 'Doctors Available',
      value: `${availDoctors}`,
      sub: `of ${INDIA_DOCTORS.length} on duty`,
      icon: Users,
      color: 'text-purple-400',
      bg: 'bg-gradient-to-br from-purple-500/20 to-pink-500/5 border border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.1)]',
    },
    {
      title: 'Active Emergencies',
      value: disasterMode ? '124' : '9',
      sub: disasterMode ? 'DISASTER MODE' : 'Priority Queue Active',
      icon: AlertTriangle,
      color: disasterMode ? 'text-red-500' : 'text-yellow-400',
      bg: disasterMode ? 'bg-gradient-to-br from-red-600/20 to-rose-500/5 border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'bg-gradient-to-br from-yellow-500/20 to-orange-500/5 border border-yellow-500/20 shadow-[0_0_10px_rgba(234,179,8,0.1)]',
      pulse: disasterMode,
    },
    {
      title: 'Treated Today',
      value: '86',
      sub: 'Across all hospitals',
      icon: Activity,
      color: 'text-emerald-400',
      bg: 'bg-gradient-to-br from-emerald-500/20 to-teal-500/5 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
      {stats.map((stat, index) => (
        <Card key={index} className="glass-sm group hover:scale-[1.02] hover:shadow-lg transition-all duration-300">
          <CardContent className="p-4">
            <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.pulse ? 'animate-pulse' : ''} w-fit mb-3`}>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <p className="text-xs font-medium text-slate-400 leading-tight">{stat.title}</p>
            <h3 className={`text-xl font-bold text-slate-100 mt-1 ${stat.pulse ? 'animate-pulse text-red-500' : ''}`}>
              {stat.value}
            </h3>
            <p className="text-[10px] text-slate-600 mt-0.5">{stat.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
