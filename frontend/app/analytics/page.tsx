'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, BarChart, Bar, Cell, PieChart, Pie,
} from 'recharts';
import { LineChart as LineChartIcon, TrendingUp, MapPin, AlertTriangle } from 'lucide-react';
import { ANALYTICS_DATA } from '../lib/indiaData';

const TOOLTIP_STYLE = { contentStyle: { backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: 8 }, itemStyle: { color: '#e2e8f0' }, labelStyle: { color: '#94a3b8' } };
const GRID_STYLE = { stroke: '#1e293b', strokeDasharray: '3 3' };
const AXIS_STYLE = { stroke: '#64748b', tick: { fill: '#64748b', fontSize: 11 } };

const pieData = [
  { name: 'Trauma / Road Accident', value: 38, fill: '#ef4444' },
  { name: 'Cardiac', value: 22, fill: '#f97316' },
  { name: 'Respiratory', value: 18, fill: '#60a5fa' },
  { name: 'Infectious Disease', value: 12, fill: '#a78bfa' },
  { name: 'Other', value: 10, fill: '#94a3b8' },
];

const RISK_COLOR = (risk: number) =>
  risk > 80 ? '#ef4444' : risk > 60 ? '#f97316' : risk > 40 ? '#eab308' : '#22c55e';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
          <LineChartIcon className="text-emerald-400" />
          Analytics & AI Predictions
        </h1>
        <p className="text-slate-400 mt-1 text-sm">
          System performance metrics, incident trends & AI-driven hotspot forecasting — Bengaluru
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Response Time', value: '14.2 min', trend: '↓ 8%', good: true },
          { label: 'Incidents This Week', value: '315', trend: '↑ 12%', good: false },
          { label: 'Ambulance Utilization', value: '68%', trend: '↑ 5%', good: false },
          { label: 'Survival Rate (Critical)', value: '94.1%', trend: '↑ 2%', good: true },
        ].map(k => (
          <div key={k.label} className="glass-sm rounded-xl p-4">
            <div className="text-2xl font-bold text-slate-100">{k.value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{k.label}</div>
            <div className={`text-xs mt-1 font-semibold ${k.good ? 'text-emerald-400' : 'text-red-400'}`}>{k.trend} vs last week</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emergencies per day */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-blue-400" /> Emergency Incidents Per Day
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ANALYTICS_DATA.emergenciesPerDay}>
                <defs>
                  <linearGradient id="trauma" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cardiac" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid {...GRID_STYLE} />
                <XAxis dataKey="date" {...AXIS_STYLE} />
                <YAxis {...AXIS_STYLE} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="trauma" stroke="#ef4444" fill="url(#trauma)" strokeWidth={2} name="Trauma" />
                <Area type="monotone" dataKey="cardiac" stroke="#f97316" fill="url(#cardiac)" strokeWidth={2} name="Cardiac" />
                <Line type="monotone" dataKey="count" stroke="#60a5fa" strokeWidth={2.5} dot={false} name="Total" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Response Time */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">Average Response Time (minutes) — Today</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ANALYTICS_DATA.responseTime}>
                <CartesianGrid {...GRID_STYLE} />
                <XAxis dataKey="time" {...AXIS_STYLE} />
                <YAxis {...AXIS_STYLE} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="avg" stroke="#34d399" strokeWidth={3} name="Avg (min)" dot={{ fill: '#34d399', r: 3 }} />
                <Line type="monotone" dataKey="max" stroke="#f43f5e" strokeWidth={2} strokeDasharray="5 5" name="Max (min)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Emergency Type Breakdown */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">Emergency Type Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px] flex items-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="value" paddingAngle={3}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip {...TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-2.5 pl-2">
              {pieData.map(d => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.fill }} />
                  <div className="text-xs text-slate-400 flex-1 min-w-0 truncate">{d.name}</div>
                  <div className="text-xs font-semibold text-slate-200">{d.value}%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Hospital Occupancy Bar */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">Hospital Occupancy Comparison</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Manipal', occ: 72 },
                { name: 'NIMHANS', occ: 84 },
                { name: 'Victoria', occ: 55 },
                { name: 'Fortis', occ: 65 },
                { name: 'Narayana', occ: 48 },
              ]}>
                <CartesianGrid {...GRID_STYLE} />
                <XAxis dataKey="name" {...AXIS_STYLE} />
                <YAxis {...AXIS_STYLE} domain={[0, 100]} />
                <Tooltip {...TOOLTIP_STYLE} formatter={(v: number) => [`${v}%`, 'Occupancy']} />
                <Bar dataKey="occ" radius={[6, 6, 0, 0]}>
                  {[72, 84, 55, 65, 48].map((occ, i) => (
                    <Cell key={i} fill={occ > 80 ? '#ef4444' : occ > 60 ? '#f97316' : '#22c55e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* AI Hotspot Prediction */}
      <Card className="glass border border-purple-500/30">
        <CardHeader>
          <CardTitle className="text-purple-400 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            AI Predictive Hotspots — Next 6 Hours (Bengaluru)
          </CardTitle>
          <p className="text-xs text-slate-500 mt-1">Dynamic Programming model trained on 30-day Bengaluru incident data</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {ANALYTICS_DATA.hotspots.map(h => (
            <div key={h.area} className="flex items-center gap-4">
              <div className="flex items-center gap-2 w-48 flex-shrink-0">
                <MapPin className="h-3 w-3 text-slate-500" />
                <span className="text-sm text-slate-300 truncate">{h.area}</span>
              </div>
              <div className="flex-1 h-3 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${h.risk}%`, background: RISK_COLOR(h.risk) }}
                />
              </div>
              <div className="text-sm font-semibold w-12 text-right" style={{ color: RISK_COLOR(h.risk) }}>{h.risk}%</div>
              <div className="text-xs text-slate-500 w-20 text-right">{h.incidents} incidents</div>
            </div>
          ))}
          <div className="text-xs text-slate-600 mt-2">
            🧠 Model: Dynamic Programming + Weighted Moving Average | Accuracy: 87.3% on validation set
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
