# Docker Configuration Guide - Unified System

## Overview

This project uses a **single unified `docker-compose.yml`** that automatically adapts to different environments based on the `ENVIRONMENT` variable in your `.env` file.

**No more juggling multiple docker-compose files!**

- ✅ One `docker-compose.yml` for all environments
- ✅ Configuration driven by `.env` file
- ✅ Automatic target switching (development/production)
- ✅ Resource limits configurable per environment
- ✅ Volume mounting toggled automatically

## Quick Start

### Development Environment (Default)

```bash
# 1. Create .env from template
cp .env.example .env

# 2. Build images
docker-compose build

# 3. Start services
docker-compose up -d

# 4. Check logs
docker-compose logs -f backend
```

**Services running:**
- PostgreSQL: `localhost:5433`
- Django API: `http://localhost:8000/api/`
- React Frontend: `http://localhost:5173`
- PgAdmin: `http://localhost:5050` (for database management)

### Production Environment

```bash
# 1. Create production .env
cp .env.production.example .env

# 2. Edit .env with your production values:
# - Set SECRET_KEY to a generated value
# - Set database credentials
# - Set domain names
# - Set secure passwords

# 3. Build with production target
docker-compose build

# 4. Start services
docker-compose up -d
```

## Environment Switching

The `docker-compose.yml` automatically detects the environment from the `.env` file:

### Development (ENVIRONMENT=development)

```env
ENVIRONMENT=development
DEBUG=True
BACKEND_VOLUMES=./backend:/app
FRONTEND_VOLUMES=./Frontend:/app:cached,/app/node_modules
BACKEND_COMMAND=... runserver 0.0.0.0:8000
FRONTEND_COMMAND=npm run dev -- --host 0.0.0.0
```

**Features:**
- ✅ Code volumes mounted for hot reload
- ✅ Django runserver with auto-reload
- ✅ npm dev server with hot module replacement
- ✅ PgAdmin included for DB management
- ✅ Full debugging capabilities

### Production (ENVIRONMENT=production)

```env
ENVIRONMENT=production
DEBUG=False
BACKEND_VOLUMES=                          # Empty - no volumes
FRONTEND_VOLUMES=                         # Empty - no volumes
BACKEND_COMMAND=... gunicorn ...          # Production WSGI server
FRONTEND_COMMAND=npm run build && npm start
```

**Features:**
- ✅ No code volumes (security)
- ✅ Gunicorn with multiple workers
- ✅ Built React optimized bundle
- ✅ Resource limits applied
- ✅ PgAdmin disabled
- ✅ Always restart policy

## Configuration Files

### `.env` (Local Development)

Your local development configuration. **Never commit to git.**

```env
ENVIRONMENT=development
DEBUG=True
DB_ENGINE=django.db.backends.sqlite3
DB_NAME=db.sqlite3
```

### `.env.example`

Template for developers to create their `.env`. **Committed to git.**

```env
ENVIRONMENT=development
DEBUG=True
# [configuration template]
```

### `.env.production.example`

Template for production deployment. **Committed to git.**

```env
ENVIRONMENT=production
DEBUG=False
# [production configuration]
```

## Service Configuration via .env

All services are configured through environment variables:

| Variable | Purpose | Dev | Prod |
|----------|---------|-----|------|
| `ENVIRONMENT` | Environment mode | development | production |
| `DEBUG` | Django debug mode | True | False |
| `BACKEND_PORT` | Backend exposed port | 8000 | 8000 |
| `FRONTEND_PORT` | Frontend exposed port | 5173 | 3000 |
| `RESTART_POLICY` | Container restart | unless-stopped | always |
| `BACKEND_VOLUMES` | Code mounting | ./backend:/app | empty |
| `FRONTEND_VOLUMES` | Code mounting | ./Frontend:/app | empty |
| `BACKEND_COMMAND` | Backend startup | runserver | gunicorn |
| `FRONTEND_COMMAND` | Frontend startup | dev server | npm start |

### Resource Limits

Configure CPU and memory for each service:

```env
# Database
DB_CPUS_LIMIT=2
DB_MEMORY_LIMIT=1G
DB_CPUS_RESERVE=1
DB_MEMORY_RESERVE=512M

# Backend
BACKEND_CPUS_LIMIT=2
BACKEND_MEMORY_LIMIT=1G
BACKEND_CPUS_RESERVE=1
BACKEND_MEMORY_RESERVE=512M

# Frontend
FRONTEND_CPUS_LIMIT=1
FRONTEND_MEMORY_LIMIT=512M
FRONTEND_CPUS_RESERVE=0.5
FRONTEND_MEMORY_RESERVE=256M
```

Adjust based on your deployment resources:
- **Development**: Use conservative limits
- **Production**: Scale up based on expected load

