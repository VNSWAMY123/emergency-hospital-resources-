"""Routing and pathfinding algorithms (Dijkstra and A* Search)"""

import heapq
import math
from typing import List, Tuple, Optional, Dict
from dataclasses import dataclass


@dataclass
class Node:
    """Graph node representation"""
    id: int
    latitude: float
    longitude: float


@dataclass
class Edge:
    """Graph edge representation"""
    from_node: int
    to_node: int
    distance: float  # in meters


class RouteOptimizer:
    """Route optimization using Dijkstra and A* algorithms"""

    def __init__(self, nodes: List[Node]):
        self.nodes = {node.id: node for node in nodes}
        self.graph: Dict[int, List[Tuple[int, float]]] = {node.id: [] for node in nodes}

    def add_edge(self, from_id: int, to_id: int, distance: float):
        """Add edge to graph"""
        self.graph[from_id].append((to_id, distance))

    def haversine_distance(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculate distance between two coordinates in meters"""
        R = 6371000  # Earth radius in meters
        
        lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        
        a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
        
        return R * c

    def dijkstra(self, start_id: int, end_id: int) -> Tuple[float, List[int]]:
        """
        Dijkstra's shortest path algorithm
        
        Args:
            start_id: Starting node ID
            end_id: Ending node ID
            
        Returns:
            (distance, path) tuple
        """
        distances = {node_id: float('inf') for node_id in self.nodes}
        distances[start_id] = 0
        parent = {node_id: None for node_id in self.nodes}
        pq = [(0, start_id)]
        visited = set()

        while pq:
            current_dist, current_node = heapq.heappop(pq)

            if current_node in visited:
                continue

            visited.add(current_node)

            if current_node == end_id:
                path = []
                node = end_id
                while node is not None:
                    path.append(node)
                    node = parent[node]
                return distances[end_id], path[::-1]

            for neighbor, weight in self.graph.get(current_node, []):
                if neighbor not in visited:
                    new_dist = current_dist + weight
                    if new_dist < distances[neighbor]:
                        distances[neighbor] = new_dist
                        parent[neighbor] = current_node
                        heapq.heappush(pq, (new_dist, neighbor))

        return float('inf'), []

    def heuristic(self, from_id: int, to_id: int) -> float:
        """
        Heuristic function for A* (straight-line distance)
        
        Args:
            from_id: Starting node ID
            to_id: Ending node ID
            
        Returns:
            Straight-line distance in meters
        """
        if from_id not in self.nodes or to_id not in self.nodes:
            return 0
        
        from_node = self.nodes[from_id]
        to_node = self.nodes[to_id]
        
        return self.haversine_distance(
            from_node.latitude, from_node.longitude,
            to_node.latitude, to_node.longitude
        )

    def a_star(self, start_id: int, end_id: int) -> Tuple[float, List[int]]:
        """
        A* search algorithm
        
        Args:
            start_id: Starting node ID
            end_id: Ending node ID
            
        Returns:
            (distance, path) tuple
        """
        g_score = {node_id: float('inf') for node_id in self.nodes}
        g_score[start_id] = 0
        
        f_score = {node_id: float('inf') for node_id in self.nodes}
        f_score[start_id] = self.heuristic(start_id, end_id)
        
        open_set = [(f_score[start_id], start_id)]
        parent = {node_id: None for node_id in self.nodes}
        closed_set = set()

        while open_set:
            _, current = heapq.heappop(open_set)

            if current in closed_set:
                continue

            if current == end_id:
                path = []
                node = end_id
                while node is not None:
                    path.append(node)
                    node = parent[node]
                return g_score[end_id], path[::-1]

            closed_set.add(current)

            for neighbor, weight in self.graph.get(current, []):
                if neighbor not in closed_set:
                    tentative_g = g_score[current] + weight
                    
                    if tentative_g < g_score[neighbor]:
                        parent[neighbor] = current
                        g_score[neighbor] = tentative_g
                        f_score[neighbor] = g_score[neighbor] + self.heuristic(neighbor, end_id)
                        heapq.heappush(open_set, (f_score[neighbor], neighbor))

        return float('inf'), []

    def find_optimal_route(self, start_lat: float, start_lon: float,
                          end_lat: float, end_lon: float) -> Dict:
        """
        Find optimal route based on straight-line distance
        
        Args:
            start_lat, start_lon: Starting coordinates
            end_lat, end_lon: Ending coordinates
            
        Returns:
            Route information dict
        """
        distance = self.haversine_distance(start_lat, start_lon, end_lat, end_lon)
        # Assume average speed of 40 km/h (11.1 m/s) in city
        duration = int(distance / 11.1)
        
        return {
            "distance": distance,
            "duration": duration,
            "polyline": None  # Would be calculated with actual routing service
        }
