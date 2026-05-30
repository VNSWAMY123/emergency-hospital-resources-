'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Truck, Activity, Cpu, LineChart,
  HeartPulse, BedDouble, Share2, MapPin
} from 'lucide-react';
import { cn } from './ui/Card';

const navItems = [
  { name: '🇮🇳 India Dashboard', href: '/india-dashboard', icon: MapPin },
  { name: 'Emergency Queue', href: '/emergencies', icon: Activity },
  { name: 'Ambulances', href: '/resources/ambulances', icon: Truck },
  { name: 'Hospitals & Beds', href: '/resources/hospitals', icon: BedDouble },
  { name: 'Doctor Scheduling', href: '/resources/doctors', icon: HeartPulse },
  { name: 'Resource Allocation', href: '/resources/allocation', icon: Share2 },
  { name: 'Algorithms Core', href: '/algorithms', icon: Cpu },
  { name: 'AI & Analytics', href: '/analytics', icon: LineChart },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 h-full glass border-r border-slate-700/50 shadow-[4px_0_24px_rgba(0,0,0,0.2)] flex flex-col relative overflow-hidden">
      {/* Decorative subtle glow in sidebar */}
      <div className="absolute top-0 left-0 w-full h-64 bg-blue-500/5 blur-3xl -z-10 pointer-events-none" />
      <div className="p-5 border-b border-slate-700/50 relative z-10">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">🏥</span>
          <div>
            <h1 className="text-base font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 leading-tight tracking-wide">
              Emergency Response
            </h1>
            <p className="text-[10px] text-slate-500">Bengaluru · BBMP · 108 BEMS</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-300 group',
                isActive
                  ? 'bg-gradient-to-r from-blue-600/20 to-indigo-500/10 text-blue-400 border border-blue-500/40 shadow-[0_0_15px_rgba(59,130,246,0.15)] translate-x-1'
                  : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 hover:border-slate-700/50 border border-transparent'
              )}
            >
              <item.icon
                className={cn(
                  'mr-3 flex-shrink-0 h-4 w-4 transition-colors',
                  isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-300'
                )}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700/50 space-y-2">
        <div className="flex items-center gap-2 text-xs text-green-400">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
          </span>
          108 BEMS System Online
        </div>
        <div className="text-[10px] text-slate-600 text-center">
          v2.0.0 · India Edition · DAA Project
        </div>
      </div>
    </div>
  );
}
