'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Cpu, Share2, Route, Users, LayoutList, Network, GitBranch, Zap, BarChart3, ChevronDown, ChevronUp } from 'lucide-react';

const algorithms = [
  {
    name: "Dijkstra's Algorithm",
    purpose: "Finds the shortest path between an ambulance and a patient in the Bengaluru road network.",
    indiaContext: "Used to navigate through city traffic – e.g., finding quickest route from Koramangala AMB to Silk Board accident.",
    input: "Weighted graph G(V,E), source ambulance node, destination patient node",
    output: "Minimum-cost path and estimated arrival time",
    complexity: "O((V+E) log V)",
    icon: Route, color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-500/30",
    pseudocode: `dist[src] = 0; PQ.push(src, 0)
while PQ not empty:
  u = PQ.pop_min()
  for each neighbor v of u:
    if dist[u] + w(u,v) < dist[v]:
      dist[v] = dist[u] + w(u,v)
      PQ.push(v, dist[v])`,
    visualization: 'dijkstra',
  },
  {
    name: "A* Search Algorithm",
    purpose: "Optimizes ambulance routing using heuristic distance (Haversine GPS coords) to find faster paths.",
    indiaContext: "Leverages GPS coordinates of Bengaluru locations. More efficient than Dijkstra for city navigation.",
    input: "Graph, source, destination, heuristic h(n) = haversine distance",
    output: "Optimal path considering real-world distance heuristic",
    complexity: "O(E log V) best case",
    icon: Zap, color: "text-yellow-400", bg: "bg-yellow-400/10", border: "border-yellow-500/30",
    pseudocode: `f(n) = g(n) + h(n)
Open = {start}; g[start] = 0
while Open not empty:
  n = node in Open with min f(n)
  if n == goal: return path
  for neighbor m of n:
    if g[n] + cost < g[m]:
      g[m] = g[n] + cost
      f[m] = g[m] + h(m)`,
    visualization: 'astar',
  },
  {
    name: "Bipartite Matching (Hungarian)",
    purpose: "Optimally assigns patients to hospitals and doctors based on availability and specialization.",
    indiaContext: "Matches dengue/trauma patients to specific doctors (e.g., matching heart attack at MG Road → Cardiologist at Fortis).",
    input: "Set of patients P, set of doctors/hospitals D, compatibility matrix",
    output: "Maximum cardinality matching — optimal assignments",
    complexity: "O(V · E) — Hopcroft-Karp: O(√V · E)",
    icon: Users, color: "text-purple-400", bg: "bg-purple-400/10", border: "border-purple-500/30",
    pseudocode: `for each patient p in P:
  visited = {}
  if dfs(p, visited):
    matching_count++

def dfs(u, visited):
  for each hospital v adjacent to u:
    if v not in visited:
      visited.add(v)
      if match[v]==-1 or dfs(match[v], visited):
        match[v] = u; return true`,
    visualization: 'bipartite',
  },
  {
    name: "Maximum Flow (Ford-Fulkerson)",
    purpose: "Distributes patients across the hospital network during mass casualty events (disaster mode).",
    indiaContext: "For a 100+ patient bus accident on NH-44, maximizes flow to Victoria, Narayana, Fortis etc. within capacity.",
    input: "Flow network G, source (disaster zone), sink (hospital network), edge capacities",
    output: "Maximum patient distribution respecting hospital capacity",
    complexity: "O(V · E²) — Edmonds-Karp",
    icon: Share2, color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-500/30",
    pseudocode: `max_flow = 0
while BFS finds augmenting path s → t:
  bottleneck = min capacity along path
  for each edge in path:
    capacity[u][v] -= bottleneck
    capacity[v][u] += bottleneck
  max_flow += bottleneck
return max_flow`,
    visualization: 'maxflow',
  },
  {
    name: "Min-Cost Max-Flow",
    purpose: "Minimizes total ambulance travel distance while maximizing patient throughput in disasters.",
    indiaContext: "Assigns 108 ambulances to minimize total distance across Bengaluru during Disaster Scenario.",
    input: "Flow network with capacity and cost per edge",
    output: "Maximum flow at minimum total cost (distance)",
    complexity: "O(V · E · log V) with SPFA",
    icon: Network, color: "text-cyan-400", bg: "bg-cyan-400/10", border: "border-cyan-500/30",
    pseudocode: `while SPFA finds min-cost path:
  bottleneck = min residual capacity
  total_cost += bottleneck * path_cost
  update residual graph
return (max_flow, total_cost)`,
    visualization: 'mincost',
  },
  {
    name: "Graph Coloring",
    purpose: "Creates conflict-free doctor shift schedules — no two doctors in same unit share the same shift.",
    indiaContext: "Schedules ICU doctors at Victoria Hospital across Morning/Afternoon/Night shifts without conflicts.",
    input: "Conflict graph of doctors (edges = same department/unit), k colors = shifts",
    output: "Valid k-coloring assignment (shift allocation)",
    complexity: "O(V + E) — greedy; NP-hard for optimal",
    icon: GitBranch, color: "text-pink-400", bg: "bg-pink-400/10", border: "border-pink-500/30",
    pseudocode: `Sort vertices by degree (desc)
for each vertex v:
  available = {0..k-1}
  for each neighbor u of v:
    if color[u] assigned:
      available.remove(color[u])
  color[v] = min(available)`,
    visualization: 'coloring',
  },
  {
    name: "Priority Queue (Max-Heap)",
    purpose: "Ensures critical emergencies (heart attack, stroke) are processed before less severe cases.",
    indiaContext: "A critical Haemorrhagic Stroke at Indiranagar gets priority over a UTI at BTM Layout.",
    input: "Emergency events with severity scores",
    output: "Always-optimal next patient to serve",
    complexity: "O(log n) insert/extract",
    icon: LayoutList, color: "text-orange-400", bg: "bg-orange-400/10", border: "border-orange-500/30",
    pseudocode: `PQ = MaxHeap()
PQ.insert(emergency, priority_score)

while True:
  next = PQ.extract_max()
  dispatch(next)
  // priority_score = severity × 100 + wait_time`,
    visualization: 'heap',
  },
  {
    name: "Dynamic Programming",
    purpose: "Optimizes historical route planning and predicts emergency hotspots using past data.",
    indiaContext: "Uses past 30-day Bengaluru incident data to predict that Silk Board Junction has 92% risk tomorrow.",
    input: "Historical incident matrix by location × time",
    output: "Optimal resource pre-positioning strategy",
    complexity: "O(n·m) time and space",
    icon: BarChart3, color: "text-indigo-400", bg: "bg-indigo-400/10", border: "border-indigo-500/30",
    pseudocode: `// Hotspot prediction
dp[loc][day] = max incidents at loc by day
for loc in locations:
  for day in range(1, 30):
    dp[loc][day] = weight * dp[loc][day-1]
                  + (1-weight) * actual[loc][day]`,
    visualization: 'dp',
  },
  {
    name: "Greedy Optimization",
    purpose: "Makes fast real-time decisions for ambulance assignment based on current state.",
    indiaContext: "In real-time, greedily assigns nearest available KA ambulance to minimize response time.",
    input: "Set of available ambulances, patient location",
    output: "Best immediate ambulance assignment",
    complexity: "O(n) per assignment",
    icon: Cpu, color: "text-rose-400", bg: "bg-rose-400/10", border: "border-rose-500/30",
    pseudocode: `def assign_ambulance(patient):
  best = None; best_dist = INF
  for amb in available_ambulances:
    d = haversine(amb.pos, patient.pos)
    if d < best_dist:
      best_dist = d; best = amb
  return best`,
    visualization: 'greedy',
  },
];

