'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { LineChart as LineChartIcon, Activity } from 'lucide-react';

const responseTimeData = [
  { time: '08:00', avg: 12, max: 18 },
  { time: '10:00', avg: 14, max: 22 },
  { time: '12:00', avg: 10, max: 15 },
  { time: '14:00', avg: 8, max: 12 },
  { time: '16:00', avg: 15, max: 25 },
  { time: '18:00', avg: 18, max: 28 },
  { time: '20:00', avg: 11, max: 16 },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
          <LineChartIcon className="text-emerald-400" />
          Analytics & Predictions
        </h1>
        <p className="text-slate-400 mt-1">System performance metrics and AI-driven hotspot forecasting.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass">
          <CardHeader>
            <CardTitle>Average Response Time (mins)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={responseTimeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Line type="monotone" dataKey="avg" stroke="#60a5fa" strokeWidth={3} />
                <Line type="monotone" dataKey="max" stroke="#f43f5e" strokeWidth={2} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle>Resource Utilization (Beds)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={responseTimeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
                />
                <Area type="monotone" dataKey="avg" stroke="#34d399" fill="#34d399" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      
      {/* Mock AI Hotspot Prediction */}
      <Card className="glass border-purple-500/30">
        <CardHeader>
          <CardTitle className="text-purple-400 flex items-center gap-2">
            <Activity className="h-5 w-5" />
            AI Predictive Hotspots (Next 4 Hours)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full rounded-lg bg-slate-800/80 border border-slate-700 relative overflow-hidden flex items-center justify-center">
            {/* Very simple mock representation of a heatmap */}
            <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-red-500/20 rounded-full blur-xl animate-pulse"></div>
            <div className="absolute top-1/2 right-1/3 w-48 h-48 bg-orange-500/20 rounded-full blur-2xl"></div>
            <div className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-yellow-500/20 rounded-full blur-xl animate-pulse"></div>
            <div className="text-slate-500 font-mono text-sm z-10 flex flex-col items-center">
              <span>[Predictive Model Rendering]</span>
              <span className="mt-2 text-xs">High probability of trauma incidents in Downtown district.</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
