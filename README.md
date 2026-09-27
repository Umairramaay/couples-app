# Couples App - Full Stack

A modern full-stack application for couples built with Django REST Framework (backend) and React (frontend), fully containerized with Docker.

## 🚀 Quick Start

### Prerequisites
- Docker Desktop installed and running
- Git

### Start the Application

```bash
# Clone and navigate to project
cd couples-app

# Start all services with docker-compose
docker-compose up -d

# Frontend: http://localhost:3001
# Backend: http://localhost:8001
# Admin: http://localhost:8001/admin (admin/qwerty@1122)
```

### Stop Everything
```bash
docker-compose down
```

## 📁 Project Structure

```
couples-app/
├── Makefile                          # Commands for common tasks
├── docker-compose.yml                # Main service orchestration
├── docker-compose.override.yml       # Development overrides
├── docker-compose.prod.yml           # Production configuration
├── docker-compose.*.yml              # Additional configurations
│
├── docs/                             # Root documentation
│   ├── DOCKER_QUICK_START.md         # Docker quick guide
│   ├── DOCKER_SETUP.md               # Docker setup details
│   ├── DOCKER_ARCHITECTURE.md        # System architecture
│   ├── TEAM_ONBOARDING.md            # Team onboarding guide
│   └── ... other docker docs
│
├── backend/                          # Django REST API
│   ├── Dockerfile                    # Backend container image
│   ├── requirements.txt              # Python dependencies
│   ├── manage.py                     # Django management
│   ├── docs/                         # Backend documentation
│   │   ├── README.md                 # Backend setup
│   │   └── CLAUDE_BACKEND_INTEGRATION.md
│   ├── pulse/                        # Main Django project
│   ├── accounts/                     # User authentication
│   ├── couples/                      # Couples management
│   ├── plans/                        # Plans/goals management
│   ├── chat/                         # WebSocket chat
│   └── ...
│
├── Frontend/                         # React + TypeScript app
│   ├── Dockerfile                    # Frontend container image
│   ├── package.json                  # Node dependencies
│   ├── vite.config.ts                # Vite configuration
│   ├── tsconfig.json                 # TypeScript config
│   ├── docs/                         # Frontend documentation
│   │   ├── README.md                 # Frontend setup
│   │   ├── START_HERE.md             # Getting started
│   │   ├── API_INTEGRATION.md        # API integration guide
│   │   ├── AUTHENTICATION_SETUP.md   # Auth setup
│   │   └── ... other frontend docs
│   ├── src/
│   │   ├── pages/                    # Page components
│   │   ├── components/               # Reusable components
│   │   ├── services/                 # API services
│   │   ├── hooks/                    # Custom hooks
│   │   └── context/                  # Context providers
│   └── public/                       # Static assets
│
└── docker/                           # Docker configuration files
    ├── nginx.conf                    # Nginx configuration
    ├── entrypoint.sh                 # Backend entrypoint
    └── init-db.sql                   # Database initialization
```

## 📚 Documentation

Documentation is organized by section for easy navigation:

### **Root Docs** - `/docs`
General setup, deployment, and infrastructure docs:
- [Docker Quick Start](docs/DOCKER_QUICK_START.md) - Get started with Docker (START HERE)
- [Docker Setup](docs/DOCKER_SETUP.md) - Detailed Docker configuration
- [Docker Architecture](docs/DOCKER_ARCHITECTURE.md) - System design
- [Deployment Guide](docs/DOCKER_DEPLOYMENT.md) - Deploy to production
- [Team Onboarding](docs/TEAM_ONBOARDING.md) - Onboard new team members

### **Backend Docs** - `/backend/docs`
Django backend specific documentation:
- [Backend README](backend/docs/README.md) - Backend setup and API
- [Backend Integration](backend/docs/CLAUDE_BACKEND_INTEGRATION.md) - AI integration notes

### **Frontend Docs** - `/Frontend/docs`
React frontend specific documentation:
- [Start Here](Frontend/docs/START_HERE.md) - Frontend getting started
- [Frontend README](Frontend/docs/README.md) - Frontend setup
- [API Integration](Frontend/docs/API_INTEGRATION.md) - How to call backend APIs
- [Authentication Setup](Frontend/docs/AUTHENTICATION_SETUP.md) - Auth configuration
- [Project Structure](Frontend/docs/PROJECT_STRUCTURE.md) - Frontend code organization