// Simple animated visualization components
const AlgoViz: Record<string, () => React.JSX.Element> = {
  dijkstra: () => (
    <svg viewBox="0 0 300 140" className="w-full h-full">
      {[{x:30,y:70,l:'A'},{x:100,y:30,l:'B'},{x:100,y:110,l:'C'},{x:180,y:70,l:'D'},{x:260,y:70,l:'E'}].map((n,i)=>(
        <g key={n.l}>
          <circle cx={n.x} cy={n.y} r={18} fill={i===0?'#3b82f6':i===4?'#22c55e':'#1e293b'} stroke={i<=2?'#60a5fa':'#475569'} strokeWidth={2}/>
          <text x={n.x} y={n.y+5} textAnchor="middle" fill="white" fontSize={12} fontWeight="bold">{n.l}</text>
        </g>
      ))}
      {[[30,70,100,30,'4'],[30,70,100,110,'6'],[100,30,180,70,'3'],[100,110,180,70,'5'],[180,70,260,70,'2']].map(([x1,y1,x2,y2,w],i)=>(
        <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={i<3?'#60a5fa':'#475569'} strokeWidth={i<3?2.5:1.5} strokeDasharray={i<3?'0':'4 4'}/>
          <text x={(Number(x1)+Number(x2))/2} y={(Number(y1)+Number(y2))/2-5} textAnchor="middle" fill="#94a3b8" fontSize={10}>{w}</text>
        </g>
      ))}
      <text x={150} y={135} textAnchor="middle" fill="#60a5fa" fontSize={10}>Shortest Path: A→B→D→E (cost=9)</text>
    </svg>
  ),
  bipartite: () => (
    <svg viewBox="0 0 300 140" className="w-full h-full">
      {['P1','P2','P3'].map((p,i)=>(
        <g key={p}>
          <circle cx={60} cy={30+i*50} r={18} fill="#7c3aed" fillOpacity={0.3} stroke="#a78bfa" strokeWidth={2}/>
          <text x={60} y={35+i*50} textAnchor="middle" fill="#c4b5fd" fontSize={11}>{p}</text>
        </g>
      ))}
      {['H1','H2','H3'].map((h,i)=>(
        <g key={h}>
          <circle cx={230} cy={30+i*50} r={18} fill="#065f46" fillOpacity={0.4} stroke="#34d399" strokeWidth={2}/>
          <text x={230} y={35+i*50} textAnchor="middle" fill="#6ee7b7" fontSize={11}>{h}</text>
        </g>
      ))}
      {[[0,0],[1,2],[2,1]].map(([pi,hi],i)=>(
        <line key={i} x1={78} y1={30+pi*50} x2={212} y2={30+hi*50} stroke="#a78bfa" strokeWidth={2.5} markerEnd="url(#arr)"/>
      ))}
      <text x={150} y={135} textAnchor="middle" fill="#a78bfa" fontSize={10}>Optimal Patient–Hospital Matching</text>
    </svg>
  ),
  maxflow: () => (
    <svg viewBox="0 0 300 140" className="w-full h-full">
      <circle cx={30} cy={70} r={18} fill="#065f46" stroke="#34d399" strokeWidth={2}/><text x={30} y={75} textAnchor="middle" fill="white" fontSize={10}>SRC</text>
      <circle cx={130} cy={35} r={16} fill="#1e293b" stroke="#60a5fa" strokeWidth={2}/><text x={130} y={40} textAnchor="middle" fill="#93c5fd" fontSize={9}>Zone A</text>
      <circle cx={130} cy={105} r={16} fill="#1e293b" stroke="#60a5fa" strokeWidth={2}/><text x={130} y={110} textAnchor="middle" fill="#93c5fd" fontSize={9}>Zone B</text>
      <circle cx={250} cy={35} r={16} fill="#1e293b" stroke="#34d399" strokeWidth={2}/><text x={250} y={40} textAnchor="middle" fill="#86efac" fontSize={9}>Hosp 1</text>
      <circle cx={250} cy={105} r={16} fill="#1e293b" stroke="#34d399" strokeWidth={2}/><text x={250} y={110} textAnchor="middle" fill="#86efac" fontSize={9}>Hosp 2</text>
      {[[30,70,114,35,'40/50'],[30,70,114,105,'35/50'],[146,35,234,35,'30/40'],[146,105,234,105,'25/30']].map(([x1,y1,x2,y2,w],i)=>(
        <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#34d399" strokeWidth={2}/>
          <text x={(Number(x1)+Number(x2))/2} y={(Number(y1)+Number(y2))/2-5} textAnchor="middle" fill="#94a3b8" fontSize={9}>{w}</text>
        </g>
      ))}
      <text x={150} y={135} textAnchor="middle" fill="#34d399" fontSize={10}>Max-Flow: 75 patients distributed</text>
    </svg>
  ),
  heap: () => (
    <svg viewBox="0 0 300 140" className="w-full h-full">
      {[{x:150,y:25,v:'Critical\n10',c:'#ef4444'},{x:80,y:75,v:'High\n7',c:'#f97316'},{x:220,y:75,v:'High\n6',c:'#f97316'},{x:45,y:120,v:'Med\n4',c:'#eab308'},{x:115,y:120,v:'Med\n3',c:'#eab308'},{x:185,y:120,v:'Low\n2',c:'#22c55e'}].map((n,i)=>(
        <g key={i}>
          <circle cx={n.x} cy={n.y} r={20} fill={n.c} fillOpacity={0.25} stroke={n.c} strokeWidth={2}/>
          <text x={n.x} y={n.y+4} textAnchor="middle" fill="white" fontSize={9}>{n.v.split('\n')[0]}</text>
          <text x={n.x} y={n.y+14} textAnchor="middle" fill="white" fontSize={8} fontWeight="bold">{n.v.split('\n')[1]}</text>
        </g>
      ))}
      {[[150,45,80,55],[150,45,220,55],[80,95,45,100],[80,95,115,100],[220,95,185,100]].map(([x1,y1,x2,y2],i)=>(
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#475569" strokeWidth={1.5}/>
      ))}
    </svg>
  ),
};

