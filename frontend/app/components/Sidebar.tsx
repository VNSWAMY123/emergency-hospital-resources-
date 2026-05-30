'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Truck, 
  Activity, 
  Cpu, 
  LineChart,
  HeartPulse,
  BedDouble,
  Share2
} from 'lucide-react';
import { cn } from './ui/Card';

const navItems = [
  { name: 'Overview Map', href: '/', icon: LayoutDashboard },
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
    <div className="w-64 h-full glass border-r border-slate-700 flex flex-col">
      <div className="p-6 border-b border-slate-700/50">
        <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">
          Hospital Resource Opt
        </h1>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors group",
                isActive 
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30" 
                  : "text-slate-300 hover:bg-slate-800/50 hover:text-slate-100"
              )}
            >
              <item.icon 
                className={cn(
                  "mr-3 flex-shrink-0 h-5 w-5 transition-colors",
                  isActive ? "text-blue-400" : "text-slate-400 group-hover:text-slate-300"
                )} 
              />
              {item.name}
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-slate-700/50 text-xs text-slate-500 text-center">
        v1.0.0 (Production)
      </div>
    </div>
  );
}
