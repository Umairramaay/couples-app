# 🐳 Couples App - Docker Setup Complete

Professional Docker configuration for the Couples App full-stack application with production-ready setup.

## ✨ What's Included

### 🎯 Core Features

✅ **Full Stack Orchestration**
- Django/Python Backend (REST API + WebSocket support)
- React/TypeScript Frontend (Vite development server)
- PostgreSQL Database with auto-initialization
- Redis Cache & Message Broker
- Nginx Reverse Proxy for production-like routing

✅ **Development Excellence**
- Hot reload for frontend and backend changes
- Automatic database migrations on startup
- PgAdmin for database management (http://localhost:5050)
- Redis Commander for cache inspection (http://localhost:8081)
- Comprehensive logging and debugging tools

✅ **Production Ready**
- Multi-stage Docker builds (dev/prod optimization)
- Security hardening (non-root users, capability dropping, read-only filesystems)
- Health checks for all services
- Resource limits and constraints
- SSL/TLS configuration
- Performance optimization (gzip, caching, compression)

✅ **Testing & Quality**
- Pytest integration for backend testing
- Database test isolation with separate `pulse_test` database
- Code coverage reporting
- Security scanning (Bandit, pylint)
- GitHub Actions CI/CD workflows

✅ **Team Collaboration**
- Consistent environment across all developers
- `.env.example` for environment setup
- Makefile for convenient commands
- Comprehensive documentation
- Docker Compose override patterns

## 🚀 Quick Start

### 1. Initial Setup (First Time Only)

```bash
# Navigate to project root
cd ~/Documents/Internal/Project\ Romance/couples-app

# Run setup
make init

# Customize environment (optional)
nano .env.docker
```

### 2. Start Development

```bash
# Start full stack
make dev

# View logs
make logs
```

### 3. Access Services

| Service | URL | Login |
|---------|-----|-------|
| Frontend | http://localhost:5173 | — |
| Backend | http://localhost:8000/api | — |
| Admin | http://localhost:8000/admin | admin / admin123 |
| Database | http://localhost:5050 | admin@example.com / admin |
| Redis | http://localhost:8081 | — |

### 4. Common Tasks

```bash
# Run tests
make test

# View database
make shell-db

# Shell into container
make shell-backend

# Backup database
make db-backup

# Stop everything
make dev-down
```

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [DOCKER_QUICK_REFERENCE.md](./DOCKER_QUICK_REFERENCE.md) | Common commands at a glance |
| [DOCKER_SETUP.md](./DOCKER_SETUP.md) | Comprehensive setup and usage guide |
| [DOCKER_DEPLOYMENT.md](./DOCKER_DEPLOYMENT.md) | Production deployment procedures |

## 🏗️ Project Structure

```
couples-app/
├── docker/                          # Docker configuration files
│   ├── entrypoint.sh               # Backend startup script
│   ├── frontend-entrypoint.sh      # Frontend startup script
│   ├── nginx.conf                  # Nginx reverse proxy config
│   ├── nginx.frontend.conf         # Frontend Nginx config
│   ├── init-db.sql                 # Database initialization
│   └── ...
├── backend/
│   ├── Dockerfile                  # Multi-stage backend build
│   ├── .dockerignore               # Docker build ignore patterns
│   ├── requirements.txt            # Python dependencies
│   ├── manage.py                   # Django management
│   ├── pulse/                      # Django settings
│   └── ...
├── Frontend/
│   ├── Dockerfile                  # Multi-stage frontend build
│   ├── .dockerignore               # Docker build ignore patterns
│   ├── package.json                # Node dependencies
│   ├── vite.config.ts              # Vite configuration
│   └── ...
├── docker-compose.yml              # Main compose file
├── docker-compose.override.yml     # Development additions
├── docker-compose.prod.yml         # Production settings
├── docker-compose.test.yml         # Testing configuration
├── docker-compose.security.yml     # Security hardening
├── .env.example                    # Environment template
├── .env.docker                     # Development environment
├── Makefile                        # Convenient commands
├── DOCKER_SETUP.md                 # Full documentation
├── DOCKER_DEPLOYMENT.md            # Deployment guide
├── DOCKER_QUICK_REFERENCE.md       # Quick commands
└── .github/
    └── workflows/
        └── docker-build.yml        # CI/CD pipeline
```

## 🎯 Key Services

### Backend Container (`couples-backend`)
- **Image**: Python 3.11 slim
- **Port**: 8000 (Daphne ASGI server)
- **Framework**: Django 4.2 + DRF
- **WebSocket**: Channels support via Redis
- **Health Check**: HTTP endpoint at `/health/`

### Frontend Container (`couples-frontend`)
- **Image**: Node.js 20 Alpine
- **Port**: 5173 (Vite dev server)
- **Framework**: React 19 + TypeScript + Vite
- **Build**: Optimized production build

### Database Container (`couples-db`)
- **Image**: PostgreSQL 16 Alpine
- **Port**: 5432
- **Features**: UUID extension, test database auto-creation
- **Data**: Persisted in `postgres_data` volume

### Redis Container (`couples-redis`)
- **Image**: Redis 7 Alpine
- **Port**: 6379
- **Auth**: Password protected
- **Persistence**: AOF enabled for data durability

### Nginx Container (`couples-nginx`)
- **Image**: Nginx Alpine
- **Port**: 80 (HTTP), 443 (HTTPS ready)
- **Role**: Reverse proxy, static file serving
- **Config**: Production-grade with gzip, caching

## 🔐 Security Features

- Non-root user execution
- Dropped capabilities (principle of least privilege)
- Read-only root filesystems where possible
- Security headers in Nginx (X-Frame-Options, etc.)
- CSRF and CORS protection
- Password-protected Redis
- SSL/TLS ready configuration
- Network isolation (custom bridge network)

## 🧪 Testing & Quality

### Run Tests

```bash
# All tests
make test

# Backend tests only
make test-backend

# With coverage report
make test-coverage

# Specific test file
docker-compose exec backend pytest path/to/test_file.py -v
```

### Code Quality

```bash
# Run linting
docker-compose exec backend pylint **/*.py

# Format code
docker-compose exec backend black .

# Security scan
docker-compose exec backend bandit -r . -ll
```

## 📊 Monitoring & Debugging

### View Logs

```bash
# All services
make logs

# Specific service
make logs-backend
make logs-frontend
make logs-db
make logs-redis

# Follow in real-time
docker-compose logs -f backend

# Last N lines
docker-compose logs --tail=50 backend
```

### System Health

```bash
# Container status
make ps

# Resource usage
docker stats

# Full health check
make health
```

### Database Inspection

```bash
# Connect to PostgreSQL
make shell-db

# View tables
\dt

# Query data
SELECT * FROM accounts_user;

# Exit
\q
```

## 🚢 Production Deployment

### Before Deployment

1. **Review**: Check [DOCKER_DEPLOYMENT.md](./DOCKER_DEPLOYMENT.md)
2. **Test**: Run `make test` and verify all tests pass
3. **Backup**: Create database backup with `make db-backup`
4. **Environment**: Update `.env.docker` with production values
5. **Security**: Ensure SSL certificates are available

### Deploy

```bash
# Option 1: Using docker-compose
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Option 2: Using make command
make prod

# Verify deployment
make health
```

### Post-Deployment

- ✅ Check service status: `docker-compose ps`
- ✅ Verify endpoints responding
- ✅ Review logs: `docker-compose logs`
- ✅ Test database connectivity
- ✅ Confirm backups created

## 🔄 Common Workflows

### Development Workflow

```bash
# 1. Start services
make dev

# 2. Make changes to code (hot reload enabled)

# 3. Run tests as needed
make test

# 4. View logs
make logs-backend

# 5. Stop when done
make dev-down
```

### Database Management

```bash
# Create migration
docker-compose exec backend python manage.py makemigrations

# Apply migrations
docker-compose exec backend python manage.py migrate

# Backup
make db-backup

# Restore
make db-restore FILE=backups/pulse_20240302_120000.sql
```

### Debugging

```bash
# Python shell with Django
docker-compose exec backend python manage.py shell

# Access database directly
make shell-db

# View container logs
docker-compose logs -f backend

# Inspect running processes
docker-compose top backend
```

## 📋 Environment Variables

Key variables in `.env.docker`:

```bash
ENVIRONMENT=development                    # or production
DEBUG=True                                 # or False for production
SECRET_KEY=your-secret-key                 # Change in production!
POSTGRES_DB=pulse                          # Database name
POSTGRES_USER=pulse                        # Database user
POSTGRES_PASSWORD=pulse                    # Database password
REDIS_PASSWORD=redispass                   # Redis password
ALLOWED_HOSTS=localhost,127.0.0.1         # Add production domains
CORS_ALLOWED_ORIGINS=...                   # Allowed frontend origins
```

See `.env.example` for complete list.

## 🐛 Troubleshooting

### Services Won't Start

```bash
# Check status and logs
make ps
make logs

# Rebuild from scratch
make rebuild
```

### Port Conflicts

```bash
# Check what's using the port
lsof -i :8000

# Kill process or change docker-compose port mapping
```

### Database Issues

```bash
# Check database health
docker-compose exec db pg_isready

# Connect and inspect
make shell-db
```

### Memory/Resource Issues

```bash
# Monitor resource usage
docker stats

# Increase resource limits in docker-compose.yml
# Restart services
docker-compose restart
```

See [DOCKER_SETUP.md](./DOCKER_SETUP.md) for more troubleshooting.

## 📞 Support & Resources

- **Documentation**: See [DOCKER_SETUP.md](./DOCKER_SETUP.md)
- **Quick Commands**: See [DOCKER_QUICK_REFERENCE.md](./DOCKER_QUICK_REFERENCE.md)
- **Deployment**: See [DOCKER_DEPLOYMENT.md](./DOCKER_DEPLOYMENT.md)
- **Docker Docs**: https://docs.docker.com/
- **Docker Compose**: https://docs.docker.com/compose/

## ✅ Validation Checklist

After setup, verify:

- [ ] All services running: `make ps`
- [ ] Frontend loads: http://localhost:5173
- [ ] Backend API works: http://localhost:8000/api/
- [ ] Admin accessible: http://localhost:8000/admin
- [ ] Database connected: `make shell-db`
- [ ] Tests pass: `make test`
- [ ] Nginx proxy working: http://localhost
- [ ] Health checks passing

## 🎓 Learning Resources

### Docker
- [Docker Official Documentation](https://docs.docker.com/)
- [Docker Compose Guide](https://docs.docker.com/compose/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)

### Django
- [Django Deployment Checklist](https://docs.djangoproject.com/en/4.2/howto/deployment/checklist/)
- [Django with Docker](https://docs.djangoproject.com/en/4.2/howto/deployment/wsgi/uwsgi/)

### Production
- [12 Factor App](https://12factor.net/)
- [Container Security](https://docs.docker.com/engine/security/)

## 🤝 Contributing

When making changes:

1. Update `.env.example` if adding new variables
2. Document changes in relevant docs
3. Test with `make test`
4. Update this README if significant changes

## 📝 License & Notes

- This setup is tailored for the Couples App project
- Modify docker-compose files as needed for your environment
- Always backup before major changes
- Test in development before deploying to production

---

**Ready to get started?** Run `make init` then `make dev` to launch the full stack!

For detailed information, see [DOCKER_SETUP.md](./DOCKER_SETUP.md).
