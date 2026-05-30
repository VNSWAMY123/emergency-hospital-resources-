'use client';

import React from 'react';
import { Card, CardContent } from './ui/Card';
import { Activity, Users, Truck, BedDouble, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../lib/useAppStore';

export function OverviewCards() {
  const { disasterMode } = useAppStore();

  const stats = [
    {
      title: "Total Hospitals",
      value: "5",
      icon: ShieldCheck,
      color: "text-blue-400",
      bg: "bg-blue-400/10"
    },
    {
      title: "Active Ambulances",
      value: "10 / 10",
      icon: Truck,
      color: "text-green-400",
      bg: "bg-green-400/10"
    },
    {
      title: "Available ICU Beds",
      value: disasterMode ? "12" : "145",
      icon: BedDouble,
      color: disasterMode ? "text-red-400" : "text-indigo-400",
      bg: disasterMode ? "bg-red-400/10" : "bg-indigo-400/10"
    },
    {
      title: "Doctors Available",
      value: "18",
      icon: Users,
      color: "text-purple-400",
      bg: "bg-purple-400/10"
    },
    {
      title: "Active Emergencies",
      value: disasterMode ? "124" : "12",
      icon: AlertTriangle,
      color: disasterMode ? "text-red-500" : "text-yellow-400",
      bg: disasterMode ? "bg-red-500/10" : "bg-yellow-400/10",
      pulse: disasterMode
    },
    {
      title: "Patients Treated Today",
      value: "86",
      icon: Activity,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
      {stats.map((stat, index) => (
        <Card key={index} className="glass-sm">
          <CardContent className="p-4 flex items-center space-x-4">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.pulse ? 'animate-pulse' : ''}`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400">{stat.title}</p>
              <h3 className={`text-2xl font-bold text-slate-100 ${stat.pulse ? 'animate-pulse text-red-500' : ''}`}>
                {stat.value}
              </h3>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
