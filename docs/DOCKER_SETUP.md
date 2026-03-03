# Docker Setup Guide - Couples App

Complete Docker setup for running the full stack (Backend, Frontend, Database, Redis) with production-like testing capabilities.

## 📋 Overview

This Docker setup provides:
- ✅ **Consistent development environment** across team members
- ✅ **Full stack orchestration** (Backend, Frontend, PostgreSQL, Redis, Nginx)
- ✅ **Production-like testing** in local development
- ✅ **Multi-stage builds** for optimized production images
- ✅ **Automated migrations** and database setup
- ✅ **Hot reload** for development
- ✅ **Reverse proxy** with Nginx for realistic routing
- ✅ **Health checks** for all services

## 📦 Services

| Service | Image | Port | Purpose |
|---------|-------|------|---------|
| **backend** | Python 3.11 | 8000 | Django/Daphne API server |
| **frontend** | Node.js 20 | 5173 | Vite development server |
| **db** | PostgreSQL 16 | 5432 | Primary database |
| **redis** | Redis 7 | 6379 | Caching & WebSocket broker |
| **nginx** | Nginx Alpine | 80/443 | Reverse proxy & load balancer |

## 🚀 Quick Start

### Prerequisites
- Docker Desktop installed and running
- Docker Compose 2.0+
- 2GB RAM available (minimum)
- Ports 80, 5173, 8000, 5432, 6379 available (or modify docker-compose.yml)

### 1. Initial Setup

```bash
# Clone or navigate to project root
cd ~/Documents/Internal/Project Romance/couples-app

# Create environment file
cp .env.example .env.docker
# Edit .env.docker with your configuration

# Make entrypoint scripts executable
chmod +x docker/entrypoint.sh
chmod +x docker/frontend-entrypoint.sh
```

### 2. Start the Full Stack

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### 3. Access Services

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:5173 | React application |
| Backend API | http://localhost:8000 | Django API |
| Django Admin | http://localhost:8000/admin | Admin panel (admin/admin123) |
| Nginx Proxy | http://localhost | Production-like routing |
| PgAdmin | http://localhost:5050 | Database management |
| Redis | localhost:6379 | Cache/Message broker |

### 4. Common Commands

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v

# Rebuild a specific service
docker-compose up -d --build backend

# Execute command in running container
docker-compose exec backend python manage.py shell

# View database
docker-compose exec db psql -U pulse -d pulse

# Check service status
docker-compose ps

# View service logs
docker-compose logs -f backend
```

## 🛠️ Development Workflow

### Backend Development

```bash
# Shells into backend container
docker-compose exec backend bash

# Run migrations
docker-compose exec backend python manage.py migrate

# Create superuser
docker-compose exec backend python manage.py createsuperuser

# Run Django shell
docker-compose exec backend python manage.py shell

# Run tests
docker-compose exec backend pytest

# View logs
docker-compose logs -f backend
```

### Frontend Development

```bash
# Install new package
docker-compose exec frontend npm install axios

# Check logs
docker-compose logs -f frontend

# Clean node_modules and reinstall
docker-compose down
rm -rf Frontend/node_modules
docker-compose up --build frontend
```

### Database Management

```bash
# Connect to PostgreSQL
docker-compose exec db psql -U pulse -d pulse

# Backup database
docker-compose exec db pg_dump -U pulse -d pulse > backup.sql

# Restore database
docker-compose exec db psql -U pulse -d pulse < backup.sql

# View database size
docker-compose exec db psql -U pulse -c "\l+"
```

## 🧪 Production-Like Testing

### 1. Use Production Builds Locally

```bash
# Modify docker-compose.yml to use production stage
# Change backend service build context to:
services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
      target: production  # Add this line

# Rebuild and test
docker-compose down -v
docker-compose up --build
```

### 2. Test through Nginx Proxy

Access services through Nginx reverse proxy:
- Frontend: http://localhost (served by Nginx)
- API: http://localhost/api/ (proxied to backend)
- Static: http://localhost/static/ (served from volume)
- Admin: http://localhost/admin/ (proxied to backend)

This simulates production environment routing.

### 3. Performance Testing

```bash
# Monitor resource usage
docker stats

# Load test API endpoint
docker-compose exec backend pip install locust
docker-compose exec backend locust -f locustfile.py

# Check memory/CPU limits in docker-compose.yml
```

### 4. Security Testing

```bash
# Verify non-root user in production build
docker-compose exec backend whoami

# Check for exposed secrets
docker inspect couples-backend | grep -i secret

# Scan images for vulnerabilities
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy image couples-backend:latest
```

## 📊 Database Testing

### Automated Test Database

PostgreSQL automatically creates a test database `pulse_test` for automated testing:

```bash
# Run tests with Django's test database
docker-compose exec backend python manage.py test

