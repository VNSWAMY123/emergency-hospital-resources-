# Hospital Resource Optimization System - Architecture

## System Overview

The Hospital Resource Optimization System is a full-stack web application designed to manage emergency medical responses efficiently. It uses advanced algorithms to optimize resource allocation, route planning, and disaster management.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                       │
│   Dashboard │ Map │ Queue │ Analytics │ Algorithms Page     │
└───────────────────────────┬─────────────────────────────────┘
                            │ HTTP/WebSocket
┌───────────────────────────▼─────────────────────────────────┐
│                  API Gateway (FastAPI)                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  REST Endpoints                                      │   │
│  │  - /emergencies  - /ambulances  - /hospitals         │   │
│  │  - /doctors      - /beds         - /dashboard        │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
┌───────▼────────┐ ┌────────▼────────┐ ┌──────▼──────────┐
│   Algorithms   │ │   Services      │ │   Database      │
│                │ │                 │ │                 │
│ - Dijkstra     │ │ - Emergency     │ │ - PostgreSQL    │
│ - A* Search    │ │ - Allocation    │ │ - SQLAlchemy    │
│ - Max Flow     │ │ - Routing       │ │                 │
│ - Graph Color  │ │ - Scheduling    │ │                 │
│ - Priority Q   │ │                 │ │                 │
└────────────────┘ └─────────────────┘ └─────────────────┘
```

## Technology Stack

### Frontend
- **Framework**: Next.js 14 with React 18
- **Language**: TypeScript
- **Styling**: Tailwind CSS with Glassmorphism
- **Maps**: Leaflet with React Leaflet
- **Charts**: Recharts
- **State Management**: Zustand
- **HTTP Client**: Axios

### Backend
- **Framework**: FastAPI (Python)
- **ORM**: SQLAlchemy
- **Database**: PostgreSQL
- **Algorithms**: NetworkX, OR-Tools
- **Async**: AsyncIO
- **Validation**: Pydantic

## Project Structure

```
hospital-resources/
├── backend/
│   ├── app/
│   │   ├── algorithms/
│   │   │   ├── routing.py          (Dijkstra, A*)
│   │   │   ├── matching.py         (Bipartite Matching)
│   │   │   ├── flow.py             (Max Flow, Min-Cost Flow)
│   │   │   ├── scheduling.py       (Graph Coloring, Priority Queue)
│   │   │   └── __init__.py
│   │   ├── models/
│   │   │   └── __init__.py        (SQLAlchemy Models)
│   │   ├── schemas/
│   │   │   └── __init__.py        (Pydantic Schemas)
│   │   ├── api/
│   │   │   ├── emergencies.py
│   │   │   ├── ambulances.py
│   │   │   ├── hospitals.py
│   │   │   ├── doctors.py
│   │   │   ├── beds.py
│   │   │   ├── dashboard.py
│   │   │   └── __init__.py
│   │   ├── services/
│   │   │   ├── emergency.py
│   │   │   ├── sample_data.py
│   │   │   └── __init__.py
│   │   ├── database/
│   │   │   ├── connection.py
│   │   │   └── __init__.py
│   │   ├── config.py
│   │   ├── main.py
│   │   └── __init__.py
│   ├── tests/
│   ├── requirements.txt
│   ├── .env.example
│   └── run.py
├── frontend/
│   ├── app/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── lib/
│   │   │   ├── api.ts
│   │   │   └── utils.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── public/
│   ├── package.json
│   ├── tailwind.config.ts
│   ├── next.config.ts
│   └── tsconfig.json
├── database/
│   ├── schema.sql
│   ├── seeds/
│   └── migrations/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE_SCHEMA.md
│   ├── ALGORITHMS.md
│   └── DEPLOYMENT.md
└── README.md
```

## Data Flow

### Emergency Request Flow

1. **Request Creation**: Patient calls emergency
2. **Priority Assessment**: System assigns severity level
3. **Resource Allocation**:
   - **Ambulance**: Nearest available (Haversine distance)
   - **Hospital**: Based on resources and severity (Bipartite Matching)
   - **Doctor**: Specialty matching + availability
   - **Bed**: Type matching + availability
4. **Route Planning**: Dijkstra's or A* algorithm
5. **Dispatch**: Ambulance sent to patient location
6. **Monitoring**: Real-time updates on dashboard
7. **Completion**: Patient delivered, resources released

### Disaster Scenario Flow

1. **Activation**: Multiple emergencies generated
2. **Priority Queue**: All patients sorted by severity
3. **Network Flow**: Max Flow algorithm distributes to hospitals
4. **Optimization**: Min-Cost Max-Flow for cost efficiency
5. **Distribution**: Patients assigned respecting capacities
6. **Monitoring**: Hospital occupancy and resource utilization tracked

## Key Algorithms

### 1. Dijkstra's Algorithm
- **Purpose**: Find shortest path for ambulance routing
- **Complexity**: O((V + E) log V)
- **Use**: Route ambulance from incident to hospital

### 2. A* Search
- **Purpose**: Heuristic-based path finding
- **Complexity**: O(E)
- **Use**: Faster routing with geographic heuristics

### 3. Bipartite Matching
- **Purpose**: Optimal resource allocation
- **Complexity**: O(V * E)
- **Use**: Match patients to ambulances, doctors, beds

### 4. Maximum Flow (Ford-Fulkerson)
- **Purpose**: Distribute patients during disasters
- **Complexity**: O(VE²)
- **Use**: Disaster scenario patient distribution

### 5. Min-Cost Max-Flow
- **Purpose**: Cost-optimized resource allocation
- **Complexity**: O(V² * E)
- **Use**: Optimize transportation and resource costs

### 6. Graph Coloring
- **Purpose**: Conflict-free doctor scheduling
- **Complexity**: O(V²)
- **Use**: Ensure no scheduling conflicts

### 7. Priority Queue
- **Purpose**: Emergency prioritization
- **Complexity**: O(log n)
- **Use**: Process emergencies by severity

## Integration Points

### Frontend-Backend Communication
- REST API for CRUD operations
- WebSocket for real-time updates
- Polling for live data refresh

### Database Operations
- SQLAlchemy ORM for all database operations
- Async connections for non-blocking I/O
- Transaction management for data consistency

### External Services
- Maps API (Leaflet/OpenStreetMap)
- Chart rendering (Recharts)
- Real-time notifications (WebSocket)

## Performance Considerations

- **Caching**: Implement Redis for frequently accessed data
- **Database Indexing**: Indexes on common queries
- **Async Operations**: Non-blocking I/O for scalability
- **Load Balancing**: Deploy multiple backend instances
- **CDN**: Static assets on CDN for faster delivery
