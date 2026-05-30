# Hospital Resource Optimization System - Algorithms Guide

## Overview

The system uses advanced algorithms from graph theory, optimization, and scheduling to solve real-world healthcare problems.

---

## 1. Dijkstra's Algorithm

### Purpose
Find the shortest path between two points (ambulance to patient to hospital).

### Time Complexity
$$O((V + E) \log V)$$

### Space Complexity
$$O(V)$$

### How It Works
1. Initialize distances to all nodes as infinity, except start (0)
2. Use priority queue to always process closest unvisited node
3. Update distances to neighbors
4. Continue until destination reached

### Example in System
```
Incident Location (40.7128, -74.0060)
         ↓
Ambulance Position (40.7200, -74.0100)
         ↓
   Hospital (40.7400, -73.9900)

Dijkstra finds shortest distance between these points
Result: 2.5 km, 5 minutes average travel time
```

### Application
- Route optimization for ambulances
- Finding nearest hospital from incident
- Multi-stop route planning

---

## 2. A* Search Algorithm

### Purpose
Faster pathfinding using heuristics.

### Time Complexity
$$O(E)$$ (in best case, can be $O(E \log V)$)

### How It Works
1. Like Dijkstra, but uses heuristic function `h(n)`
2. f(n) = g(n) + h(n), where:
   - g(n) = actual distance from start
   - h(n) = estimated distance to goal
3. Heuristic: straight-line distance (haversine)

### Formula
$$f(n) = g(n) + h(n)$$

where $h(n) = \text{haversine}(lat_1, lon_1, lat_2, lon_2)$

### Advantages over Dijkstra
- Faster in practice
- Good for geographic routing
- Respects actual geography

### Application
- Real-time ambulance routing
- Multi-hospital routing decisions
- Emergency response time optimization

---

## 3. Bipartite Matching

### Purpose
Optimal allocation of resources (ambulances, doctors, beds to patients).

### Problem Type
Given two sets (patients and resources), find maximum matching.

### Algorithm: Hungarian Algorithm

### Time Complexity
$$O(V \cdot E)$$

### How It Works
1. Build bipartite graph: patients on left, resources on right
2. Use DFS to find augmenting paths
3. Augment flow along paths until no more paths exist
4. Result: maximum number of patients matched to resources

### Visual Example
```
Patients          Resources
P1 ----┐         ┌--- A1
       ├→ Ambulances ├─ A2
P2 ----┤         ├─ A3
       │         └─ A4
P3 ----┘

Maximum matching = min(patients, resources)
```

### Application
- Assign ambulances to emergencies
- Assign doctors to patients
- Assign beds to patients

---

## 4. Maximum Flow (Ford-Fulkerson)

### Purpose
Distribute maximum resources during disaster scenarios.

### Time Complexity
$$O(VE^2)$$

### Algorithm Steps
1. Create flow network with source and sink
2. While augmenting path exists:
   - Find path from source to sink
   - Calculate minimum capacity along path
   - Subtract from forward edges, add to reverse edges
3. Return total flow

### Disaster Network
```
        Patients (1 unit each)
        ↓
    Source → P1 → Hospitals → Sink
             P2 → (with capacity limits)
             P3
             ...
             P100
```

### Capacity Constraints
- Each patient: 1 unit
- Hospitals: limited by emergency_capacity
- Source to patients: total patients
- Patients to hospitals: unlimited
- Hospitals to sink: capacity

### Application
- Distribute 100+ patients across hospitals
- Ensure no hospital exceeds capacity
- Maximize patients treated

---

## 5. Min-Cost Max-Flow

### Purpose
Optimize cost while maximizing flow (minimize travel distance while distributing patients).

### Time Complexity
$$O(V^2 \cdot E)$$

### Cost Function
$$\text{Cost} = \text{distance} \times \text{patients assigned}$$

### How It Works
1. Repeatedly find minimum cost augmenting path
2. Send maximum possible flow along path
3. Update residual capacities and costs
4. Continue until no more augmenting paths

### Application
- Minimize total travel distance in disaster
- Balance hospital loads while minimizing costs
- Resource optimization under constraints

