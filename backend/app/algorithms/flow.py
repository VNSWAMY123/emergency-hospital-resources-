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
    def distribute_patients(num_patients: int, hospitals: List[Dict]) -> Dict:
        """
        Distribute patients optimally among hospitals during disaster
        
        Args:
            num_patients: Number of patients
            hospitals: List of hospital dicts with capacity info
            
        Returns:
            Distribution plan
        """
        # Create flow network
        # Source -> Patients -> Hospitals -> Sink
        n_hospitals = len(hospitals)
        
        # Nodes: 0=source, 1..num_patients=patients, 
        #        num_patients+1..num_patients+n_hospitals=hospitals,
        #        num_patients+n_hospitals+1=sink
        
        mf = MaximumFlow(num_patients + n_hospitals + 2)
        source = 0
        sink = num_patients + n_hospitals + 1
        
        # Source to patients (each patient is 1 unit)
        for i in range(1, num_patients + 1):
            mf.add_edge(source, i, 1)
        
        # Patients to hospitals (all can go anywhere)
        for i in range(1, num_patients + 1):
            for j, hospital in enumerate(hospitals):
                hospital_node = num_patients + 1 + j
                mf.add_edge(i, hospital_node, 1)
        
        # Hospitals to sink (limited by capacity)
        for j, hospital in enumerate(hospitals):
            hospital_node = num_patients + 1 + j
            capacity = hospital.get('emergency_capacity', 50)
            mf.add_edge(hospital_node, sink, capacity)
        
        max_flow = mf.ford_fulkerson(source, sink)
        
        # Collect distribution
        distribution = {h['name']: 0 for h in hospitals}
        
        for j, hospital in enumerate(hospitals):
            hospital_node = num_patients + 1 + j
            # Count flow into hospital
            flow = 0
            for i in range(1, num_patients + 1):
                # Initial capacity was 1. Residual 0 means 1 unit of flow used.
                if mf.graph[i][hospital_node] == 0:
                    flow += 1
            distribution[hospital['name']] = flow
        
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
