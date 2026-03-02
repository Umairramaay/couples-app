# Docker Quick Start Guide - Couples App

## ✅ Your Docker Environment is Now Running!

All services are containerized and running locally. Here's everything you need to know:

---

## 🎯 What's Running

| Service | URL | Purpose |
|---------|-----|---------|
| **Frontend** | http://localhost:5173 | React app with hot reload |
| **Backend API** | http://localhost:8000 | Django REST API |
| **Django Admin** | http://localhost:8000/admin | Admin panel (login required) |
| **Database** | localhost:5433 | PostgreSQL (port 5433) |
| **Redis** | localhost:6379 | Cache & message broker |
| **PgAdmin** | http://localhost:5050 | Database GUI |
| **Redis Commander** | http://localhost:8081 | Redis GUI |

---

## 🚀 Getting Started

### Prerequisites
- Docker Desktop installed and running
- Terminal/command line access

### Start the Full Stack
```bash
# Navigate to project directory
cd /Users/umair/Documents/Internal/Project\ Romance/couples-app

# Start all services
docker-compose up -d

# View live logs
docker-compose logs -f
```

### Stop Everything
```bash
docker-compose down
```

### Rebuild Everything (if you change code)
```bash
docker-compose down
docker-compose up -d --build
```

---

## 🔧 Common Tasks

### View Logs
```bash
# All services
docker-compose logs

# Specific service
docker-compose logs -f backend    # Backend logs (live)
docker-compose logs -f frontend   # Frontend logs (live)
docker-compose logs -f db         # Database logs

# Last 50 lines
docker-compose logs --tail=50
```

### Access Services

#### Backend Django Shell
```bash
docker-compose exec backend python manage.py shell
```

#### Database Command Line
```bash
docker-compose exec db psql -U pulse -d pulse
```

#### Frontend Container Shell
```bash
docker-compose exec frontend sh
```

### Run Migrations
```bash
docker-compose exec backend python manage.py migrate
```

### Create Superuser
```bash
docker-compose exec backend python manage.py createsuperuser
```

### Run Tests
```bash
# Backend tests
docker-compose exec backend python manage.py test

# Frontend tests
docker-compose exec frontend npm test
```

---

## 📝 Important Files

### Configuration Files
- `.env.docker` - Environment variables for Docker
- `docker-compose.yml` - Main service definitions
- `docker-compose.override.yml` - Development overrides
- `backend/Dockerfile` - Backend container image
- `Frontend/Dockerfile` - Frontend container image

### Database
- `backend/db.sqlite3` - Local development database (not used in Docker)
- PostgreSQL data persisted in `postgres_data` volume

### Logs
Check `docker-compose logs` for debugging issues

---

## 🐛 Troubleshooting

### Backend keeps restarting?
**Problem**: Container exits after `collectstatic`
**Solution**: Already fixed! We skip `collectstatic` in development.

### Frontend shows "This site can't be reached"?
**Problem**: Frontend wasn't running Vite dev server
**Solution**: Already fixed! Frontend now runs with `npm run dev`

### Can't connect to database?
**Problem**: Port 5432 already in use
**Solution**: Database now runs on port **5433** (external) → 5432 (internal)

```bash
# Connect to DB on port 5433
psql -h localhost -p 5433 -U pulse -d pulse
```

### Containers won't start?
```bash
# Full reset
docker-compose down -v  # Remove all data
docker-compose up -d --build
```

---

## 📊 Database Access

### Via PgAdmin (GUI)
1. Go to http://localhost:5050
2. Login: admin@example.com / admin
3. Add new server with:
   - Host: `db`
   - Port: `5432`
   - Database: `pulse`
   - Username: `pulse`
   - Password: `pulse`

### Via Command Line
```bash
# Inside container
docker-compose exec db psql -U pulse -d pulse

# From your computer (port 5433)
psql -h localhost -p 5433 -U pulse -d pulse
```

---

## 🌐 Network Configuration

All containers communicate via `couples-network`:
- Backend → Database: `db:5432` (internal)
- Backend → Redis: `redis:6379` (internal)
- Frontend → Backend: `http://backend:8000/api` (internal)
- Your computer → Services: localhost:PORT

---

## 📦 Volumes (Persistent Data)

Data that persists between restarts:
- **postgres_data**: PostgreSQL database files
- **redis_data**: Redis persistence file
- **backend_static**: Static files for production (skipped in dev)

---

## ✨ Development Workflow

1. **Code Changes**: 
   - Frontend: Changes auto-reload at http://localhost:5173
   - Backend: Changes require container restart or use auto-reload middleware

2. **New Dependencies**:
   - Add to `backend/requirements.txt` or `Frontend/package.json`
   - Rebuild: `docker-compose up -d --build`

3. **Database Schema Changes**:
   ```bash
   docker-compose exec backend python manage.py makemigrations
   docker-compose exec backend python manage.py migrate
   ```

4. **Testing Changes Locally**:
   - Frontend: http://localhost:5173
   - API: http://localhost:8000/api/
   - Admin: http://localhost:8000/admin

---

## 🔐 Security Notes

- `.env.docker` contains development credentials only
- Production requires separate `.env.production`
- Default admin password: `admin` (change in production!)
- CORS enabled for localhost (restrict in production)

---

## 📚 More Information

- **Frontend Setup**: See `Frontend/SETUP.md`
- **Backend Setup**: See `backend/README.md`
- **API Integration**: See `Frontend/API_INTEGRATION.md`
- **Authentication**: See `Frontend/AUTHENTICATION_SETUP.md`

---

## 🆘 Need Help?

Check these in order:
1. `docker-compose logs` for error messages
2. Container health status: `docker-compose ps`
3. Port conflicts: `lsof -i :8000` (backend) or `:5173` (frontend)
4. Reset everything: `docker-compose down -v && docker-compose up -d --build`

---

## ✅ Verified Working

- ✅ Backend running on http://localhost:8000
- ✅ Frontend running on http://localhost:5173 with hot reload
- ✅ Database accessible on localhost:5433
- ✅ Redis running for caching
- ✅ All containers healthy and communicating
- ✅ Nginx reverse proxy configured
- ✅ Static files configuration fixed

**You're all set to start developing! 🎉**
