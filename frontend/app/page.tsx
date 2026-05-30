import React from 'react';
import { OverviewCards } from './components/OverviewCards';
import { LiveMap } from './components/LiveMap';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/Card';
import { Badge } from './components/ui/Badge';

export default function Home() {
  return (
    <div className="space-y-6">
      <OverviewCards />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="glass h-full">
            <CardHeader>
              <CardTitle>Live Emergency Map</CardTitle>
            </CardHeader>
            <CardContent>
              <LiveMap />
            </CardContent>
          </Card>
        </div>
        
        <div className="space-y-6">
          <Card className="glass-sm h-[320px] overflow-hidden flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Recent Alerts</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-start space-x-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700/30">
                  <div className={`mt-0.5 w-2 h-2 rounded-full ${i === 1 ? 'bg-red-500' : 'bg-yellow-500'}`} />
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      {i === 1 ? 'Critical Trauma - Downtown' : 'Cardiac Arrest - Westside'}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-slate-400">2 mins ago</span>
                      <Badge variant="outline" className="text-[10px] px-1 py-0 h-4">Ambulance Dispatched</Badge>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          
          <Card className="glass-sm h-[256px]">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">System Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">API Latency</span>
                <span className="text-sm text-green-400">24ms</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Routing Engine</span>
                <span className="text-sm text-green-400">Optimal</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Database Load</span>
                <span className="text-sm text-yellow-400">Moderate</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