---

## 6. Graph Coloring (Welsh-Powell)

### Purpose
Create conflict-free doctor schedules.

### Time Complexity
$$O(V^2)$$

### Problem
Assign shifts (colors) to doctors such that:
- No two conflicting doctors have same shift
- Minimize number of shifts needed
- Avoid scheduling conflicts for same specialty

### How It Works
1. Represent doctors as nodes
2. Add edges between conflicting doctors
3. Greedily assign colors to minimize chromatic number
4. Map colors to shifts

### Conflict Definition
Doctors conflict if:
- Same shift AND
- Same specialty AND
- Both on duty

### Shifts (Colors)
- Morning: 8 AM - 4 PM
- Afternoon: 2 PM - 10 PM
- Night: 10 PM - 8 AM

### Example
```
Doctors: D1, D2, D3, D4, D5
Specialty: All Cardiology
Conflicts: D1-D2, D2-D3, D3-D4, D4-D5

Graph Coloring:
D1 → Morning (Color 1)
D2 → Afternoon (Color 2)
D3 → Night (Color 3)
D4 → Morning (Color 1)
D5 → Afternoon (Color 2)
```

### Application
- Create hospital schedules
- Avoid conflicts
- Maximize coverage

---

## 7. Priority Queue

### Purpose
Process emergencies by severity level.

### Data Structure
Min-Heap (inverted for max priorities)

### Time Complexity
- Insert: $O(\log n)$
- Extract: $O(\log n)$
- Peek: $O(1)$

### Priority Levels
| Level | Value | Urgency |
|-------|-------|---------|
| Critical | 5 | Immediate |
| High | 4 | Very Urgent |
| Medium | 3 | Urgent |
| Low | 2 | Standard |

### How It Works
1. Insert emergency with priority value
2. Use counter for FIFO on equal priorities
3. Always process highest priority first
4. Extract removes and returns highest priority

### Example Queue State
```
Priority Queue (Max-Heap):
        [Critical: P1] (priority 5)
       /              \
   [High: P2]      [High: P3]
   (priority 4)    (priority 4)
   /      \         /     \
[Med]  [Med]   [Med]  [Low]
```

### Application
- Emergency triage system
- Ensure critical patients treated first
- Fair queue management for same-priority

---

## 8. Dynamic Programming Concepts

### Used In
- Optimal resource allocation
- Cost calculation
- Route optimization

### Subproblems
- Best ambulance for each emergency
- Optimal hospital assignment
- Doctor-patient matching

---

## 9. Greedy Optimization

### Purpose
Fast heuristic solutions for resource allocation.

### Strategies
1. **Nearest Ambulance**: Assign closest available ambulance
2. **Best Hospital**: Choose hospital with most available resources
3. **Matching Doctor**: Prioritize specialty match
4. **Best Bed**: Assign appropriate bed type

### Time Complexity
$$O(n \log n)$$ - sorting phase

### Why Greedy Works Here
- Local optimizations often lead to good global results
- Fast enough for real-time systems
- Good quality solutions in practice
- Can be combined with other algorithms

---

## Comparative Analysis

| Algorithm | Time | Space | Best For | Worst Case |
|-----------|------|-------|----------|-----------|
| Dijkstra | O((V+E)logV) | O(V) | General routing | Dense graphs |
| A* Search | O(E) | O(E) | Geographic routing | Poor heuristic |
| Bipartite Match | O(VE) | O(V²) | Resource allocation | Complete matching |
| Max Flow | O(VE²) | O(V+E) | Disaster distribution | Large networks |
| Min-Cost Flow | O(V²E) | O(V+E) | Cost optimization | Large networks |
| Graph Coloring | O(V²) | O(V) | Scheduling | Worst-case NP |
| Priority Queue | O(logn) | O(n) | Triage | Heap structure |

---

## Performance Tips

1. **Caching**: Store computed routes
2. **Pruning**: Eliminate impossible allocations early
3. **Approximations**: Use greedy for real-time, exact for batch
4. **Parallel Processing**: Run algorithms on multiple patients
5. **Incremental Updates**: Update instead of recompute