## Common Commands

### Start Services

```bash
# Development (default)
docker-compose up -d

# Production
ENVIRONMENT=production docker-compose up -d

# With verbose output
docker-compose up
```

### Stop Services

```bash
# Stop all services
docker-compose stop

# Stop specific service
docker-compose stop backend

# Remove containers
docker-compose down

# Remove volumes too (careful with production!)
docker-compose down -v
```

### View Logs

```bash
# All services
docker-compose logs

# Follow logs
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail 100
```

### Execute Commands

```bash
# Run Django migrations
docker-compose exec backend python manage.py migrate

# Create Django superuser
docker-compose exec backend python manage.py createsuperuser

# Access backend shell
docker-compose exec backend python manage.py shell

# Run tests
docker-compose exec backend python manage.py test

# Access database
docker-compose exec db psql -U couples_user -d couples_db
```

### Database Management

```bash
# Access PgAdmin (development only)
# Open browser to http://localhost:5050
# Login with admin@example.com / admin

# Direct database access
docker-compose exec db psql -U couples_user -d couples_db

# Backup database
docker-compose exec db pg_dump -U couples_user couples_db > backup.sql

# Restore database
docker-compose exec -T db psql -U couples_user couples_db < backup.sql
```

### Rebuild Images

```bash
# Build all images
docker-compose build

# Rebuild specific image
docker-compose build backend

# Build without cache
docker-compose build --no-cache
```

## File Structure

### Removed (Consolidated)

The following files are **no longer used**:
- ❌ `docker-compose.override.yml`
- ❌ `docker-compose.prod.yml`
- ❌ `docker-compose.test.yml`
- ❌ `docker-compose.security.yml`
- ❌ `backend/docker-compose.yml`

**Why?** All their functionality is now in the single `docker-compose.yml` controlled by environment variables.

### Structure

```
couples-app/
├── docker-compose.yml          # Unified configuration (ENV-driven)
├── .env                        # Development config (NOT in git)
├── .env.example                # Dev template (in git)
├── .env.production.example     # Prod template (in git)
├── Dockerfile (root)           # Not used, ignore
├── backend/
│   ├── Dockerfile             # Uses target: ${ENVIRONMENT}
│   ├── requirements.txt
│   └── ...
├── Frontend/
│   ├── Dockerfile             # Uses target: ${ENVIRONMENT}
│   └── ...
└── docker/
    ├── entrypoint.sh          # Single entrypoint for all envs
    └── ...
```

## Troubleshooting

### Port Already in Use

```bash
# Find what's using port 8000
lsof -i :8000

# Use different port in .env
BACKEND_PORT=8001

# Rebuild and restart
docker-compose up -d
```

### Database Connection Error

```bash
# Check database logs
docker-compose logs db

# Verify database is healthy
docker-compose ps

# Restart database
docker-compose restart db
```

### Container Won't Start

```bash
# Check logs
docker-compose logs backend

# Rebuild without cache
docker-compose build --no-cache backend

# Remove volume and restart
docker-compose down -v
docker-compose up -d
```

### Out of Disk Space

```bash
# Clean up unused images
docker image prune -a

# Remove unused volumes
docker volume prune

# Full system cleanup
docker system prune -a
```

## Migration from Multiple Compose Files

If you were using multiple compose files before:

**Old way (still works):**
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up
```

**New way (simpler):**
```bash
# Edit .env, change ENVIRONMENT=production
docker-compose up
```

## Production Deployment Checklist

- [ ] Copy `.env.production.example` to `.env`
- [ ] Generate secure SECRET_KEY
- [ ] Update database credentials
- [ ] Set domain names in ALLOWED_HOSTS and CORS_ALLOWED_ORIGINS
- [ ] Set secure passwords for superuser and database
- [ ] Increase resource limits for production workload
- [ ] Configure SSL certificates (Nginx/Let's Encrypt)
- [ ] Setup backups for PostgreSQL
- [ ] Configure monitoring/logging
- [ ] Test deployment on staging first
- [ ] Verify all services start without errors
- [ ] Check logs after deployment

## Features

- ✅ Single unified `docker-compose.yml`
- ✅ Automatic environment detection from `.env`
- ✅ Development target with hot reload
- ✅ Production target with Gunicorn
- ✅ Resource limits configurable per environment
- ✅ PgAdmin for database management (dev only)
- ✅ All configuration via environment variables
- ✅ Easy production deployment
- ✅ Clear separation of dev/prod settings
- ✅ Backward compatible with previous setup

## See Also

- [README_MVP.md](../README_MVP.md) - Main project documentation
- [.env.example](.env.example) - Development configuration template
- [.env.production.example](.env.production.example) - Production configuration template
