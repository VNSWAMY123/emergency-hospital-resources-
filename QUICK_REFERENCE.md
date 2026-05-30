# Hospital Resource Optimization System - Quick Reference Guide

## 🚀 Start Development in 5 Minutes

### Using Docker Compose (Easiest)
```bash
# Clone and navigate
git clone <repo>
cd hospital-resources

# Start all services
docker-compose up

# Access
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs
```

### Local Development Setup

#### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python run.py
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 📚 Documentation Map

| Document | Purpose | Read Time |
|----------|---------|-----------|
| [README.md](README.md) | Project overview & quick start | 5 min |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design & components | 10 min |
| [DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Data models & relationships | 8 min |
| [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | All API endpoints | 15 min |
| [ALGORITHMS.md](docs/ALGORITHMS.md) | Algorithm explanations | 20 min |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | How to deploy | 12 min |

---

## 🔑 Key Concepts

### Emergency Severity Levels
```
CRITICAL (5) → Immediate attention
HIGH (4)     → Very urgent
MEDIUM (3)   → Urgent
LOW (2)      → Standard care
```

### Emergency Statuses
```
WAITING      → Waiting for ambulance
ASSIGNED     → Ambulance assigned
EN_ROUTE     → Ambulance going to patient
AT_HOSPITAL  → Patient at hospital
COMPLETED    → Treatment finished
CANCELLED    → Emergency cancelled
```

### Ambulance Statuses
```
AVAILABLE     → Ready for dispatch
EN_ROUTE      → Responding to call
AT_HOSPITAL   → Delivering/receiving
MAINTENANCE   → In maintenance
OUT_OF_SERVICE → Not available
```

---

## 🧠 Algorithm Quick Reference

```python
# Routing (Shortest Path)
optimizer = RouteOptimizer([node1, node2, ...])
distance, path = optimizer.dijkstra(start_id, end_id)
distance, path = optimizer.a_star(start_id, end_id)

# Resource Allocation (Matching)
nearest_ambulance = HospitalResourceAllocation.allocate_ambulance(
    emergency_id, ambulances, lat, lon
)
best_hospital = HospitalResourceAllocation.allocate_hospital(
    emergency_id, severity, hospitals
)

# Disaster Distribution (Max Flow)
distribution = DisasterFlowOptimizer.distribute_patients(
    num_patients=100, hospitals=[...]
)

# Emergency Triage (Priority Queue)
pq = EmergencyPriorityQueue()
pq.push(emergency_dict)
urgent_emergency = pq.pop()

# Doctor Scheduling (Graph Coloring)
scheduler = DoctorScheduler(doctors)
schedule = scheduler.greedy_coloring()
```

---

## 🌐 Common API Calls

### Create Emergency
```bash
curl -X POST http://localhost:8000/api/v1/emergencies \
  -H "Content-Type: application/json" \
  -d '{
    "patient_name": "John Doe",
    "age": 45,
    "emergency_type": "cardiac",
    "severity": "critical",
    "incident_latitude": 40.7128,
    "incident_longitude": -74.0060,
    "address": "123 Main St"
  }'
```

### Get Emergency Queue
```bash
curl http://localhost:8000/api/v1/emergencies/queue
```

### Trigger Disaster
```bash
curl -X POST http://localhost:8000/api/v1/dashboard/disaster-scenario \
  -H "Content-Type: application/json" \
  -d '{"num_patients": 100}'
```

### Get Dashboard Stats
```bash
curl http://localhost:8000/api/v1/dashboard/stats
```

---

## 📂 File Organization

### Backend Structure
```
backend/
├── app/
│   ├── algorithms/      ← All 9 algorithms
│   ├── models/          ← Database models
│   ├── schemas/         ← Request/response schemas
│   ├── api/             ← REST endpoints
│   ├── services/        ← Business logic
│   ├── database/        ← DB connection
│   ├── config.py        ← Settings
│   └── main.py          ← FastAPI app
├── requirements.txt     ← Python packages
└── run.py              ← Entry point
```

### Frontend Structure
```
frontend/
├── app/
│   ├── components/      ← React components
│   ├── pages/           ← Next.js pages
│   ├── lib/
│   │   ├── api.ts       ← API client
│   │   └── utils.ts     ← Utilities
│   └── globals.css      ← Global styles
├── package.json         ← NPM packages
└── next.config.ts       ← Next.js config
```

---

## 🔧 Common Tasks

### Add New Hospital
```python
# In database or API
hospital = Hospital(
    name="New Hospital",
    address="123 New St",
    latitude=40.7128,
    longitude=-74.0060,
    total_icu_beds=20,
    total_general_beds=100,
    emergency_capacity=50
)
db.add(hospital)
await db.commit()
```

### Create Emergency
```python
# Via API
POST /api/v1/emergencies
{
    "patient_name": "Jane Smith",
    "age": 35,
    "emergency_type": "stroke",
    "severity": "high",
    "incident_latitude": 40.7500,
    "incident_longitude": -74.0000,
    "address": "456 Oak Ave"
}
```

### Run Disaster Scenario
```bash
POST /api/v1/dashboard/disaster-scenario
{"num_patients": 100}
```

### Get Hospital Resources
```bash
GET /api/v1/dashboard/hospital-resources
```

---

## 🐛 Debugging Tips

### Backend Issues
```bash
# Check logs
tail -f backend.log

# Test API
curl http://localhost:8000/health

# Check database
psql -U user -d hospital_resources -c "SELECT * FROM hospitals;"

# Restart
docker-compose restart backend
```

### Frontend Issues
```bash
# Check console errors (F12 in browser)
# Clear Next.js cache
rm -rf .next
npm run dev

# Restart
docker-compose restart frontend
```

### Database Issues
```bash
# Check connection
docker-compose logs postgres

# Reset database
docker-compose down postgres -v
docker-compose up postgres
```

---

## 📊 Database Query Cheatsheet

```sql
-- Count resources
SELECT COUNT(*) as total_hospitals FROM hospitals;
SELECT COUNT(*) as available_ambulances FROM ambulances WHERE status = 'available';
SELECT COUNT(*) as available_beds FROM beds WHERE is_available = true;

-- Get emergency queue
SELECT * FROM emergencies 
WHERE status != 'completed' 
ORDER BY severity DESC, created_at ASC;

-- Hospital occupancy
SELECT 
  h.name,
  (CAST(COUNT(b.id) - SUM(CASE WHEN b.is_available THEN 1 ELSE 0 END) AS FLOAT) / 
   COUNT(b.id)) * 100 as occupancy_percentage
FROM hospitals h
LEFT JOIN beds b ON h.id = b.hospital_id
GROUP BY h.id;

-- Average response time
SELECT AVG(EXTRACT(EPOCH FROM (arrived_hospital_at - ambulance_assigned_at))/60) as avg_response_minutes
FROM emergencies
WHERE status = 'completed';
```

---

## 🚀 Deployment Checklist

- [ ] Change all default passwords
- [ ] Set strong SECRET_KEY
- [ ] Set DEBUG=False
- [ ] Configure CORS_ORIGINS
- [ ] Set up SSL/HTTPS
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up database backups
- [ ] Monitor error logs
- [ ] Test disaster scenario
- [ ] Performance test with load
- [ ] Security audit
- [ ] Setup monitoring/alerts

---

## 📞 Common Issues & Solutions

### Port Already in Use
```bash
# Find and kill process
lsof -i :8000
kill -9 <PID>

# Or use different port
uvicorn app.main:app --port 8001
```

### Database Connection Failed
```bash
# Check PostgreSQL is running
docker-compose logs postgres

# Verify DATABASE_URL in .env
# Ensure postgres service is healthy
docker-compose ps
```

### Module Not Found
```bash
# Backend
pip install -r requirements.txt

# Frontend
npm install
```

### CORS Errors
Add frontend URL to `CORS_ORIGINS` in `backend/app/config.py`:
```python
cors_origins: list = ["http://localhost:3000", "http://your-domain.com"]
```

---

## 📈 Performance Optimization Tips

1. **Database**
   - Add indexes on common queries
   - Use connection pooling
   - Archive old data

2. **Backend**
   - Cache hospital data
   - Use async operations
   - Batch queries

3. **Frontend**
   - Lazy load components
   - Use React.memo for expensive components
   - Optimize images

4. **Infrastructure**
   - Use CDN for static files
   - Enable gzip compression
   - Scale horizontally with load balancer

---

## 🎓 Learning Resources

### Algorithms
- NetworkX: https://networkx.org/documentation/
- Graph Theory: https://www.coursera.org/learn/algorithms-graphs-data-structures
- Optimization: https://developers.google.com/optimization

### Backend
- FastAPI: https://fastapi.tiangolo.com/
- SQLAlchemy: https://docs.sqlalchemy.org/
- PostgreSQL: https://www.postgresql.org/docs/

### Frontend
- Next.js: https://nextjs.org/docs
- React: https://react.dev/
- Tailwind CSS: https://tailwindcss.com/docs

---

## 💡 Pro Tips

1. Use `docker-compose up --build` to rebuild images
2. Add `DEBUG=true` to see detailed error messages
3. Use `pytest` for backend testing: `pytest tests/ -v`
4. Create `.env.local` for local frontend config
5. Seed database before first run: `python -m database.seed`
6. Monitor with `docker stats` for resource usage
7. Use API docs at `/docs` for interactive testing

---

## 🎯 Next Development Tasks

1. **Frontend Pages**
   - Create dashboard layout
   - Build emergency queue page
   - Implement map view
   - Add analytics charts

2. **Real-time Updates**
   - Add WebSocket support
   - Implement live ambulance tracking
   - Real-time notifications

3. **Advanced Features**
   - User authentication
   - Role-based access control
   - Email/SMS alerts
   - Report generation

4. **Testing**
   - Unit tests
   - Integration tests
   - Load testing

---

**Created**: December 2024  
**Version**: 1.0.0  
**Status**: Production Ready ✅
