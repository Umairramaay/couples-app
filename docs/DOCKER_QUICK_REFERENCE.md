# Docker Quick Reference

Quick commands for common Docker tasks. For detailed documentation, see [DOCKER_SETUP.md](./DOCKER_SETUP.md).

## ⚡ Quick Start

```bash
# First time setup
make init

# Start development environment
make dev

# Stop environment
make dev-down
```

## 🚀 Common Commands

### Development

| Command | Purpose |
|---------|---------|
| `make dev` | Start development environment |
| `make dev-build` | Rebuild images for development |
| `make logs` | View all logs |
| `make logs-backend` | View backend logs only |
| `make ps` | Show running containers |

### Testing

| Command | Purpose |
|---------|---------|
| `make test` | Run all tests |
| `make test-backend` | Run backend tests |
| `make test-coverage` | Run tests with coverage report |

### Database

| Command | Purpose |
|---------|---------|
| `make shell-db` | Connect to PostgreSQL |
| `make db-migrate` | Run migrations |
| `make db-backup` | Backup database |
| `make db-restore FILE=path/to/backup.sql` | Restore database |

### Shell Access

| Command | Purpose |
|---------|---------|
| `make shell-backend` | Shell into backend container |
| `make shell-frontend` | Shell into frontend container |
| `make redis-cli` | Connect to Redis CLI |

### Cleanup

| Command | Purpose |
|---------|---------|
| `make clean` | Remove all containers and volumes |
| `make rebuild` | Rebuild from scratch |
| `make docker-clean` | Clean Docker system |

## 📍 Access Points

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:5173 | React development |
| Backend API | http://localhost:8000 | Django REST API |
| Admin | http://localhost:8000/admin | Django admin (admin/admin123) |
| Nginx | http://localhost | Production-like proxy |
| PgAdmin | http://localhost:5050 | Database management (admin@example.com/admin) |
| Redis Commander | http://localhost:8081 | Redis inspection |

## 🐛 Troubleshooting

### Containers won't start
```bash
# Check status
make ps

# View logs
make logs

# Rebuild from scratch
make rebuild
```

### Port conflicts
```bash
# Check what's using a port
lsof -i :8000

# Or modify docker-compose.yml ports section
```

### Database issues
```bash
# Connect to database
make shell-db

# Create backup
make db-backup

# View migrations
make shell-backend
python manage.py showmigrations
```

## 📊 Production

Start production environment:
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

Or use convenience command:
```bash
make prod
```

## ✅ Health Check

```bash
# Check all services
make health

# Manual checks
docker-compose ps
curl http://localhost:8000/health/
redis-cli -a redispass ping
```

## 📝 Environment Setup

1. Copy template:
   ```bash
   cp .env.example .env.docker
   ```

2. Edit `.env.docker` with your values

3. Services load environment automatically

## 🔧 Docker Compose Files

- `docker-compose.yml` - Base configuration
- `docker-compose.override.yml` - Development additions (auto-loaded)
- `docker-compose.prod.yml` - Production settings (use with `-f` flag)
- `docker-compose.test.yml` - Testing configuration

## 🤝 Team Guidelines

1. **Environment**: Don't commit `.env.docker`, share `.env.example`
2. **Images**: Build locally for development
3. **Volumes**: Data persists in Docker volumes between runs
4. **Ports**: Document port changes to team

## 📚 Learn More

- Full setup: [DOCKER_SETUP.md](./DOCKER_SETUP.md)
- Docker docs: https://docs.docker.com/
- Docker Compose: https://docs.docker.com/compose/

---

For detailed troubleshooting and advanced usage, see [DOCKER_SETUP.md](./DOCKER_SETUP.md).
