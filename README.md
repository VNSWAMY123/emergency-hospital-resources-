<<<<<<< HEAD
# Hospital Resource Optimization System

A comprehensive full-stack web application for intelligent emergency response and hospital resource optimization using advanced algorithms and real-time data management.

## 🏥 Overview

This system efficiently manages emergency medical responses, optimizing:
- **Ambulance Routing**: Using Dijkstra's and A* algorithms
- **Resource Allocation**: Using Bipartite Matching
- **Disaster Response**: Using Maximum Flow algorithms
- **Doctor Scheduling**: Using Graph Coloring
- **Patient Triage**: Using Priority Queues

## ✨ Features

### Dashboard
- Real-time statistics (hospitals, ambulances, beds, doctors)
- Live emergency queue with priority-based sorting
- Hospital resource status with occupancy charts
- Analytics and performance metrics

### Emergency Management
- Instant emergency request creation
- Automatic resource allocation
- Priority-based queue management
- Real-time status tracking
- Medical history and allergy tracking

### Resource Management
- Ambulance tracking and fuel monitoring
- Hospital bed management (ICU, General, Isolation)
- Doctor availability and scheduling
- Specialty-based doctor assignment

### Routing & Optimization
- Optimal ambulance-to-patient routing
- Hospital selection based on resources
- Multi-factor resource allocation
- Real-time route updates

### Disaster Management
- Mass casualty event simulation
- 100+ patient distribution across hospitals
- Automatic capacity management
- Overflow warnings and alerts

### Analytics
- Emergency trends and statistics
- Response time analysis
- Ambulance utilization metrics
- Hospital occupancy patterns
- Doctor workload analysis

## 🛠️ Technology Stack

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Modern styling with Glassmorphism
- **Recharts** - Data visualization
- **Leaflet** - Interactive mapping

### Backend
- **FastAPI** - Modern Python API framework
- **PostgreSQL** - Relational database
- **SQLAlchemy** - ORM
- **NetworkX** - Graph algorithms
- **OR-Tools** - Optimization algorithms

### Algorithms
- Dijkstra's Algorithm
- A* Search
- Bipartite Matching
- Maximum Flow (Ford-Fulkerson)
- Min-Cost Max-Flow
- Graph Coloring
- Priority Queue
- Dynamic Programming

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- PostgreSQL 12+

### Installation

#### 1. Clone Repository
```bash
git clone <repo-url>
cd hospital-resources
```

#### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Configure `.env`:
```
DATABASE_URL=postgresql://user:password@localhost:5432/hospital_resources
```

#### 3. Initialize Database
```bash
python -c "from app.database.connection import init_db; import asyncio; asyncio.run(init_db())"
```

#### 4. Run Backend
```bash
python run.py
```

Backend runs at `http://localhost:8000`

#### 5. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`

## 📚 Documentation

- [Architecture Guide](docs/ARCHITECTURE.md) - System design and data flow
- [Database Schema](docs/DATABASE_SCHEMA.md) - Data models and relationships
- [API Documentation](docs/API_DOCUMENTATION.md) - All endpoints and parameters
- [Algorithms Guide](docs/ALGORITHMS.md) - Algorithm explanations and complexity
- [Deployment Guide](docs/DEPLOYMENT.md) - Production deployment instructions

## 🎯 Key Endpoints

### Dashboard
```
GET /api/v1/dashboard/stats
GET /api/v1/dashboard/hospital-resources
POST /api/v1/dashboard/disaster-scenario
```

### Emergencies
```
POST /api/v1/emergencies          # Create emergency
GET /api/v1/emergencies/queue     # Get priority queue
PATCH /api/v1/emergencies/{id}    # Update status
```

### Resources
```
GET /api/v1/ambulances
GET /api/v1/hospitals
GET /api/v1/doctors
GET /api/v1/beds
```

### Analytics
```
GET /api/v1/dashboard/analytics/emergencies-per-day
GET /api/v1/dashboard/analytics/response-times
GET /api/v1/dashboard/analytics/ambulance-utilization
```

## 🗂️ Project Structure

```
hospital-resources/
├── backend/
│   ├── app/
│   │   ├── algorithms/        # Core algorithms
│   │   ├── models/           # Database models
│   │   ├── schemas/          # Pydantic schemas
│   │   ├── api/              # API endpoints
│   │   ├── services/         # Business logic
│   │   └── database/         # DB connection
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── app/
│   │   ├── components/       # React components
│   │   ├── pages/           # Next.js pages
│   │   ├── lib/             # Utilities
│   │   └── globals.css
│   ├── package.json
│   └── next.config.ts
├── database/
│   └── schema.sql
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── API_DOCUMENTATION.md
│   ├── ALGORITHMS.md
│   └── DEPLOYMENT.md
└── README.md
```

## 📊 Database Schema

### Core Tables
- **Hospitals** - Hospital information and resources
- **Ambulances** - Vehicle tracking and status
- **Emergencies** - Patient emergencies and allocations
- **Doctors** - Medical staff and schedules
- **Beds** - Hospital bed management

## 🔄 Emergency Flow

1. **Request** → Patient calls emergency
2. **Triage** → System assigns severity (critical/high/medium/low)
3. **Allocation**:
   - Nearest available ambulance
   - Hospital with best resources for severity
   - Matching specialist doctor
   - Appropriate bed type
4. **Routing** → Optimal path calculation
5. **Dispatch** → Ambulance sent to patient
6. **Transport** → Real-time tracking
7. **Arrival** → Admission to hospital
8. **Completion** → Resources released

## 🚨 Disaster Scenario

When activated:
1. Generates 100+ mass casualty patients
2. Uses Maximum Flow algorithm for distribution
3. Respects hospital capacity constraints
4. Assigns patients optimally across network
5. Provides overflow warnings
6. Tracks real-time utilization

## 📈 Analytics & Reporting

- Emergency requests per day
- Average response times
- Ambulance utilization percentage
- Hospital occupancy rates
- Doctor workload metrics
- Performance benchmarks

## 🔒 Security Features

- Type-safe development (TypeScript)
- Validated input (Pydantic)
- Environment-based configuration
- Prepared database statements
- CORS protection
- Error handling

## 🧪 Testing

```bash
# Backend tests
cd backend && pytest tests/

# Frontend tests
cd frontend && npm run test
```

## 📦 Docker Support

```bash
docker-compose up
```

Services:
- PostgreSQL on port 5432
- Backend on port 8000
- Frontend on port 3000

## 🚀 Deployment

See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for:
- Local development setup
- Docker deployment
- Production deployment
- Nginx configuration
- Database backups
- Monitoring and scaling

## 📊 Performance Metrics

- Dashboard stats endpoint: < 100ms
- Emergency creation with allocation: < 500ms
- Hospital resources query: < 200ms
- List queries: < 300ms

## 👥 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/improvement`)
3. Commit changes (`git commit -am 'Add feature'`)
4. Push to branch (`git push origin feature/improvement`)
5. Create Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💼 Author

Hospital Resource Optimization System - Healthcare IT Solution

## 🙏 Acknowledgments

- FastAPI community
- Next.js team
- PostgreSQL
- Algorithm resources and references

---

**Status**: Production Ready ✅

**Version**: 1.0.0

**Last Updated**: December 2024
=======
# hospital-resources
>>>>>>> c89557fc33a52551d0792d04931827aef9fb6a6e