## 🛠️ Development

### Using Makefile Commands

```bash
# View all available commands
make help

# Common commands:
make dev              # Start development environment
make build            # Build Docker images
make logs             # View container logs
make shell-backend    # Access backend shell
make shell-db         # Access database
make test             # Run tests
make clean            # Clean up containers and volumes
```

### Quick Commands

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Run Django management commands
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py createsuperuser

# Access database
docker-compose exec db psql -U pulse -d pulse

# Rebuild after dependency changes
docker-compose down
docker-compose up -d --build
```

## 🌐 Services

### Frontend
- **URL**: http://localhost:5173
- **Tech**: React 19, TypeScript, Vite, TailwindCSS
- **Features**: Real-time UI with hot reload

### Backend API
- **URL**: http://localhost:8001
- **Tech**: Django 4.2, DRF, Channels (WebSockets), Daphne
- **Features**: REST API, real-time chat via WebSockets

### Database
- **Type**: PostgreSQL 16
- **Host**: not exposed to the host (Docker network only)
- **Internal**: db:5432
- **GUI**: http://localhost:5050 (PgAdmin)

### Cache & Message Queue
- **Type**: Redis 7
- **Host**: localhost:6379
- **GUI**: http://localhost:8081 (Redis Commander)

### Reverse Proxy
- **Type**: Nginx
- **Ports**: 80 (HTTP), 443 (HTTPS)

## 🔐 Credentials (Development Only)

**Admin User**:
- Username: `admin`
- Password: `qwerty@1122`
- Access: http://localhost:8001/admin

**Database**:
- User: `pulse`
- Password: `pulse`
- Database: `pulse`
- Port: `5433`

**PgAdmin**:
- Email: `admin@example.com`
- Password: `admin`

**Redis**:
- Password: `redispass`

## 🐛 Troubleshooting

### Containers won't start
```bash
docker-compose down -v  # Remove all data
docker-compose up -d --build
```

### Port already in use
The app uses host ports: 3001 (frontend), 8001 (backend), 80 (nginx). The database is not exposed to the host.

### View errors
```bash
docker-compose logs -f [service-name]
```

### Fresh database
```bash
docker-compose exec backend python manage.py flush
docker-compose exec backend python manage.py migrate
```

## 📦 Deploying to Production

See [Deployment Guide](docs/DOCKER_DEPLOYMENT.md) for:
- Deploying to Railway.app
- Deploying to Render.com
- Using Ngrok for local testing
- Custom domain setup

## 🤝 Contributing

1. Read [Team Onboarding](docs/TEAM_ONBOARDING.md)
2. Check [Backend Setup](backend/docs/README.md)
3. Check [Frontend Setup](Frontend/docs/START_HERE.md)
4. Follow existing code patterns
5. Run tests before committing

## 📖 More Information

- **Architecture**: See [Docker Architecture](docs/DOCKER_ARCHITECTURE.md)
- **Testing**: See [Testing Guide](docs/TESTING_GUIDE.md)
- **API Reference**: See [API Integration](Frontend/docs/API_INTEGRATION.md)
- **Project Setup Report**: See [Setup Report](docs/SETUP_COMPLETE_REPORT.md)

## ✨ Features

✅ Full-stack Docker setup with dev/prod environments
✅ Real-time WebSocket communication
✅ JWT authentication with token refresh
✅ PostgreSQL for data persistence
✅ Redis for caching and sessions
✅ Nginx reverse proxy with SSL support
✅ Development hot reload for frontend
✅ Comprehensive documentation
✅ Docker health checks
✅ Security hardening

## 📞 Support

For issues or questions:
1. Check the relevant documentation folder
2. View container logs: `docker-compose logs -f`
3. Review error messages carefully
4. Ensure Docker Desktop is running
5. Try a full restart: `docker-compose down && docker-compose up -d --build`



# Normal startup (no pgAdmin):
docker compose up -d

# Start pgAdmin when you need it:
docker compose --profile dev up -d pgadmin

# Stop it when done:
docker compose --profile dev stop pgadmin