export default function AlgorithmsPage() {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
          <Cpu className="text-indigo-400" />
          Algorithms Core — Design & Analysis
        </h1>
        <p className="text-slate-400 mt-1">
          Mathematical models powering the Bengaluru Emergency Response optimization engine.
        </p>
      </div>

      {/* Complexity Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Algorithms', value: '9', color: 'text-indigo-400' },
          { label: 'Graph Nodes', value: '15+', color: 'text-blue-400' },
          { label: 'Complexity Range', value: 'O(n) – O(VE²)', color: 'text-emerald-400' },
          { label: 'Real-time Decisions', value: '< 100ms', color: 'text-yellow-400' },
        ].map(s => (
          <div key={s.label} className="glass-sm rounded-xl p-4 text-center">
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-400 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Algorithm Cards */}
      <div className="space-y-4">
        {algorithms.map((algo, i) => {
          const isOpen = expanded === algo.name;
          const VizComp = AlgoViz[algo.visualization];
          return (
            <Card key={i} className={`glass border ${algo.border} transition-all duration-300`}>
              <button
                className="w-full text-left"
                onClick={() => setExpanded(isOpen ? null : algo.name)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl ${algo.bg}`}>
                        <algo.icon className={`h-5 w-5 ${algo.color}`} />
                      </div>
                      <div>
                        <CardTitle className={`text-lg ${algo.color}`}>{algo.name}</CardTitle>
                        <p className="text-xs text-slate-400 mt-0.5">{algo.purpose}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <Badge variant="outline" className="font-mono text-[11px] text-slate-400 hidden md:inline-flex">
                        {algo.complexity}
                      </Badge>
                      {isOpen ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
                    </div>
                  </div>
                </CardHeader>
              </button>

              {isOpen && (
                <CardContent className="pt-0 animate-slide-in">
                  <div className="border-t border-slate-700/50 pt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-4">
                      {/* India Context */}
                      <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                        <div className="text-xs font-semibold text-orange-400 mb-1">🇮🇳 India Context (Bengaluru)</div>
                        <div className="text-sm text-slate-300">{algo.indiaContext}</div>
                      </div>
                      {/* Input/Output */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                          <div className="text-xs font-semibold text-blue-400 mb-1">📥 Input</div>
                          <div className="text-xs text-slate-400">{algo.input}</div>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                          <div className="text-xs font-semibold text-emerald-400 mb-1">📤 Output</div>
                          <div className="text-xs text-slate-400">{algo.output}</div>
                        </div>
                      </div>
                      {/* Pseudocode */}
                      <div className="rounded-lg bg-slate-950/80 border border-slate-700/50 p-4">
                        <div className="text-xs font-semibold text-slate-400 mb-2">Pseudocode</div>
                        <pre className={`text-xs font-mono ${algo.color} whitespace-pre-wrap leading-5`}>{algo.pseudocode}</pre>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="outline" className={`text-xs ${algo.color} border-current`}>{algo.complexity}</Badge>
                        <Badge variant="outline" className="text-xs text-slate-400">Algorithm #{i+1}</Badge>
                      </div>
                    </div>

                    {/* Visualization */}
                    <div className="rounded-xl bg-slate-900/60 border border-slate-700/40 p-3 flex items-center justify-center" style={{ minHeight: 160 }}>
                      {VizComp ? (
                        <div className="w-full h-36">
                          <VizComp />
                        </div>
                      ) : (
                        <div className="text-xs text-slate-600 text-center">
                          <div className="text-3xl mb-2"><algo.icon className={`h-8 w-8 ${algo.color} mx-auto`} /></div>
                          Visualization
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
