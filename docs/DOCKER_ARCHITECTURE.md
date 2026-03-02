# 🏗️ Docker Architecture Overview

Visual guide to the Couples App Docker infrastructure and service interactions.

## 📐 System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Local Development                           │
│                      (Docker Compose Network)                       │
│                                                                     │
│  ┌────────────────┐        ┌────────────────┐                      │
│  │   Frontend     │        │    Backend     │                      │
│  │   Container    │        │   Container    │                      │
│  │ (Node.js 20)   │        │ (Python 3.11)  │                      │
│  │ Port: 5173     │        │ Port: 8000     │                      │
│  │ Vite Dev       │        │ Daphne ASGI    │                      │
│  │ Hot Reload ✓   │        │                │                      │
│  └────────┬───────┘        └────────┬───────┘                      │
│           │                         │                              │
│           │      ┌──────────────────┤                              │
│           │      │                  │                              │
│           ▼      ▼                  ▼                              │
│  ┌─────────────────────────────────────────┐                       │
│  │    Nginx Reverse Proxy Container        │                       │
│  │         (Nginx Alpine)                  │                       │
│  │  Port: 80 (HTTP), 443 (HTTPS ready)     │                       │
│  │                                         │                       │
│  │  Routes:                                │                       │
│  │  / ──────────────> Frontend (5173)      │                       │
│  │  /api/ ──────────> Backend (8000)       │                       │
│  │  /admin/ ────────> Backend (8000)       │                       │
│  │  /static/ ──────> Volume Mount          │                       │
│  └─────────────────────────────────────────┘                       │
│           │                                                        │
│           ▼                                                        │
│  ┌─────────────────────────────────────────┐                       │
│  │         Docker Bridge Network            │                       │
│  │  (couples-network - service discovery)   │                       │
│  └─────────────────────────────────────────┘                       │
│           │                                                        │
│           ├─────────────────┬────────────────┬──────────────┐      │
│           ▼                 ▼                ▼              ▼      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────┐    │
│  │  PostgreSQL  │  │    Redis     │  │  PgAdmin     │  │CLI │    │
│  │     DB       │  │   Cache      │  │  Browser     │  │Cmds│    │
│  │ Port: 5432   │  │ Port: 6379   │  │ Port: 5050   │  │    │    │
│  │              │  │              │  │              │  │Exec│    │
│  │ Volume:      │  │ Volume:      │  │ Volume:      │  │    │    │
│  │ postgres_    │  │ redis_data   │  │ pgadmin_data │  │    │    │
│  │ data         │  │              │  │              │  │    │    │
│  └──────────────┘  └──────────────┘  └──────────────┘  └────┘    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
                                │
                                │ (Development Only)
                                ▼
                    ┌──────────────────────┐
                    │ Redis Commander      │
                    │ Port: 8081           │
                    │ (Cache Inspection)   │
                    └──────────────────────┘
```

## 🔄 Service Communication Flow

```
User Browser
    │
    ├─────────────────┬─────────────────┐
    ▼                 ▼                 ▼
  Frontend      Backend API      Django Admin
    │                 │                 │
    └─────────────────┼─────────────────┘
                      │
                      ▼
                  Nginx Proxy (80/443)
                      │
                ┌─────┴─────┐
                ▼           ▼
            Frontend      Backend
            (5173)        (8000)
                │           │
                │           ├────────┬────────┐
                │           ▼        ▼        ▼
                │       Database  Redis   WebSocket
                │       (5432)   (6379)   Channels
                │           │       │
                └───────────┴───────┘
