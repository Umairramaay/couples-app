# Deployment Architecture Guide

## Overview

Your project has two deployment scenarios, each with its own configuration:

| Scenario | Tool | Usage | Services |
|----------|------|-------|----------|
| **Local Development** | `docker-compose.yml` | `docker-compose up -d` | Backend + Frontend + PostgreSQL + PgAdmin |
| **Production (Railway)** | `backend/Dockerfile` | Push to GitHub → Railway auto-deploys | Backend only |

## 1. Local Development (docker-compose)

### Setup

```bash
# Start all services locally
docker-compose up -d

# With database management UI
docker-compose --profile dev up -d
```

### Services Running

| Service | URL | Purpose |
|---------|-----|---------|
| Backend | `http://localhost:8000` | Django API |
| Frontend | `http://localhost:5173` | React app |
| PostgreSQL | `localhost:5433` | Database |
| PgAdmin | `http://localhost:5050` | DB management (dev only) |

### docker-compose.yml Structure

```yaml
services:
  db: PostgreSQL database (port 5433)
  backend: Django app with hot-reload (port 8000)
  frontend: React dev server (port 5173)
  pgadmin: Database UI (port 5050) - dev only
```

**Key Features:**
- ✓ Hot reload for code changes
- ✓ Volume mounts for live editing
- ✓ Network isolation (couples-network)
- ✓ Resource limits configured
- ✓ Health checks on database
- ✓ Environment from `.env` file

## 2. Railway Production Deployment

### Architecture

```
Your GitHub Repo
    ↓
    ├─ backend/Dockerfile (production build)
    ├─ .env variables (SECRET_KEY, DEBUG=False, etc)
    └─ railway.json (build config)

    ↓ (pushed to GitHub)

Railway Cloud Platform
    ├─ Builds backend/Dockerfile → production stage
    ├─ Uses 50G free PostgreSQL (auto-provisioned)
    ├─ Runs entrypoint.sh (migrations + static files)
    └─ Starts Gunicorn server
```

### Deployment Files

**1. `backend/Dockerfile`** (Multi-stage builds)
```dockerfile
FROM python:3.11-slim as production  # Production stage
  - Non-root user (appuser)
  - Gunicorn server
  - Entrypoint script for migrations
  - Health checks
  - Static file collection
```

**2. `backend/docker/entrypoint.sh`** (Startup script)
```bash
- Runs migrations
- Collects static files
- Creates superuser if needed
- Starts Gunicorn
```

**3. `railway.json`** (Railway config)
```json
{
  "build": {
    "dockerfile": "backend/Dockerfile",
    "buildArgs": {
      "environment": "production"
    }
  }
}
```

### How Railway Deployment Works

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Deploy to Railway"
   git push origin main
   ```

2. **Railway Auto-Deploys**
   - Detects `railway.json`
   - Builds `backend/Dockerfile` → production stage
   - Runs `entrypoint.sh`:
     - Migrations applied ✓
     - Static files collected ✓
     - Superuser created ✓
   - Starts Gunicorn on `$PORT` (Railway provides this)

3. **App is Live**
   - API available at `https://[project-id].railway.app`
   - PostgreSQL managed by Railway
   - SSL/TLS automatic
   - Logs visible in Railway dashboard

### Environment Variables for Railway

Set in Railway dashboard:

```
DEBUG=False                                    # Production mode
SECRET_KEY=[generate-strong-key]              # Keep this SECRET!
ALLOWED_HOSTS=*.railway.app,your-domain.com
CORS_ALLOWED_ORIGINS=https://your-frontend.com
DATABASE_URL=[auto-provided]                  # Railway PostgreSQL
```

## File Structure

```
couples-app/
├── docker-compose.yml              # Local dev: all services
├── backend/
│   ├── Dockerfile                  # Production: multi-stage build
│   ├── requirements.txt            # Python dependencies
│   ├── manage.py
│   ├── pulse/
│   │   ├── settings.py             # Django settings (Railway-ready)
│   │   ├── wsgi.py
│   │   └── asgi.py
│   └── docker/
│       └── entrypoint.sh           # Production startup script
├── Frontend/
│   ├── Dockerfile                  # Frontend build
│   └── docker-compose config
├── railway.json                    # Railway deployment config
├── .env                            # Local environment
└── .env.railway                    # Railway environment template
```

## Workflow Summary

### During Development
```bash
# Terminal 1: Start local environment
docker-compose up -d

# Terminal 2: Develop and code
# Changes hot-reload in browser

# Access:
# - Backend: http://localhost:8000
# - Frontend: http://localhost:5173
# - Database: localhost:5433 (or pgadmin http://localhost:5050)
```

### Deploying to Production
```bash
# Push changes to GitHub
git add .
git commit -m "Feature: add love letters"
git push origin main

# Railway automatically:
# 1. Builds backend/Dockerfile (production stage)
# 2. Runs migrations via entrypoint.sh
# 3. Starts Gunicorn server
# 4. Your app is live at https://[project].railway.app
```

## Key Differences: Local vs Production

| Aspect | Local (docker-compose) | Production (Railway) |
|--------|----------------------|----------------------|
| **Python Version** | 3.11 | 3.11 |
| **App Server** | Django runserver | Gunicorn |
| **Database** | PostgreSQL (local) | PostgreSQL (Railway-managed) |
| **Frontend** | npm dev server | Separate deployment |
| **Debug Mode** | True | False |
| **SSL/TLS** | No | Yes (automatic) |
| **Static Files** | Auto-served | WhiteNoise + compression |
| **User** | root | appuser (non-root) |
| **Port** | 8000 | $PORT (Railway provides) |

## Troubleshooting

### Local Docker Issues

**Compose won't start:**
```bash
docker-compose down -v  # Remove volumes
docker-compose up -d    # Start fresh
```

**Migrations failed locally:**
```bash
docker-compose exec backend python manage.py migrate
```

**Database connection error:**
```bash
docker-compose logs db   # Check PostgreSQL logs
```

### Railway Deployment Issues

**Build failed:**
- Check Railway build logs
- Verify `SECRET_KEY` is set
- Ensure `backend/Dockerfile` exists

**App won't start:**
- Check deployment logs in Railway dashboard
- Verify environment variables are set
- Check if migrations are running

**Database connection error:**
- Verify `DATABASE_URL` is auto-provided by Railway
- Check SSL requirements in `settings.py`

## Next Steps

1. **Test locally:**
   ```bash
   docker-compose up -d
   ```

2. **Push to GitHub:**
   ```bash
   git push origin main
   ```

3. **Watch Railway deploy:**
   - Go to Railway dashboard
   - See real-time build logs
   - Get your live URL

4. **Test production:**
   - `GET https://[your-url]/api/couples/me/`
   - `https://[your-url]/admin/`

## Documentation Links

- **Local Development:** See `docker-compose.yml`
- **Railway Deployment:** See `RAILWAY_DEPLOYMENT.md`
- **Django Settings:** See `backend/pulse/settings.py`
- **Backend Dockerfile:** See `backend/Dockerfile`
