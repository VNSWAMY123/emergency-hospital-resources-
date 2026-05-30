# Hospital Resource Optimization System - Deployment Guide

## Prerequisites

### System Requirements
- Python 3.9+
- Node.js 18+
- PostgreSQL 12+
- Docker & Docker Compose (optional)
- 4GB RAM minimum
- 2GB disk space

### Required Services
- PostgreSQL database
- Redis (optional, for caching)

---

## Local Development Setup

### 1. Clone Repository
```bash
git clone <repo-url>
cd hospital-resources
```

### 2. Backend Setup

#### Create Python Virtual Environment
```bash
cd backend
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

#### Install Dependencies
```bash
pip install -r requirements.txt
```

#### Configure Environment Variables
```bash
cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL=postgresql://user:password@localhost:5432/hospital_resources
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
ENVIRONMENT=development
```

#### Setup PostgreSQL Database
```bash
# Create database
createdb hospital_resources

# Or use psql
psql -U postgres
CREATE DATABASE hospital_resources;
```

#### Initialize Database
```bash
python -c "from app.database.connection import init_db; import asyncio; asyncio.run(init_db())"
```

Or using the run script:
```bash
python run.py
```

The database will be initialized on first run.

#### Run Backend Server
```bash
python run.py
```

Server will start at `http://localhost:8000`

API Documentation: `http://localhost:8000/docs`

### 3. Frontend Setup

#### Install Dependencies
```bash
cd frontend
npm install
```

#### Configure Environment Variables
Create `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

#### Run Development Server
```bash
npm run dev
```

Frontend will be available at `http://localhost:3000`

---

## Docker Setup

### Using Docker Compose

#### Create docker-compose.yml
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: hospital_resources
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    command: python run.py
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql://user:password@postgres:5432/hospital_resources
      ENVIRONMENT: development
    depends_on:
      - postgres
    volumes:
      - ./backend:/app

  frontend:
    build: ./frontend
    command: npm run dev
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:8000/api/v1
    depends_on:
      - backend

volumes:
  postgres_data:
```

#### Run with Docker Compose
```bash
docker-compose up
```

---

## Production Deployment

### 1. Environment Setup

#### Set Production Environment Variables
```
ENVIRONMENT=production
DEBUG=False
SECRET_KEY=<generate-strong-secret-key>
DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/hospital_resources
```

### 2. Backend Deployment

#### Using Gunicorn
```bash
pip install gunicorn

# Run with Gunicorn
gunicorn --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000 app.main:app
```

#### Using Nginx (Reverse Proxy)
```nginx
upstream backend {
    server localhost:8000;
}

server {
    listen 80;
    server_name your-domain.com;

    location /api/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        proxy_pass http://frontend:3000;
    }
}
```

### 3. Frontend Deployment

#### Build for Production
```bash
npm run build
npm start
```

#### Or Deploy to Vercel
```bash
npm install -g vercel
vercel
```

#### Or Deploy to AWS/GCP
Use respective CLI tools and configure environment variables.

### 4. Database Backups

#### Automatic Backups
```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump hospital_resources | gzip > backup_${DATE}.sql.gz
```

#### Restore from Backup
```bash
gunzip -c backup_20241220_103000.sql.gz | psql hospital_resources
```

---

## Testing

### Backend Tests
```bash
cd backend
pytest tests/ -v
```

### Frontend Tests
```bash
cd frontend
npm run test
```

---

## Monitoring

### Health Checks
```bash
curl http://localhost:8000/health
```

### Logs
```bash
# Backend logs
tail -f backend/logs/app.log

# Frontend logs (browser console)
```

### Database Monitoring
```bash
psql hospital_resources
SELECT * FROM emergencies ORDER BY created_at DESC LIMIT 10;
```

---

## Scaling Considerations

### Horizontal Scaling
1. Run multiple backend instances behind load balancer
2. Use managed database (RDS, Cloud SQL)
3. Cache frequently accessed data (Redis)
4. CDN for static frontend assets

### Vertical Scaling
1. Increase server RAM
2. Optimize database queries
3. Add database indexing
4. Implement connection pooling

### Optimization Tips
1. Enable compression in Nginx
2. Use connection pooling (pgbouncer)
3. Cache API responses
4. Implement rate limiting
5. Use CDN for assets

---

## Troubleshooting

### Database Connection Issues
```
ERROR: could not translate host name "postgres" to address
```
**Solution**: Ensure PostgreSQL is running and DATABASE_URL is correct

### Port Already in Use
```
Address already in use
```
**Solution**: Kill process on port or change port in config

### Missing Dependencies
```
ModuleNotFoundError: No module named 'fastapi'
```
**Solution**: Run `pip install -r requirements.txt`

### CORS Issues
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution**: Add frontend URL to CORS_ORIGINS in backend config

---

## Security Checklist

- [ ] Change default passwords
- [ ] Set strong SECRET_KEY
- [ ] Enable HTTPS in production
- [ ] Set DEBUG=False
- [ ] Use environment variables for secrets
- [ ] Implement rate limiting
- [ ] Add authentication/authorization
- [ ] Validate all inputs
- [ ] Use CSRF protection
- [ ] Keep dependencies updated
- [ ] Regular security audits
- [ ] Backup database regularly

---

## Performance Benchmarks

### Load Testing
```bash
# Using Apache Bench
ab -n 1000 -c 100 http://localhost:8000/health

# Using Apache JMeter
jmeter -n -t test_plan.jmx
```

### Expected Performance
- Dashboard stats endpoint: < 100ms
- Emergency creation: < 500ms
- Hospital resources: < 200ms
- List endpoints: < 300ms

---

## Maintenance

### Regular Tasks
- Monitor disk space
- Check database size
- Review error logs
- Update dependencies
- Backup data
- Test disaster recovery

### Update Procedure
```bash
# Backend
cd backend
git pull
pip install -r requirements.txt
python -m pytest tests/
systemctl restart backend

# Frontend
cd frontend
git pull
npm install
npm run build
systemctl restart frontend
```
