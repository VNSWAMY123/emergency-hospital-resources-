"""Maximum Flow and Min-Cost Max-Flow algorithms for disaster scenarios"""

from typing import Dict, List, Tuple, Optional
from collections import defaultdict, deque


class MaximumFlow:
    """Ford-Fulkerson algorithm for maximum flow"""

    def __init__(self, vertices: int):
        self.V = vertices
        self.graph = defaultdict(lambda: defaultdict(int))

    def add_edge(self, u: int, v: int, capacity: int):
        """Add edge to graph"""
        self.graph[u][v] += capacity

    def bfs(self, source: int, sink: int, parent: Dict) -> bool:
        """BFS to find path from source to sink"""
        visited = set([source])
        queue = deque([source])

        while queue:
            u = queue.popleft()

            for v in self.graph[u]:
                if v not in visited and self.graph[u][v] > 0:
                    visited.add(v)
                    queue.append(v)
                    parent[v] = u
                    if v == sink:
                        return True

        return False

    def ford_fulkerson(self, source: int, sink: int) -> int:
        """
        Calculate maximum flow using Ford-Fulkerson algorithm
        
        Args:
            source: Source node
            sink: Sink node
            
        Returns:
            Maximum flow value
        """
        parent = {}
        max_flow = 0

        while self.bfs(source, sink, parent):
            # Find minimum residual capacity along the path
            path_flow = float('inf')
            s = sink

            while s != source:
                path_flow = min(path_flow, self.graph[parent[s]][s])
                s = parent[s]

            # Update residual capacities
            v = sink
            while v != source:
                u = parent[v]
                self.graph[u][v] -= path_flow
                self.graph[v][u] += path_flow
                v = parent[v]

            max_flow += path_flow
            parent = {}

        return max_flow


class MinCostMaxFlow:
    """Min-Cost Max-Flow using Successive Shortest Paths"""

    def __init__(self, vertices: int):
        self.V = vertices
        self.graph = [[] for _ in range(vertices)]

    def add_edge(self, u: int, v: int, capacity: int, cost: int):
        """Add edge to graph"""
        self.graph[u].append([v, capacity, cost, len(self.graph[v])])
        self.graph[v].append([u, 0, -cost, len(self.graph[u]) - 1])

    def bellman_ford(self, source: int) -> Tuple[List[int], List[int]]:
        """Bellman-Ford for finding shortest paths"""
        dist = [float('inf')] * self.V
        dist[source] = 0
        parent = [-1] * self.V
        parent_edge = [-1] * self.V

        for _ in range(self.V - 1):
            for u in range(self.V):
                if dist[u] != float('inf'):
                    for i, (v, cap, cost, _) in enumerate(self.graph[u]):
                        if cap > 0 and dist[u] + cost < dist[v]:
                            dist[v] = dist[u] + cost
                            parent[v] = u
                            parent_edge[v] = i

        return dist, parent, parent_edge

    def min_cost_max_flow(self, source: int, sink: int, max_flow: int) -> Tuple[int, int]:
        """
        Calculate min-cost max-flow
        
        Args:
            source: Source node
            sink: Sink node
            max_flow: Maximum flow to send
            
        Returns:
            (total_flow, total_cost) tuple
        """
        total_flow = 0
        total_cost = 0

        while total_flow < max_flow:
            dist, parent, parent_edge = self.bellman_ford(source)

            if dist[sink] == float('inf'):
                break

            # Find bottleneck capacity
            path_flow = max_flow - total_flow
            v = sink

            while v != source:
                u = parent[v]
                edge_idx = parent_edge[v]
                path_flow = min(path_flow, self.graph[u][edge_idx][1])
                v = u

            # Update flows
            v = sink
            while v != source:
                u = parent[v]
                edge_idx = parent_edge[v]
                self.graph[u][edge_idx][1] -= path_flow
                rev_idx = self.graph[u][edge_idx][3]
                self.graph[v][rev_idx][1] += path_flow
                v = u

            total_flow += path_flow
            total_cost += path_flow * dist[sink]

        return total_flow, total_cost


class DisasterFlowOptimizer:
    """Optimize patient distribution during disaster scenarios"""

    @staticmethod
    def distribute_patients(patients: List[Dict], hospitals: List[Dict]) -> Dict:
        """
        Distribute patients optimally among hospitals during disaster using Min-Cost Max-Flow
        Cost is proportional to distance.
        
        Args:
            patients: List of patient dicts with lat/lon
            hospitals: List of hospital dicts with capacity and lat/lon info
            
        Returns:
            Distribution plan
        """
        import math
        
        num_patients = len(patients)
        n_hospitals = len(hospitals)
        
        # Nodes: 0=source, 1..num_patients=patients, 
        #        num_patients+1..num_patients+n_hospitals=hospitals,
        #        num_patients+n_hospitals+1=sink
        
        mf = MinCostMaxFlow(num_patients + n_hospitals + 2)
        source = 0
        sink = num_patients + n_hospitals + 1
        
        # Source to patients (each patient is 1 unit, 0 cost)
        for i in range(1, num_patients + 1):
            mf.add_edge(source, i, 1, 0)
        
        # Patients to hospitals
        # Cost is Euclidean distance scaled
        for i, patient in enumerate(patients):
            for j, hospital in enumerate(hospitals):
                hospital_node = num_patients + 1 + j
                dist = math.hypot(
                    patient['incident_latitude'] - hospital['lat'],
                    patient['incident_longitude'] - hospital['lon']
                )
                cost = int(dist * 10000)
                mf.add_edge(i + 1, hospital_node, 1, cost)
        
        # Hospitals to sink (limited by capacity, 0 cost)
        for j, hospital in enumerate(hospitals):
            hospital_node = num_patients + 1 + j
            capacity = hospital.get('emergency_capacity', 50)
            mf.add_edge(hospital_node, sink, capacity, 0)
        
        max_flow, total_cost = mf.min_cost_max_flow(source, sink, num_patients)
        
        # Collect distribution by looking at residual capacities
        distribution = {h['name']: 0 for h in hospitals}
        
        for i in range(1, num_patients + 1):
            for edge in mf.graph[i]:
                v, cap, cost, rev_idx = edge
                # edges to hospital nodes are > num_patients and <= num_patients + n_hospitals
                if num_patients < v <= num_patients + n_hospitals:
                    if cap == 0:  # Initial capacity was 1, so 0 means flow was routed
                        hospital_idx = v - num_patients - 1
                        distribution[hospitals[hospital_idx]['name']] += 1
        
        return {
            'total_patients': num_patients,
            'distributed_patients': max_flow,
            'distribution': distribution,
            'hospitals': hospitals,
            'overflow_warnings': [
                f"Hospital {h['name']} at capacity" 
                for h in hospitals 
                if distribution[h['name']] >= h.get('emergency_capacity', 50)
            ]
        }
