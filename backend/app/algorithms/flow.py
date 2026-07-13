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
        Distribute patients using severity-aware hospital scoring.

        - Critical patients are routed to the nearest viable hospital.
        - Low-severity patients are routed toward the best-equipped hospital.

        The returned structure matches the existing frontend contract.
        """
        import math

        if not hospitals:
            return {
                'total_patients': len(patients),
                'distributed_patients': 0,
                'distribution': {},
                'hospitals': [],
                'overflow_warnings': ['No hospitals available'],
            }

        severity_rank = {"critical": 4, "high": 3, "medium": 2, "low": 1}

        def get_value(item: Dict, key: str, default=0):
            return item.get(key, default)

        def hospital_name(hospital: Dict) -> str:
            return get_value(hospital, 'name', 'Unknown Hospital')

        def distance(patient: Dict, hospital: Dict) -> float:
            return math.hypot(
                patient['incident_latitude'] - get_value(hospital, 'lat', 0.0),
                patient['incident_longitude'] - get_value(hospital, 'lon', 0.0),
            )

        def facility_score(hospital: Dict) -> float:
            icu = get_value(hospital, 'available_icu_beds', get_value(hospital, 'total_icu_beds', 0))
            general = get_value(hospital, 'available_general_beds', get_value(hospital, 'total_general_beds', 0))
            ventilators = get_value(hospital, 'available_ventilators', 0)
            capacity = get_value(hospital, 'emergency_capacity', 0)
            doctors = hospital.get('doctors_by_specialty', {}) if isinstance(hospital, dict) else {}
            doctor_count = sum(doctors.values()) if isinstance(doctors, dict) else 0

            return (
                0.30 * icu +
                0.25 * general +
                0.20 * ventilators +
                0.15 * capacity +
                0.10 * doctor_count
            )

        max_distance = 1.0
        for patient in patients:
            for hospital in hospitals:
                max_distance = max(max_distance, distance(patient, hospital))

        max_facility = max((facility_score(h) for h in hospitals), default=1.0) or 1.0

        remaining_capacity = {
            hospital_name(h): int(get_value(h, 'emergency_capacity', 50))
            for h in hospitals
        }
        distribution = {hospital_name(h): 0 for h in hospitals}
        allocations = []

        sorted_patients = sorted(
            patients,
            key=lambda p: (-severity_rank.get(str(p.get('severity', 'low')).lower(), 1), str(p.get('patient_id', ''))),
        )

        for patient in sorted_patients:
            severity = str(patient.get('severity', 'low')).lower()
            candidates = [h for h in hospitals if remaining_capacity[hospital_name(h)] > 0]
            if not candidates:
                break

            def score(hospital: Dict) -> float:
                dist_score = 1.0 - min(1.0, distance(patient, hospital) / max_distance)
                fac_norm = min(1.0, facility_score(hospital) / max_facility)

                if severity == 'critical':
                    # Prioritize proximity; lightly prefer smaller / minimal hospitals.
                    return 0.85 * dist_score + 0.15 * (1.0 - fac_norm)
                if severity == 'high':
                    return 0.60 * dist_score + 0.40 * fac_norm
                if severity == 'medium':
                    return 0.35 * dist_score + 0.65 * fac_norm
                # Low severity: favor the best-equipped hospital, distance is secondary.
                return 0.20 * dist_score + 0.80 * fac_norm

            chosen = max(candidates, key=score)
            chosen_name = hospital_name(chosen)
            remaining_capacity[chosen_name] -= 1
            distribution[chosen_name] += 1
            allocations.append({
                'patient_id': patient.get('patient_id'),
                'severity': severity,
                'hospital': chosen_name,
            })

        return {
            'total_patients': len(patients),
            'distributed_patients': sum(distribution.values()),
            'distribution': distribution,
            'hospitals': hospitals,
            'allocations': allocations,
            'overflow_warnings': [
                f"Hospital {h['name']} at capacity"
                for h in hospitals
                if remaining_capacity[hospital_name(h)] <= 0
            ]
        }