```

## 📦 Container Details

### Frontend Container
```
couples-frontend
├── Node.js 20 Alpine
├── Port: 5173 (Vite dev server)
├── Volumes:
│   ├── ./Frontend:/app (source code - live reload)
│   └── /app/node_modules (dependencies)
├── Environment:
│   ├── NODE_ENV (development/production)
│   └── VITE_API_URL
└── Health Check: HTTP port 5173
```

### Backend Container
```
couples-backend
├── Python 3.11 Slim
├── Port: 8000 (Daphne ASGI)
├── Volumes:
│   ├── ./backend:/app (source code - auto-reload)
│   └── backend_static:/app/staticfiles
├── Environment:
│   ├── DEBUG
│   ├── POSTGRES_* (database connection)
│   ├── REDIS_* (cache connection)
│   ├── SECRET_KEY
│   ├── ALLOWED_HOSTS
│   └── CORS_ALLOWED_ORIGINS
├── Services:
│   ├── REST API (/api/)
│   ├── Django Admin (/admin/)
│   ├── WebSocket (via Channels + Redis)
│   └── Health Check (/health/)
└── Entrypoint: entrypoint.sh
    ├── Wait for PostgreSQL
    ├── Wait for Redis
    ├── Run migrations
    ├── Collect static files
    ├── Create dev superuser (if DEBUG=True)
    └── Start Daphne server
```

### Database Container
```
couples-db
├── PostgreSQL 16 Alpine
├── Port: 5432
├── Volumes:
│   ├── postgres_data:/var/lib/postgresql/data (persistence)
│   └── ./docker/init-db.sql (initialization)
├── Environment:
│   ├── POSTGRES_DB (pulse)
│   ├── POSTGRES_USER (pulse)
│   └── POSTGRES_PASSWORD
├── Features:
│   ├── UUID extension
│   ├── pg_trgm extension
│   ├── Automatic test database creation
│   └── Health check: pg_isready
└── Auto-created Databases:
    ├── pulse (production)
    └── pulse_test (testing)
```

### Redis Container
```
couples-redis
├── Redis 7 Alpine
├── Port: 6379
├── Volume:
│   └── redis_data:/data (persistence)
├── Features:
│   ├── Password authentication
│   ├── AOF persistence (appendonly yes)
│   ├── LRU eviction policy
│   └── Health check: PING
├── Usage:
│   ├── WebSocket Channel Layer
│   ├── Session caching
│   └── Rate limiting
└── Commands:
    └── redis-cli (with password)
```

### Nginx Container
```
couples-nginx
├── Nginx Alpine
├── Ports: 80, 443
├── Config:
│   ├── ./docker/nginx.conf (main config)
│   └── ./docker/nginx.frontend.conf (frontend SPA)
├── Volumes:
│   ├── ./docker/nginx.conf (read-only)
│   ├── ./docker/ssl (read-only, for HTTPS)
│   └── backend_static:/app/staticfiles (static files)
├── Features:
│   ├── Gzip compression
│   ├── Security headers
│   ├── Caching directives
│   ├── WebSocket support (for Channels)
│   ├── SPA fallback routing
│   └── Health check: HTTP 200
└── Routing:
    ├── /         ──> Frontend (5173)
    ├── /api/     ──> Backend (8000)
    ├── /admin/   ──> Backend (8000)
    ├── /static/  ──> Volume
    └── /media/   ──> Volume
```

## 📊 Volume Mounts

```
Host Machine                    Container
─────────────                    ─────────

./backend/                 ──>   /app (source code)
./Frontend/                ──>   /app (source code)
backend_static/            ──>   /app/staticfiles
postgres_data/             ──>   /var/lib/postgresql/data
redis_data/                ──>   /data
./docker/nginx.conf        ──>   /etc/nginx/nginx.conf
./docker/ssl/              ──>   /etc/nginx/ssl/
```

## 🔐 Network Isolation

```
┌─────────────────────────────────────────┐
│     couples-network (Custom Bridge)     │
│                                         │
│  Service Discovery (DNS):               │
│  ├── backend:8000                       │
│  ├── frontend:5173                      │
│  ├── db:5432                            │
│  ├── redis:6379                         │
│  └── nginx:80                           │
│                                         │
│  Isolation:                             │
│  ├── Services cannot access host        │
│  ├── Host can access via mapped ports   │
│  └── Services communicate via names     │
└─────────────────────────────────────────┘
```

## 🚀 Deployment Architecture

### Development (`docker-compose.yml`)

```
Frontend (Vite Dev Server)
↓
Backend (Daphne ASGI)
↓
Database (PostgreSQL)
Redis (Cache)
Nginx (Proxy)
PgAdmin (DB Browser)
Redis Commander (Cache Inspector)
```

### Production (`docker-compose.prod.yml`)

```
Frontend (Nginx - Built React)
↓
Backend (Gunicorn - Production WSGI)
↓
Database (PostgreSQL - Production settings)
Redis (Cache - Production settings)
Nginx (Reverse Proxy - Production config)

