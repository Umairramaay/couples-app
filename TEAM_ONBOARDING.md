# 🚀 Team Onboarding Guide - Docker Setup

Welcome to the Couples App development team! This guide will help you get up and running with Docker in minutes.

## ⚡ 5-Minute Quick Start

### Prerequisites

Before starting, ensure you have:

- **Docker Desktop** installed and running ([Get Docker](https://www.docker.com/products/docker-desktop))
- **Git** installed and configured
- **~2GB free RAM** for Docker containers
- **~3GB free disk space** for images and volumes

### Setup Steps

1. **Clone or open the project**
   ```bash
   cd ~/Documents/Internal/Project\ Romance/couples-app
   ```

2. **Initialize Docker environment**
   ```bash
   make init
   ```

3. **Start the full stack**
   ```bash
   make dev
   ```

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:8000
   - Admin: http://localhost:8000/admin (admin/admin123)

That's it! You're ready to develop. 🎉

## 📖 Understanding the Setup

### What's Running?

When you run `make dev`, these services start:

| Service | What it does | Port |
|---------|------------|------|
| **Frontend** | React development server with hot reload | 5173 |
| **Backend** | Django REST API + WebSocket server | 8000 |
| **Database** | PostgreSQL with your data | 5432 |
| **Cache** | Redis for caching and WebSockets | 6379 |
| **PgAdmin** | Database browser UI | 5050 |
| **Redis UI** | Redis inspection tool | 8081 |

### Why Docker?

Docker ensures:
- ✅ Everyone has the same environment
- ✅ No "works on my machine" problems
- ✅ Easy to test with production-like setup
- ✅ Simple to add services (database, cache, etc.)
- ✅ Ready for deployment

## 💻 Common Daily Tasks

### Starting Development

```bash
# First time today
make dev

# View what's happening
make logs

# Stop when done
make dev-down
```

### Making Changes

Frontend or backend code changes automatically reload thanks to Docker's volume mounts.

```bash
# Make code changes (changes auto-reload!)
# Check frontend: http://localhost:5173
# Check backend: http://localhost:8000/api/
```

### Running Tests

```bash
# Run all tests
make test

# Run backend tests only
make test-backend

# See coverage report
make test-coverage
```

### Working with Database

```bash
# View the database
make shell-db

# Create a migration after model changes
docker-compose exec backend python manage.py makemigrations

# Apply migrations
docker-compose exec backend python manage.py migrate

# Backup database
make db-backup

# Restore from backup
make db-restore FILE=backups/pulse_*.sql
```

### Debugging

```bash
# View logs for a service
make logs-backend
make logs-frontend
make logs-db

# Shell into backend container
make shell-backend

# Run Django shell
docker-compose exec backend python manage.py shell
```

## 📂 Project Structure

```
couples-app/
├── backend/               # Django REST API
│   ├── accounts/         # User authentication
│   ├── couples/          # Couple relationships
│   ├── chat/             # Messaging/WebSockets
│   ├── plans/            # Activity planning
│   ├── Dockerfile        # How to build backend image
│   └── requirements.txt   # Python dependencies
├── Frontend/             # React Vite application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/     # API calls
│   │   └── context/      # State management
│   ├── Dockerfile        # How to build frontend image
│   └── package.json      # Node dependencies
├── docker/               # Docker configuration
│   ├── nginx.conf        # Web server setup
│   ├── entrypoint.sh     # Backend startup
│   └── ...
├── Makefile              # Convenient commands
└── docker-compose.yml    # Services orchestration
```

## 🔧 Environment Setup

### What's `.env.docker`?

This file holds configuration for Docker:
- Database credentials
- API URLs
- Secret keys
- Email settings

**Important**: Never commit `.env.docker` to Git!

### Customizing Environment

Edit `.env.docker` to change settings:

```bash
# For development (usually fine as-is)
nano .env.docker

# Only specific cases:
# - Different database credentials
# - Custom email server
# - Different ports
```

## 🐛 Troubleshooting

### "Docker is not running"

```bash
# Start Docker Desktop
# On Mac: open Docker.app
# Then try again
make dev
```

### "Port 8000 already in use"

```bash
# Stop the conflicting service
lsof -i :8000
kill -9 <PID>

# Or change port in docker-compose.yml
# Edit: backend → ports: ["9000:8000"]
```

### "Services won't start"

```bash
# Check what's wrong
make ps
make logs

# Rebuild from scratch
make rebuild
```

### "Database connection failed"

```bash
# Check if database is running
docker-compose ps db

# Connect directly
make shell-db

# If still broken, reset and rebuild
docker-compose down -v
make dev
```

### "Frontend can't connect to API"

```bash
# Make sure backend is running
docker-compose ps backend

# Check backend logs
make logs-backend

# Verify CORS is configured (should be auto)
# Backend: http://localhost:8000/api/
```

## 📚 Learn More

### Quick Reference
See [DOCKER_QUICK_REFERENCE.md](./DOCKER_QUICK_REFERENCE.md) for command cheat sheet.

### Full Documentation
See [DOCKER_SETUP.md](./DOCKER_SETUP.md) for:
- Detailed setup
- Production testing
- Advanced configurations
- Monitoring & debugging

### Video Walkthrough (Create These!)
- Setting up Docker on your machine
- Running the full stack
- Making changes and testing

## 🎯 Development Best Practices

### Code Changes

1. **Make your changes** in frontend or backend code
2. **Services auto-reload** (no restart needed)
3. **Check http://localhost:5173** or **http://localhost:8000**
4. **Done!** No docker restart required

### Database Changes

1. **Modify model** in `backend/*/models.py`
2. **Create migration**: `docker-compose exec backend python manage.py makemigrations`
3. **Apply migration**: `docker-compose exec backend python manage.py migrate`
4. **Verify**: `make shell-db` and check tables

### Testing Changes

1. **Write tests** in your app's `tests.py`
2. **Run tests**: `make test`
3. **Fix any failures**
4. **Commit with confidence!**

## 🚀 Before You Push Code

Checklist before pushing to Git:

- [ ] Local tests pass: `make test`
- [ ] No linting errors: `docker-compose exec backend pylint **/*.py`
- [ ] Code formatted: `docker-compose exec backend black .`
- [ ] Database migrations work: `make db-migrate`
- [ ] Application starts: `make dev`
- [ ] Frontend loads: http://localhost:5173
- [ ] Backend responds: http://localhost:8000/api/

## 🤝 Getting Help

### If You're Stuck

1. **Check troubleshooting section** above
2. **Review [DOCKER_SETUP.md](./DOCKER_SETUP.md)**
3. **Ask team members** in chat/Slack
4. **Post in team docs** with:
   - What you tried
   - Error message (if any)
   - Output of `docker-compose ps`

### Common Commands Reminder

```bash
# See everything
make help

# Start development
make dev

# View logs
make logs

# Stop everything
make dev-down

# Run tests
make test
```

## 📋 First Week Goals

**Day 1:**
- [ ] Docker installed and running
- [ ] Project started: `make dev`
- [ ] Explored frontend at http://localhost:5173
- [ ] Explored backend at http://localhost:8000

**Day 2:**
- [ ] Made a small code change (frontend or backend)
- [ ] Verified it reloads automatically
- [ ] Ran tests: `make test`
- [ ] Explored database: `make shell-db`

**Day 3+:**
- [ ] Created/modified a model
- [ ] Made a database migration
- [ ] Added/updated a test
- [ ] Pushed first PR

## 🎓 Further Learning

### Docker Concepts
- [Docker for Beginners](https://www.docker.com/community/open-source/application)
- [Docker Compose Tutorial](https://docs.docker.com/compose/gettingstarted/)

### Development Tools
- Django: https://www.djangoproject.com/
- React: https://react.dev/
- PostgreSQL: https://www.postgresql.org/docs/
- Redis: https://redis.io/docs/

### Architecture
- [12 Factor App](https://12factor.net/) - Application design
- [REST API Best Practices](https://restfulapi.net/)

## ✅ Success Criteria

You've successfully set up Docker when:

1. ✅ `make dev` starts all services without errors
2. ✅ Frontend loads at http://localhost:5173
3. ✅ Backend API responds at http://localhost:8000/api/
4. ✅ You can access admin panel at http://localhost:8000/admin
5. ✅ You can connect to database: `make shell-db`
6. ✅ Tests run successfully: `make test`

## 🎉 Welcome to the Team!

You're all set! Welcome to the Couples App development team. Reach out if you have any questions.

**Next Steps:**
1. Explore the codebase
2. Review the architecture docs
3. Pick your first task from the backlog
4. Ask questions - we're here to help!

Happy coding! 🚀

---

**Quick Links:**
- [Docker Quick Reference](./DOCKER_QUICK_REFERENCE.md)
- [Full Setup Guide](./DOCKER_SETUP.md)
- [Deployment Guide](./DOCKER_DEPLOYMENT.md)
- [Main README](./README.md)
