import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Cpu, Share2, Route, Users, LayoutList } from 'lucide-react';

const algorithms = [
  {
    name: "Dijkstra's Algorithm",
    purpose: "Finds the shortest path between ambulance and patient.",
    complexity: "O((V+E)logV)",
    icon: Route,
    color: "text-blue-400",
    bg: "bg-blue-400/10"
  },
  {
    name: "Bipartite Matching",
    purpose: "Optimally assigns patients to hospitals and doctors based on availability.",
    complexity: "O(VE)",
    icon: Users,
    color: "text-purple-400",
    bg: "bg-purple-400/10"
  },
  {
    name: "Maximum Flow",
    purpose: "Distributes patients across the hospital network during mass casualty events.",
    complexity: "O(VE²)",
    icon: Share2,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10"
  },

  {
    name: "Priority Queue",
    purpose: "Ensures critical emergencies are processed before less severe ones.",
    complexity: "O(log n)",
    icon: LayoutList,
    color: "text-orange-400",
    bg: "bg-orange-400/10"
  }
];

export default function AlgorithmsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
          <BrainCircuit className="text-indigo-400" />
          Algorithms Core
        </h1>
        <p className="text-slate-400 mt-1">Mathematical models powering the resource optimization engine.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {algorithms.map((algo, i) => (
          <Card key={i} className="glass group">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-lg ${algo.bg}`}>
                  <algo.icon className={`h-5 w-5 ${algo.color}`} />
                </div>
                <Badge variant="outline" className="font-mono text-[10px] text-slate-400">
                  {algo.complexity}
                </Badge>
              </div>
              <CardTitle className="text-xl mt-4 text-slate-200 group-hover:text-white transition-colors">
                {algo.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-400 leading-relaxed">
                {algo.purpose}
              </p>
              
              <div className="mt-6 h-24 rounded-lg bg-slate-900/50 border border-slate-700/50 flex items-center justify-center">
                <span className="text-xs text-slate-500">[Algorithm Visualization Component]</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