With:
- Resource limits (CPU/Memory)
- Restart policies
- Security hardening
- Health checks
- Optimized builds
```

## 🧪 Testing Architecture

```
Test Runner Container
    ↓
Pytest (Python Test Framework)
    ↓
    ├── Unit Tests
    ├── Integration Tests
    ├── Database Tests (pulse_test)
    └── Coverage Report
    ↓
Exit Code (0 = Success, 1 = Failure)
```

## 📈 Data Flow

### Request Flow (Frontend → Backend)

```
1. Browser Request
   ↓
2. Nginx (Listen 80)
   ├─ If /api/* → proxy to Backend (8000)
   ├─ If /admin/* → proxy to Backend (8000)
   ├─ If /static/* → serve from volume
   └─ Else → serve Frontend (SPA)
   ↓
3. Backend (Django + DRF)
   ├─ Authentication (JWT)
   ├─ Business Logic
   ├─ Database Queries
   └─ Cache Operations (Redis)
   ↓
4. Response
   ├─ JSON (API)
   ├─ HTML (Admin)
   └─ Static Files
   ↓
5. Client Browser
```

### WebSocket Flow (Real-time Communication)

```
1. Browser (ws:// or wss://)
   ↓
2. Nginx (WebSocket Upgrade)
   ↓
3. Backend Channels
   ├─ Accept connection
   ├─ Store in Redis Layer
   └─ Route messages via Redis
   ↓
4. Redis Channel Layer
   └─ Broadcast to connected clients
   ↓
5. Connected Clients
   └─ Receive message
```

## 🔄 Environment Variables

```
Application Configuration
    ↓
.env.docker (Environment File)
    ↓
docker-compose.yml (Reads .env)
    ↓
Container Environment
    ├── Backend Container
    ├── Frontend Container
    ├── Database Container
    └── Redis Container
```

## 📊 Multi-Stage Build Strategy

### Backend Build
```
Stage 1: Development
└── Full Python environment with dev tools

Stage 2: Production
├── Stripped Python environment
├── Non-root user
├── Read-only filesystem
└── Production dependencies only
```

### Frontend Build
```
Stage 1: Build
└── Node.js build environment
    └── npm install
    └── npm run build
    └── dist/ output

Stage 2: Development
└── Vite dev server with hot reload

Stage 3: Production
└── Nginx serving optimized dist/
```

## 🎯 Service Health Checks

```
PostgreSQL: pg_isready
    │
    ├─ Every 10s
    ├─ Timeout: 5s
    └─ Fail after 5 retries
    ↓
Redis: redis-cli PING
    │
    ├─ Every 10s
    ├─ Timeout: 5s
    └─ Fail after 5 retries
    ↓
Backend: HTTP /health/
    │
    ├─ Every 30s
    ├─ Timeout: 10s
    └─ Fail after 3 retries
    ↓
Frontend: HTTP :5173
    │
    ├─ Every 30s
    ├─ Timeout: 10s
    └─ Fail after 3 retries
```

## 🔐 Security Layers

```
1. Network Layer
   └── Isolated custom bridge network
   
2. Container Layer
   ├── Non-root users
   ├── Dropped capabilities
   ├── Read-only filesystems
   └── Resource limits
   
3. Application Layer
   ├── CORS validation
   ├── CSRF protection
   ├── JWT authentication
   └── Password hashing
   
4. Database Layer
   ├── User authentication
   ├── Connection pooling
   └── Query parameterization
   
5. Transport Layer
   ├── SSL/TLS ready (Nginx)
   ├── Security headers
   └── Secure cookies
```

---

For more details, see [DOCKER_SETUP.md](./DOCKER_SETUP.md) or [README_DOCKER.md](./README_DOCKER.md)