# Run pytest
docker-compose exec backend pytest
```

### Manual Testing

```bash
# Connect to test database
docker-compose exec db psql -U pulse -d pulse_test

# Run specific migrations on test db
docker-compose exec backend python manage.py migrate --database=pulse_test
```

## 🌐 Nginx Reverse Proxy Configuration

The Nginx service provides production-like routing:

- `/api/` → Django backend (with WebSocket support for channels)
- `/admin/` → Django admin interface
- `/static/` → Static files
- `/media/` → User media uploads
- `/` → Frontend React application

### Modify Nginx Config

Edit `docker/nginx.conf` to:
- Add custom headers
- Configure SSL/TLS
- Adjust proxy timeouts
- Add rate limiting
- Configure caching

## 📦 Deployment Preparation

### 1. Environment Variables

Update `.env.docker` with production values:
```bash
ENVIRONMENT=production
DEBUG=False
SECRET_KEY=<generate-secure-key>
ALLOWED_HOSTS=yourdomain.com
```

### 2. Database Backup

```bash
# Backup before deployment
docker-compose exec db pg_dump -U pulse -d pulse > pre-deployment-backup.sql
```

### 3. Image Registry

```bash
# Tag images for registry
docker tag couples-backend:latest registry.example.com/couples-backend:latest

# Push to registry
docker push registry.example.com/couples-backend:latest
```

### 4. Production Checklist

- [ ] SECRET_KEY is secure and unique
- [ ] DEBUG=False in production
- [ ] ALLOWED_HOSTS configured correctly
- [ ] SSL/TLS certificates obtained and configured
- [ ] Database backups enabled
- [ ] Health checks passing
- [ ] Resource limits set in docker-compose
- [ ] Logs aggregation configured
- [ ] Monitoring alerts enabled
- [ ] Security headers configured in Nginx

## 🐛 Troubleshooting

### Services won't start

```bash
# Check service status
docker-compose ps

# View error logs
docker-compose logs backend

# Verify ports are available
lsof -i :8000
lsof -i :5173
lsof -i :5432

# Clear and restart
docker-compose down -v
docker-compose up --build
```

### Database connection errors

```bash
# Check if PostgreSQL is healthy
docker-compose exec db pg_isready

# Verify environment variables
docker-compose exec backend env | grep POSTGRES

# Check database exists
docker-compose exec db psql -U pulse -l
```

### Frontend can't connect to API

```bash
# Check Nginx routing
docker-compose exec nginx nginx -t

# Verify backend is running
docker-compose exec backend curl http://localhost:8000/api/

# Check CORS configuration
docker-compose exec backend grep CORS pulse/settings.py
```

### Redis connection issues

```bash
# Test Redis connection
docker-compose exec redis redis-cli ping

# Check Redis password
docker-compose exec redis redis-cli -a redispass ping
```

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Reference](https://docs.docker.com/compose/compose-file/)
- [Django Deployment Checklist](https://docs.djangoproject.com/en/4.2/howto/deployment/checklist/)
- [Nginx Configuration Guide](https://nginx.org/en/docs/)

## 🤝 Team Collaboration

### Sharing Environment

1. Commit all Docker files to version control
2. Share `.env.example` (never commit `.env.docker`)
3. Team members copy and customize `.env.docker`
4. Document any additional setup steps

### Common Issues

| Issue | Solution |
|-------|----------|
| Port already in use | Modify port in docker-compose.yml or kill process |
| Volume permission errors | Run `sudo chown $USER:$USER volumes/` |
| Out of memory | Increase Docker Desktop memory allocation |
| Network issues | Ensure Docker network is created: `docker network inspect couples-network` |

## ✅ Validation Checklist

After setup, verify:

- [ ] All services are running: `docker-compose ps`
- [ ] Frontend loads: http://localhost:5173
- [ ] Backend API responds: `curl http://localhost:8000/api/`
- [ ] Admin login works: http://localhost:8000/admin (admin/admin123)
- [ ] Database migrations completed: `docker-compose logs backend | grep migrate`
- [ ] Nginx proxy working: http://localhost redirects to frontend
- [ ] Redis is accessible: `docker-compose exec redis redis-cli ping`
- [ ] Health checks passing: `docker-compose ps` shows "healthy"

## 📝 Notes

- Development mode uses SQLite in memory for faster iteration
- Production builds use PostgreSQL only
- All containers have health checks for automated recovery
- Volumes persist data between container restarts
- Network isolation: containers communicate only via service names
- Logs are aggregated and accessible via `docker-compose logs`

---

For issues or questions, check the troubleshooting section or consult the team documentation.
